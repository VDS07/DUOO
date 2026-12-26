import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Chess } from 'chess.js';
import LobbyView from './views/LobbyView.jsx';
import RoomView from './views/RoomView.jsx';
import VictoryView from './views/VictoryView.jsx';
import { getSessionId, getSavedName, savePlayerName } from './lib/session.js';
import { playSfx, isMuted, setMuted } from './lib/sfx.js';
import { LIVE_GAME_MAP } from './lib/catalog.js';
import {
  createBotRoom,
  createLocalGameState,
  cloneRoom,
  recordLocalWin,
  checkTTT,
  checkFour,
  evalWord,
  applyDotsEdge,
  chooseBotTTT,
  chooseBotFour,
  chooseBotDotsEdge,
  chooseBotChessMove,
  BOT_WORDS,
  DRAW_CHOICES,
  MEMORY_ICONS,
  pickRandom,
} from './lib/botEngine.js';

export default function App() {
  const socketRef = useRef(null);
  const activeRoomCodeRef = useRef(null);
  const playerNameRef = useRef('');
  const botTimersRef = useRef([]);
  const botMemoryRef = useRef({}); // icon -> [indices]
  const [socketInstance, setSocketInstance] = useState(null);
  const [room, setRoom] = useState(null);
  const [playerName, setPlayerName] = useState(() => getSavedName());
  const [joinError, setJoinError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [muted, setMutedState] = useState(() => isMuted());
  const [emotes, setEmotes] = useState([]);

  const clearBotTimers = useCallback(() => {
    botTimersRef.current.forEach((t) => clearTimeout(t));
    botTimersRef.current = [];
  }, []);

  const scheduleBot = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    botTimersRef.current.push(id);
    return id;
  }, []);

  const pushEmote = useCallback((seat, name, text) => {
    const em = { id: `${Date.now()}-${Math.random()}`, seat, name, text };
    playSfx('click');
    setEmotes((prev) => [...prev.slice(-4), em]);
    setTimeout(() => {
      setEmotes((prev) => prev.filter((x) => x.id !== em.id));
    }, 3000);
  }, []);

  useEffect(() => {
    activeRoomCodeRef.current = room?.mode === 'bot' ? null : room?.code || null;
  }, [room?.code, room?.mode]);

  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  useEffect(() => () => clearBotTimers(), [clearBotTimers]);

  const handleToggleMute = () => {
    const next = setMuted(!muted);
    setMutedState(next);
  };

  const handleNameChange = (name) => {
    setPlayerName(name);
    savePlayerName(name);
  };

  // Initialize Socket.IO connection over WebSocket transport
  useEffect(() => {
    const socket = io(window.location.origin, {
      path: '/api/socket-io',
      addTrailingSlash: false,
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
    socketRef.current = socket;
    setSocketInstance(socket);

    socket.on('connect', () => {
      setJoinError('');
      const code = activeRoomCodeRef.current;
      if (code) {
        socket.emit('join_room', {
          code,
          name: playerNameRef.current || undefined,
          sessionId: getSessionId(),
        });
      }
    });

    socket.on('connect_error', (err) => {
      setConnecting(false);
      if (!activeRoomCodeRef.current) {
        setJoinError(`Connection issue: ${err?.message || 'Unable to reach live game server'}. Retrying...`);
      }
    });

    socket.on('disconnect', () => {
      setConnecting(false);
    });

    socket.on('room_state', (snap) => {
      setRoom((prev) => (prev?.mode === 'bot' ? prev : snap));
      setJoinError('');
      setConnecting(false);
    });

    socket.on('sfx', ({ sound }) => {
      playSfx(sound);
    });

    socket.on('action_error', ({ error }) => {
      playSfx('error');
      setJoinError(error || 'Invalid move');
      setTimeout(() => setJoinError(''), 2500);
    });

    socket.on('room_emote', (em) => {
      playSfx('click');
      setEmotes((prev) => [...prev.slice(-4), em]);
      setTimeout(() => {
        setEmotes((prev) => prev.filter((x) => x.id !== em.id));
      }, 3000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // ---------- Local Bot Action Engine ----------
  const runBotTurn = useCallback(
    (snapshot) => {
      const r = cloneRoom(snapshot);
      const g = r.game;
      if (!g || g.finished || r.view !== 'playing') return;

      if (g.type === 'tictactoe' && g.turn === 1) {
        const idx = chooseBotTTT(g.board);
        if (idx === -1) return;
        g.board[idx] = 1;
        const res = checkTTT(g.board);
        if (res) {
          g.winnerSeat = res.winnerSeat;
          g.winLine = res.line;
          g.finished = true;
          recordLocalWin(r);
          playSfx('win');
        } else {
          g.turn = 0;
          playSfx('place');
        }
        setRoom(r);
        return;
      }

      if (g.type === 'fourinarow' && g.turn === 1) {
        const col = chooseBotFour(g.grid);
        if (col === -1) return;
        let targetRow = -1;
        for (let row = 5; row >= 0; row--) {
          if (g.grid[row][col] === null) {
            targetRow = row;
            break;
          }
        }
        if (targetRow === -1) return;
        g.grid[targetRow][col] = 1;
        g.lastMove = { row: targetRow, col, seat: 1 };
        const res = checkFour(g.grid);
        if (res) {
          g.winnerSeat = res.winnerSeat;
          g.winCells = res.cells;
          g.finished = true;
          recordLocalWin(r);
          playSfx('win');
        } else {
          g.turn = 0;
          playSfx('drop');
        }
        setRoom(r);
        return;
      }

      if (g.type === 'dotsboxes' && g.turn === 1) {
        const edge = chooseBotDotsEdge(g);
        if (!edge) return;
        const res = applyDotsEdge(g, 1, edge.orientation, edge.r, edge.c);
        if (!res.changed) return;
        if (g.finished) {
          recordLocalWin(r);
          playSfx('win');
        } else {
          playSfx(res.scored > 0 ? 'score' : 'place');
        }
        setRoom(r);
        if (!g.finished && g.turn === 1) {
          scheduleBot(() => runBotTurn(r), 520);
        }
        return;
      }

      if (g.type === 'chess' && g.turn === 1) {
        const mv = chooseBotChessMove(g.fen);
        if (!mv) return;
        const chess = new Chess(g.fen);
        const move = chess.move({ from: mv.from, to: mv.to, promotion: 'q' });
        if (!move) return;
        if (move.captured) g.captured[1].push(move.captured);
        g.fen = chess.fen();
        g.lastMove = { from: move.from, to: move.to };
        g.lastTickAt = Date.now();
        g.inCheck = chess.isCheck();
        if (chess.isCheckmate()) {
          g.winnerSeat = 1; g.finished = true; g.statusText = 'Checkmate!';
          recordLocalWin(r); playSfx('win');
        } else if (chess.isStalemate() || chess.isDraw()) {
          g.winnerSeat = 'draw'; g.finished = true; g.statusText = 'Draw';
          recordLocalWin(r); playSfx('win');
        } else {
          g.turn = 0;
          g.statusText = `White's Move${g.inCheck ? ' · Check!' : ''}`;
          playSfx(move.captured ? 'score' : 'place');
        }
        setRoom(r);
        return;
      }

      if (g.type === 'memory' && g.turn === 1 && !g.locked) {
        const unseen = g.cards.filter((c) => c.matchedBy === null && !c.flipped);
        if (unseen.length < 2) return;
        // Find a known pair if bot saw both
        let pair = null;
        for (const icon of MEMORY_ICONS) {
          const idxs = (botMemoryRef.current[icon] || []).filter(
            (i) => g.cards[i] && g.cards[i].matchedBy === null && !g.cards[i].flipped
          );
          if (idxs.length >= 2) {
            pair = [idxs[0], idxs[1]];
            break;
          }
        }
        const pick1 = pair ? g.cards[pair[0]] : pickRandom(unseen);
        const pick2 = pair
          ? g.cards[pair[1]]
          : pickRandom(unseen.filter((c) => c.id !== pick1.id));

        pick1.flipped = true;
        pick2.flipped = true;
        g.flippedIndices = [pick1.id, pick2.id];
        g.locked = true;
        botMemoryRef.current[pick1.icon] = [...new Set([...(botMemoryRef.current[pick1.icon] || []), pick1.id])];
        botMemoryRef.current[pick2.icon] = [...new Set([...(botMemoryRef.current[pick2.icon] || []), pick2.id])];

        if (pick1.icon === pick2.icon) {
          pick1.matchedBy = 1;
          pick2.matchedBy = 1;
          g.scores[1] += 1;
          g.flippedIndices = [];
          g.locked = false;
          if (g.scores[0] + g.scores[1] === MEMORY_ICONS.length) {
            g.finished = true;
            g.winnerSeat = g.scores[0] > g.scores[1] ? 0 : g.scores[1] > g.scores[0] ? 1 : 'draw';
            recordLocalWin(r);
            playSfx('win');
          } else {
            playSfx('score');
          }
          setRoom(r);
          if (!g.finished) scheduleBot(() => runBotTurn(r), 750);
        } else {
          playSfx('flip');
          setRoom(r);
          scheduleBot(() => {
            setRoom((cur) => {
              if (!cur || cur.mode !== 'bot' || cur.game?.type !== 'memory') return cur;
              const nr = cloneRoom(cur);
              nr.game.cards[pick1.id].flipped = false;
              nr.game.cards[pick2.id].flipped = false;
              nr.game.flippedIndices = [];
              nr.game.locked = false;
              nr.game.turn = 0;
              return nr;
            });
          }, 800);
        }
      }
    },
    [scheduleBot]
  );

  const handleBotAction = useCallback(
    (action) => {
      setRoom((current) => {
        if (!current || current.mode !== 'bot' || current.view !== 'playing') return current;
        const r = cloneRoom(current);
        const g = r.game;
        if (!g || g.finished) return current;

        if (g.type === 'tictactoe' && action.type === 'move' && g.turn === 0) {
          const idx = Number(action.index);
          if (g.board[idx] !== null) return current;
          g.board[idx] = 0;
          const res = checkTTT(g.board);
          if (res) {
            g.winnerSeat = res.winnerSeat;
            g.winLine = res.line;
            g.finished = true;
            recordLocalWin(r);
            playSfx('win');
          } else {
            g.turn = 1;
            playSfx('place');
            scheduleBot(() => runBotTurn(r), 480);
          }
          return r;
        }

        if (g.type === 'fourinarow' && action.type === 'drop' && g.turn === 0) {
          const col = Number(action.col);
          let targetRow = -1;
          for (let row = 5; row >= 0; row--) {
            if (g.grid[row][col] === null) { targetRow = row; break; }
          }
          if (targetRow === -1) return current;
          g.grid[targetRow][col] = 0;
          g.lastMove = { row: targetRow, col, seat: 0 };
          const res = checkFour(g.grid);
          if (res) {
            g.winnerSeat = res.winnerSeat;
            g.winCells = res.cells;
            g.finished = true;
            recordLocalWin(r);
            playSfx('win');
          } else {
            g.turn = 1;
            playSfx('drop');
            scheduleBot(() => runBotTurn(r), 520);
          }
          return r;
        }

        if (g.type === 'dotsboxes' && action.type === 'edge' && g.turn === 0) {
          const res = applyDotsEdge(g, 0, action.orientation, action.r, action.c);
          if (!res.changed) return current;
          if (g.finished) {
            recordLocalWin(r);
            playSfx('win');
          } else {
            playSfx(res.scored > 0 ? 'score' : 'place');
            if (g.turn === 1) scheduleBot(() => runBotTurn(r), 520);
          }
          return r;
        }

        if (g.type === 'chess' && action.type === 'move' && g.turn === 0) {
          const chess = new Chess(g.fen);
          let move;
          try {
            move = chess.move({ from: action.from, to: action.to, promotion: action.promotion || 'q' });
          } catch {
            return current;
          }
          if (!move) return current;
          if (move.captured) g.captured[0].push(move.captured);
          g.fen = chess.fen();
          g.lastMove = { from: move.from, to: move.to };
          g.lastTickAt = Date.now();
          g.inCheck = chess.isCheck();
          if (chess.isCheckmate()) {
            g.winnerSeat = 0; g.finished = true; g.statusText = 'Checkmate!';
            recordLocalWin(r); playSfx('win');
          } else if (chess.isStalemate() || chess.isDraw()) {
            g.winnerSeat = 'draw'; g.finished = true; g.statusText = 'Draw';
            recordLocalWin(r); playSfx('win');
          } else {
            g.turn = 1;
            g.statusText = `Black's Move${g.inCheck ? ' · Check!' : ''}`;
            playSfx(move.captured ? 'score' : 'place');
            scheduleBot(() => runBotTurn(r), 650);
          }
          return r;
        }

        if (g.type === 'memory' && action.type === 'flip' && g.turn === 0 && !g.locked) {
          const idx = Number(action.index);
          const card = g.cards[idx];
          if (!card || card.matchedBy !== null || card.flipped) return current;
          card.flipped = true;
          g.flippedIndices.push(idx);
          botMemoryRef.current[card.icon] = [...new Set([...(botMemoryRef.current[card.icon] || []), idx])];
          if (g.flippedIndices.length === 2) {
            const [aIdx, bIdx] = g.flippedIndices;
            const a = g.cards[aIdx];
            const b = g.cards[bIdx];
            if (a.icon === b.icon) {
              a.matchedBy = 0; b.matchedBy = 0; g.scores[0] += 1; g.flippedIndices = [];
              if (g.scores[0] + g.scores[1] === MEMORY_ICONS.length) {
                g.finished = true;
                g.winnerSeat = g.scores[0] > g.scores[1] ? 0 : g.scores[1] > g.scores[0] ? 1 : 'draw';
                recordLocalWin(r); playSfx('win');
              } else {
                playSfx('score');
              }
            } else {
              g.locked = true;
              playSfx('flip');
              scheduleBot(() => {
                setRoom((cur) => {
                  if (!cur || cur.mode !== 'bot' || cur.game?.type !== 'memory') return cur;
                  const nr = cloneRoom(cur);
                  nr.game.cards[aIdx].flipped = false;
                  nr.game.cards[bIdx].flipped = false;
                  nr.game.flippedIndices = [];
                  nr.game.locked = false;
                  nr.game.turn = 1;
                  scheduleBot(() => runBotTurn(nr), 550);
                  return nr;
                });
              }, 800);
            }
          } else {
            playSfx('flip');
          }
          return r;
        }

        if (g.type === 'rps' && action.type === 'pick') {
          const p0 = action.choice;
          const p1 = pickRandom(['rock', 'paper', 'scissors']);
          let winner = 'draw';
          if (
            (p0 === 'rock' && p1 === 'scissors') ||
            (p0 === 'paper' && p1 === 'rock') ||
            (p0 === 'scissors' && p1 === 'paper')
          ) {
            winner = 0; g.scores[0] += 1;
          } else if (p0 !== p1) {
            winner = 1; g.scores[1] += 1;
          }
          g.lastRound = { round: g.round, picks: [p0, p1], winnerSeat: winner };
          g.history.push(g.lastRound);
          g.myPick = null;
          g.locked = [false, false];
          g.round += 1;
          if (g.scores[0] >= g.targetWins || g.scores[1] >= g.targetWins) {
            g.winnerSeat = g.scores[0] >= g.targetWins ? 0 : 1;
            g.finished = true;
            recordLocalWin(r);
            playSfx('win');
          } else {
            playSfx(winner === 'draw' ? 'flip' : 'score');
          }
          return r;
        }

        if (g.type === 'wordguess' && action.type === 'guess') {
          const b0 = g.boards[0];
          if (b0.done) return current;
          const raw = String(action.word || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
          if (raw.length !== 5) return current;
          const secret = g._realSecret;
          b0.guesses.push({ word: raw, result: evalWord(raw, secret) });
          b0.attemptCount = b0.guesses.length;
          if (raw === secret) {
            b0.solved = true; b0.done = true; g.winnerSeat = 0; g.finished = true;
            recordLocalWin(r); playSfx('win');
            return r;
          }
          if (b0.guesses.length >= g.maxAttempts) {
            b0.done = true;
            g.winnerSeat = 1; g.finished = true;
            recordLocalWin(r); playSfx('win');
            return r;
          }
          // Bot takes a guess too
          const b1 = g.boards[1];
          if (!b1.done) {
            const botGuess = b1.guesses.length >= 4 && Math.random() < 0.45 ? secret : pickRandom(BOT_WORDS);
            b1.guesses.push({ word: '     ', result: evalWord(botGuess, secret) });
            b1.attemptCount = b1.guesses.length;
            if (botGuess === secret) {
              b1.solved = true; b1.done = true; g.winnerSeat = 1; g.finished = true;
              recordLocalWin(r); playSfx('win');
              return r;
            }
          }
          playSfx('place');
          return r;
        }

        if (g.type === 'drawguess') {
          if (action.type === 'pick_word' && g.phase === 'picking') {
            g.secretWord = action.word;
            g.phase = 'drawing';
            g.strokes = [];
            g.roundEndsAt = Date.now() + 60000;
            playSfx('place');
            // Bot makes playful guesses and eventually gets it!
            const guesses = DRAW_CHOICES.filter((w) => w !== action.word).sort(() => Math.random() - 0.5).slice(0, 2);
            guesses.forEach((wg, i) => {
              scheduleBot(() => {
                setRoom((cur) => {
                  if (!cur || cur.mode !== 'bot' || cur.game?.type !== 'drawguess' || cur.game.phase !== 'drawing') return cur;
                  const nr = cloneRoom(cur);
                  nr.game.guesses.push({ seat: 1, name: 'DUO-BOT', text: wg, correct: false });
                  playSfx('flip');
                  return nr;
                });
              }, 3500 + i * 3500);
            });
            scheduleBot(() => {
              setRoom((cur) => {
                if (!cur || cur.mode !== 'bot' || cur.game?.type !== 'drawguess' || cur.game.phase !== 'drawing') return cur;
                const nr = cloneRoom(cur);
                nr.game.guesses.push({ seat: 1, name: 'DUO-BOT', text: nr.game.secretWord, correct: true });
                nr.game.scores[0] += 1;
                nr.game.phase = 'round_end';
                nr.game.roundEndsAt = null;
                playSfx('score');
                scheduleBot(() => {
                  setRoom((c2) => {
                    if (!c2 || c2.mode !== 'bot' || c2.game?.type !== 'drawguess') return c2;
                    const n2 = cloneRoom(c2);
                    if (n2.game.round >= n2.game.maxRounds) {
                      n2.game.finished = true; n2.game.winnerSeat = 0;
                      recordLocalWin(n2); playSfx('win');
                    } else {
                      n2.game.round += 1;
                      n2.game.phase = 'picking';
                      n2.game.wordChoices = [...DRAW_CHOICES].sort(() => Math.random() - 0.5).slice(0, 3);
                      n2.game.secretWord = null;
                      n2.game.strokes = [];
                    }
                    return n2;
                  });
                }, 1800);
                return nr;
              });
            }, 11000);
            return r;
          }
          if (action.type === 'stroke') {
            g.strokes.push(action.stroke);
            return r;
          }
          if (action.type === 'clear') {
            g.strokes = [];
            playSfx('flip');
            return r;
          }
          if (action.type === 'undo') {
            g.strokes.pop();
            return r;
          }
          return current;
        }

        if (g.type === 'reaction') {
          if (action.type === 'start_round' && g.phase === 'ready') {
            g.phase = 'waiting';
            g.lastResult = null;
            const delay = 1400 + Math.floor(Math.random() * 2400);
            scheduleBot(() => {
              setRoom((cur) => {
                if (!cur || cur.mode !== 'bot' || cur.game?.type !== 'reaction' || cur.game.phase !== 'waiting') return cur;
                const nr = cloneRoom(cur);
                nr.game.phase = 'go';
                nr.game.goAt = Date.now();
                playSfx('go');
                // Bot taps after 340–680ms
                const botReact = 340 + Math.floor(Math.random() * 340);
                scheduleBot(() => {
                  setRoom((c2) => {
                    if (!c2 || c2.mode !== 'bot' || c2.game?.type !== 'reaction' || c2.game.phase !== 'go') return c2;
                    const n2 = cloneRoom(c2);
                    n2.game.scores[1] += 1;
                    n2.game.phase = 'round_end';
                    n2.game.lastResult = { type: 'hit', winnerSeat: 1, reactionMs: botReact };
                    if (n2.game.scores[1] >= n2.game.targetWins) {
                      n2.game.winnerSeat = 1; n2.game.finished = true;
                      recordLocalWin(n2); playSfx('win');
                    } else {
                      n2.game.round += 1; playSfx('score');
                      scheduleBot(() => {
                        setRoom((c3) => {
                          if (!c3 || c3.mode !== 'bot' || c3.game?.type !== 'reaction' || c3.game.finished) return c3;
                          const n3 = cloneRoom(c3); n3.game.phase = 'ready'; return n3;
                        });
                      }, 1400);
                    }
                    return n2;
                  });
                }, botReact);
                return nr;
              });
            }, delay);
            return r;
          }
          if (action.type === 'tap') {
            clearBotTimers();
            if (g.phase === 'waiting') {
              g.scores[1] += 1; g.phase = 'round_end';
              g.lastResult = { type: 'false_start', offenderSeat: 0, winnerSeat: 1 };
              if (g.scores[1] >= g.targetWins) {
                g.winnerSeat = 1; g.finished = true; recordLocalWin(r); playSfx('win');
              } else {
                g.round += 1; playSfx('score');
                scheduleBot(() => {
                  setRoom((c3) => {
                    if (!c3 || c3.mode !== 'bot' || c3.game?.type !== 'reaction' || c3.game.finished) return c3;
                    const n3 = cloneRoom(c3); n3.game.phase = 'ready'; return n3;
                  });
                }, 1400);
              }
              return r;
            }
            if (g.phase === 'go') {
              const ms = Math.max(1, Date.now() - g.goAt);
              g.scores[0] += 1; g.phase = 'round_end';
              g.lastResult = { type: 'hit', winnerSeat: 0, reactionMs: ms };
              if (g.scores[0] >= g.targetWins) {
                g.winnerSeat = 0; g.finished = true; recordLocalWin(r); playSfx('win');
              } else {
                g.round += 1; playSfx('score');
                scheduleBot(() => {
                  setRoom((c3) => {
                    if (!c3 || c3.mode !== 'bot' || c3.game?.type !== 'reaction' || c3.game.finished) return c3;
                    const n3 = cloneRoom(c3); n3.game.phase = 'ready'; return n3;
                  });
                }, 1400);
              }
              return r;
            }
          }
          return current;
        }

        if (g.type === 'mathduel' && action.type === 'answer') {
          if (g.lockedSeats.includes(0)) return current;
          const val = Number(action.value);
          if (val === g.question.answer) {
            g.scores[0] += 1;
            g.lastResult = { winnerSeat: 0, prompt: g.question.prompt, answer: g.question.answer };
            if (g.scores[0] >= g.targetWins) {
              g.winnerSeat = 0; g.finished = true; recordLocalWin(r); playSfx('win');
            } else {
              g.round += 1; g.question = createLocalGameState('mathduel').question; g.lockedSeats = [];
              playSfx('score');
            }
          } else {
            // Wrong answer -> bot scores the point!
            g.scores[1] += 1;
            g.lastResult = { winnerSeat: 1, prompt: g.question.prompt, answer: g.question.answer };
            if (g.scores[1] >= g.targetWins) {
              g.winnerSeat = 1; g.finished = true; recordLocalWin(r); playSfx('win');
            } else {
              g.round += 1; g.question = createLocalGameState('mathduel').question; g.lockedSeats = [];
              playSfx('flip');
            }
          }
          return r;
        }

        return current;
      });
    },
    [scheduleBot, runBotTurn, clearBotTimers]
  );

  // ---------- Online & Bot Unified Handlers ----------
  const handleStartBot = (gameId) => {
    clearBotTimers();
    botMemoryRef.current = {};
    playSfx('join');
    setJoinError('');
    setEmotes([]);
    setRoom(createBotRoom(gameId, playerName));
  };

  const handleJoinRoom = useCallback(
    (code) => {
      const cleaned = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleaned.length !== 5) {
        playSfx('error');
        setJoinError('Enter a valid 5-character Room Code (e.g. K7P2M).');
        return;
      }
      const socket = socketRef.current;
      if (!socket || !socket.connected) {
        playSfx('error');
        setConnecting(false);
        socket?.connect();
        setJoinError('Still connecting to the live game server. Try VS BOT mode for instant solo play!');
        return;
      }
      setJoinError('');
      setConnecting(true);
      socket.timeout(6000).emit(
        'join_room',
        {
          code: cleaned,
          name: playerName || undefined,
          sessionId: getSessionId(),
        },
        (err, res) => {
          setConnecting(false);
          if (err) {
            playSfx('error');
            setJoinError('Server timed out while joining the room. Please try again.');
            return;
          }
          if (!res?.ok) {
            playSfx('error');
            setJoinError(res?.error || 'Could not join room.');
          } else {
            playSfx('join');
            setRoom(res.room);
            const url = new URL(window.location.href);
            url.searchParams.set('join', res.room.code);
            window.history.replaceState({}, '', url.toString());
          }
        }
      );
    },
    [playerName]
  );

  // Auto-join from URL ?join=K7P2M
  useEffect(() => {
    if (!socketInstance) return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('join');
    if (code && code.trim().length === 5 && !room) {
      const tryJoin = () => handleJoinRoom(code);
      if (socketInstance.connected) {
        tryJoin();
      } else {
        socketInstance.once('connect', tryJoin);
        return () => socketInstance.off('connect', tryJoin);
      }
    }
  }, [socketInstance]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreateRoom = (gameId, preferredCode) => {
    playSfx('click');
    const socket = socketRef.current;
    if (!socket || !socket.connected) {
      playSfx('error');
      setConnecting(false);
      socket?.connect();
      setJoinError('Live 2P server is reconnecting — click VS BOT to play solo right away!');
      return;
    }
    setJoinError('');
    setConnecting(true);
    socket.timeout(6000).emit(
      'create_room',
      {
        gameId,
        code: preferredCode,
        name: playerName || undefined,
        sessionId: getSessionId(),
      },
      (err, res) => {
        setConnecting(false);
        if (err) {
          playSfx('error');
          setJoinError('Server timed out while creating the room. Try VS BOT mode for instant play!');
          return;
        }
        if (res?.ok) {
          playSfx('join');
          setRoom(res.room);
          const url = new URL(window.location.href);
          url.searchParams.set('join', res.room.code);
          window.history.replaceState({}, '', url.toString());
        } else {
          playSfx('error');
          setJoinError('Could not create room. Please try again.');
        }
      }
    );
  };

  const handleLeave = () => {
    playSfx('click');
    clearBotTimers();
    if (room?.mode !== 'bot') {
      socketRef.current?.emit('leave_room');
    }
    setRoom(null);
    setEmotes([]);
    const url = new URL(window.location.href);
    url.searchParams.delete('join');
    window.history.replaceState({}, '', url.toString());
  };

  const handleAction = (action) => {
    if (room?.mode === 'bot') {
      handleBotAction(action);
    } else {
      socketRef.current?.emit('game_action', action);
    }
  };

  const handleSwitchGame = (gameId) => {
    playSfx('click');
    if (room?.mode === 'bot') {
      clearBotTimers();
      botMemoryRef.current = {};
      setRoom((cur) => {
        if (!cur) return cur;
        const nr = cloneRoom(cur);
        nr.gameId = gameId;
        nr.gameMeta = LIVE_GAME_MAP[gameId] || LIVE_GAME_MAP.tictactoe;
        nr.view = 'playing';
        nr.gameRecorded = false;
        nr.game = createLocalGameState(gameId);
        return nr;
      });
    } else {
      socketRef.current?.emit('switch_game', { gameId });
    }
  };

  const handleRematch = () => {
    playSfx('click');
    if (room?.mode === 'bot') {
      clearBotTimers();
      botMemoryRef.current = {};
      setRoom((cur) => {
        if (!cur) return cur;
        const nr = cloneRoom(cur);
        nr.view = 'playing';
        nr.roundCount += 1;
        nr.gameRecorded = false;
        nr.game = createLocalGameState(nr.gameId);
        return nr;
      });
    } else {
      socketRef.current?.emit('rematch');
    }
  };

  const handleEndMatch = () => {
    playSfx('win');
    if (room?.mode === 'bot') {
      clearBotTimers();
      setRoom((cur) => {
        if (!cur) return cur;
        const nr = cloneRoom(cur);
        if (nr.game && !nr.game.finished) {
          nr.game.finished = true;
          recordLocalWin(nr);
        }
        nr.view = 'victory';
        return nr;
      });
    } else {
      socketRef.current?.emit('end_match');
    }
  };

  const handleSendEmote = (text) => {
    if (room?.mode === 'bot') {
      pushEmote(0, room.players[0]?.name || 'You', text);
      scheduleBot(() => {
        pushEmote(1, 'DUO-BOT', pickRandom(['BEEP BOOP! 🤖', 'NICE! ⚡', 'BRING IT! 🔥', 'GG! 🏆']));
      }, 900);
    } else {
      socketRef.current?.emit('send_emote', { text });
    }
  };

  if (!room) {
    return (
      <LobbyView
        playerName={playerName}
        onNameChange={handleNameChange}
        onCreateRoom={handleCreateRoom}
        onStartBot={handleStartBot}
        onJoinRoom={handleJoinRoom}
        joinError={joinError}
        muted={muted}
        onToggleMute={handleToggleMute}
        connecting={connecting}
      />
    );
  }

  if (room.view === 'victory') {
    return (
      <VictoryView
        room={room}
        onLeave={handleLeave}
        onRematch={handleRematch}
        onSwitchGame={handleSwitchGame}
      />
    );
  }

  return (
    <RoomView
      room={room}
      socket={room.mode === 'bot' ? null : socketInstance}
      emotes={emotes}
      onLeave={handleLeave}
      onAction={handleAction}
      onSwitchGame={handleSwitchGame}
      onRematch={handleRematch}
      onEndMatch={handleEndMatch}
      onSendEmote={handleSendEmote}
      muted={muted}
      onToggleMute={handleToggleMute}
    />
  );
}
