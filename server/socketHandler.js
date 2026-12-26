import {
  GAME_IDS,
  GAME_META,
  createGameState,
  serializeGameForSeat,
  applyGameAction,
} from './games.js';
import { pickWordChoices } from './words.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createRoomStore() {
  const rooms = new Map();

  // Periodic cleanup of stale empty rooms
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - 1000 * 60 * 60 * 2;
    for (const [code, room] of rooms.entries()) {
      const anyConnected = room.players.some((p) => p && p.connected);
      if (!anyConnected && room.updatedAt < cutoff) {
        clearRoomTimers(room);
        rooms.delete(code);
      }
    }
  }, 1000 * 60 * 10);

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return rooms;
}

function generateRoomCode(rooms) {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

function clearRoomTimers(room) {
  if (room.timers) {
    Object.values(room.timers).forEach((t) => clearTimeout(t));
    room.timers = {};
  }
}

function recordMatchWin(room) {
  if (!room.game || !room.game.finished || room.gameRecorded) return;
  room.gameRecorded = true;
  const w = room.game.winnerSeat;
  room.matchHistory.push({
    gameId: room.gameId,
    title: GAME_META[room.gameId]?.title || room.gameId,
    winnerSeat: w,
    at: Date.now(),
  });
  if (w === 0 || w === 1) {
    const p = room.players[w];
    const opp = room.players[1 - w];
    if (p) {
      p.score += 1;
      p.streak += 1;
      p.wins += 1;
    }
    if (opp) {
      opp.streak = 0;
    }
    room.lastWinnerSeat = w;
  } else {
    if (room.players[0]) room.players[0].streak = 0;
    if (room.players[1]) room.players[1].streak = 0;
  }
}

function buildRoomSnapshot(room, seat) {
  return {
    code: room.code,
    gameId: room.gameId,
    gameMeta: GAME_META[room.gameId],
    view: room.view,
    roundCount: room.roundCount,
    lastWinnerSeat: room.lastWinnerSeat,
    matchHistory: room.matchHistory.slice(-10),
    players: room.players.map((p, idx) =>
      p
        ? {
            seat: idx,
            name: p.name,
            connected: p.connected,
            score: p.score,
            wins: p.wins,
            streak: p.streak,
          }
        : null
    ),
    game: serializeGameForSeat(room.game, seat),
    mySeat: seat,
  };
}

function sanitizeName(raw, fallback) {
  const clean = String(raw || '').trim().slice(0, 14);
  return clean || fallback;
}

export function attachSocketHandlers(io, rooms) {
  function emitRoomState(room, sound = null) {
    for (let seat = 0; seat < 2; seat++) {
      const p = room.players[seat];
      if (p && p.socketId) {
        const sock = io.sockets.sockets.get(p.socketId);
        if (sock) {
          sock.emit('room_state', buildRoomSnapshot(room, seat));
          if (sound) sock.emit('sfx', { sound });
        }
      }
    }
  }

  function scheduleNextDrawRound(room) {
    clearTimeout(room.timers.drawNext);
    room.timers.drawNext = setTimeout(() => {
      if (!room.game || room.game.type !== 'drawguess') return;
      if (room.game.round >= room.game.maxRounds) {
        room.game.finished = true;
        if (room.game.scores[0] > room.game.scores[1]) room.game.winnerSeat = 0;
        else if (room.game.scores[1] > room.game.scores[0]) room.game.winnerSeat = 1;
        else room.game.winnerSeat = 'draw';
        recordMatchWin(room);
        emitRoomState(room, 'win');
      } else {
        room.game.round += 1;
        room.game.drawerSeat = 1 - room.game.drawerSeat;
        room.game.phase = 'picking';
        room.game.wordChoices = pickWordChoices(3);
        room.game.secretWord = null;
        room.game.strokes = [];
        emitRoomState(room);
      }
    }, 2400);
  }

  io.on('connection', (socket) => {
    let activeCode = null;
    let activeSeat = null;

    socket.on('create_room', (payload = {}, cb) => {
      const requestedGame = GAME_IDS.includes(payload.gameId) ? payload.gameId : 'tictactoe';
      const preferredCode = String(payload.code || '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
      const code =
        preferredCode.length === 5 && !rooms.has(preferredCode)
          ? preferredCode
          : generateRoomCode(rooms);
      const sessionId = String(payload.sessionId || `${socket.id}-${Date.now()}`);
      const name = sanitizeName(payload.name, 'Player 1');

      const room = {
        code,
        gameId: requestedGame,
        view: 'playing',
        roundCount: 1,
        lastWinnerSeat: null,
        matchHistory: [],
        gameRecorded: false,
        players: [
          {
            seat: 0,
            name,
            sessionId,
            socketId: socket.id,
            connected: true,
            score: 0,
            wins: 0,
            streak: 0,
          },
          null,
        ],
        game: createGameState(requestedGame, 0),
        timers: {},
        updatedAt: Date.now(),
      };

      rooms.set(code, room);
      activeCode = code;
      activeSeat = 0;
      socket.join(code);

      const snap = buildRoomSnapshot(room, 0);
      if (typeof cb === 'function') cb({ ok: true, room: snap });
      emitRoomState(room);
    });

    socket.on('join_room', (payload = {}, cb) => {
      const code = String(payload.code || '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
      const room = rooms.get(code);
      if (!room) {
        if (typeof cb === 'function') {
          cb({ ok: false, error: `Room "${code || '?'}" not found. Double-check the 5-letter code!` });
        }
        return;
      }

      const sessionId = String(payload.sessionId || '');
      const name = sanitizeName(payload.name, 'Player 2');
      let assignedSeat = -1;

      // Reconnect by matching sessionId
      for (let s = 0; s < 2; s++) {
        if (room.players[s] && sessionId && room.players[s].sessionId === sessionId) {
          assignedSeat = s;
          room.players[s].socketId = socket.id;
          room.players[s].connected = true;
          if (payload.name) room.players[s].name = name;
          break;
        }
      }

      // Fill empty seat
      if (assignedSeat === -1) {
        const emptyIdx = room.players.findIndex((p) => p === null);
        if (emptyIdx !== -1) {
          assignedSeat = emptyIdx;
          room.players[emptyIdx] = {
            seat: emptyIdx,
            name: sanitizeName(payload.name, emptyIdx === 0 ? 'Player 1' : 'Player 2'),
            sessionId: sessionId || `${socket.id}-${Date.now()}`,
            socketId: socket.id,
            connected: true,
            score: 0,
            wins: 0,
            streak: 0,
          };
        }
      }

      // Take over disconnected seat if full
      if (assignedSeat === -1) {
        const disconnectedIdx = room.players.findIndex((p) => p && !p.connected);
        if (disconnectedIdx !== -1) {
          assignedSeat = disconnectedIdx;
          room.players[disconnectedIdx].socketId = socket.id;
          room.players[disconnectedIdx].connected = true;
          room.players[disconnectedIdx].sessionId = sessionId || `${socket.id}-${Date.now()}`;
          room.players[disconnectedIdx].name = name;
        }
      }

      if (assignedSeat === -1) {
        if (typeof cb === 'function') {
          cb({ ok: false, error: 'Room is full (2/2 players already inside).' });
        }
        return;
      }

      activeCode = code;
      activeSeat = assignedSeat;
      room.updatedAt = Date.now();
      socket.join(code);

      const snap = buildRoomSnapshot(room, assignedSeat);
      if (typeof cb === 'function') cb({ ok: true, room: snap });
      emitRoomState(room, 'join');
    });

    socket.on('game_action', (action = {}) => {
      if (!activeCode || activeSeat === null) return;
      const room = rooms.get(activeCode);
      if (!room || room.view !== 'playing') return;

      const result = applyGameAction(room, activeSeat, action);
      if (!result.changed) {
        if (result.error) socket.emit('action_error', { error: result.error });
        return;
      }

      room.updatedAt = Date.now();

      if (result.broadcastStroke) {
        const oppSeat = 1 - activeSeat;
        const opp = room.players[oppSeat];
        if (opp?.socketId) {
          io.to(opp.socketId).emit('draw_stroke', { stroke: result.broadcastStroke });
        }
        return;
      }

      if (room.game?.finished) {
        recordMatchWin(room);
      }

      emitRoomState(room, result.sound);

      if (result.flipBackIndices && room.game?.type === 'memory') {
        const [aIdx, bIdx] = result.flipBackIndices;
        clearTimeout(room.timers.memoryFlip);
        room.timers.memoryFlip = setTimeout(() => {
          if (!room.game || room.game.type !== 'memory') return;
          if (room.game.cards[aIdx]) room.game.cards[aIdx].flipped = false;
          if (room.game.cards[bIdx]) room.game.cards[bIdx].flipped = false;
          room.game.flippedIndices = [];
          room.game.locked = false;
          room.game.turn = 1 - room.game.turn;
          emitRoomState(room);
        }, 850);
      }

      if (result.scheduleRoundEnd && room.game?.type === 'drawguess') {
        clearTimeout(room.timers.drawTimer);
        room.timers.drawTimer = setTimeout(() => {
          if (!room.game || room.game.type !== 'drawguess' || room.game.phase !== 'drawing') return;
          room.game.phase = 'round_end';
          room.game.roundEndsAt = null;
          emitRoomState(room, 'flip');
          scheduleNextDrawRound(room);
        }, result.scheduleRoundEnd);
      }

      if (result.advanceDrawRound && room.game?.type === 'drawguess') {
        clearTimeout(room.timers.drawTimer);
        scheduleNextDrawRound(room);
      }

      if (result.startReactionDelay && room.game?.type === 'reaction') {
        clearTimeout(room.timers.reactionGo);
        room.timers.reactionGo = setTimeout(() => {
          if (!room.game || room.game.type !== 'reaction' || room.game.phase !== 'waiting') return;
          room.game.phase = 'go';
          room.game.goAt = Date.now();
          emitRoomState(room, 'go');
        }, result.startReactionDelay);
      }

      if (result.scheduleReactionReady && room.game?.type === 'reaction') {
        clearTimeout(room.timers.reactionGo);
        clearTimeout(room.timers.reactionNext);
        room.timers.reactionNext = setTimeout(() => {
          if (!room.game || room.game.type !== 'reaction' || room.game.finished) return;
          room.game.phase = 'ready';
          emitRoomState(room);
        }, 1500);
      }
    });

    socket.on('switch_game', (payload = {}) => {
      if (!activeCode) return;
      const room = rooms.get(activeCode);
      if (!room) return;
      const nextGame = GAME_IDS.includes(payload.gameId) ? payload.gameId : 'tictactoe';
      clearRoomTimers(room);
      room.gameId = nextGame;
      room.view = 'playing';
      room.gameRecorded = false;
      room.game = createGameState(nextGame, room.lastWinnerSeat ?? 0);
      room.updatedAt = Date.now();
      emitRoomState(room, 'join');
    });

    socket.on('rematch', () => {
      if (!activeCode) return;
      const room = rooms.get(activeCode);
      if (!room) return;
      clearRoomTimers(room);
      room.view = 'playing';
      room.roundCount += 1;
      room.gameRecorded = false;
      const starter = room.roundCount % 2 === 0 ? 1 : 0;
      room.game = createGameState(room.gameId, starter);
      room.updatedAt = Date.now();
      emitRoomState(room, 'join');
    });

    socket.on('end_match', () => {
      if (!activeCode) return;
      const room = rooms.get(activeCode);
      if (!room) return;
      clearRoomTimers(room);
      if (room.game && !room.game.finished) {
        room.game.finished = true;
        recordMatchWin(room);
      }
      room.view = 'victory';
      room.updatedAt = Date.now();
      emitRoomState(room, 'win');
    });

    socket.on('send_emote', (payload = {}) => {
      if (!activeCode || activeSeat === null) return;
      const room = rooms.get(activeCode);
      if (!room) return;
      const text = String(payload.text || '').trim().slice(0, 24);
      if (!text) return;
      const sender = room.players[activeSeat];
      io.to(activeCode).emit('room_emote', {
        id: `${Date.now()}-${Math.random()}`,
        seat: activeSeat,
        name: sender?.name || `P${activeSeat + 1}`,
        text,
      });
    });

    socket.on('leave_room', () => {
      if (!activeCode || activeSeat === null) return;
      const room = rooms.get(activeCode);
      if (room && room.players[activeSeat]) {
        room.players[activeSeat].connected = false;
        room.players[activeSeat].socketId = null;
        emitRoomState(room);
      }
      socket.leave(activeCode);
      activeCode = null;
      activeSeat = null;
    });

    socket.on('disconnect', () => {
      if (!activeCode || activeSeat === null) return;
      const room = rooms.get(activeCode);
      if (room && room.players[activeSeat] && room.players[activeSeat].socketId === socket.id) {
        room.players[activeSeat].connected = false;
        room.players[activeSeat].socketId = null;
        room.updatedAt = Date.now();
        emitRoomState(room);
      }
    });
  });
}
