import { Chess } from 'chess.js';
import { WORD_GUESS_LIST, pickRandom, pickWordChoices } from './words.js';

export const GAME_IDS = [
  'tictactoe',
  'drawguess',
  'fourinarow',
  'dotsboxes',
  'chess',
  'memory',
  'rps',
  'wordguess',
  'reaction',
  'mathduel',
];

export const GAME_META = {
  tictactoe: { id: 'tictactoe', title: 'Tic-Tac-Toe', cab: 'CAB-01', category: 'Board', badge: '2P · TURN' },
  drawguess: { id: 'drawguess', title: 'Draw & Guess', cab: 'CAB-02', category: 'Party', badge: 'LIVE CANVAS' },
  fourinarow: { id: 'fourinarow', title: 'Four in a Row', cab: 'CAB-03', category: 'Board', badge: '7×6 DROP' },
  dotsboxes: { id: 'dotsboxes', title: 'Dots & Boxes', cab: 'CAB-04', category: 'Board', badge: 'CLAIM BOXES' },
  chess: { id: 'chess', title: 'Chess 1v1', cab: 'CAB-05', category: 'Board', badge: 'BLITZ 5 MIN' },
  memory: { id: 'memory', title: 'Memory Match', cab: 'CAB-06', category: 'Puzzle', badge: '4×4 PAIRS' },
  rps: { id: 'rps', title: 'Rock Paper Scissors', cab: 'CAB-07', category: 'Party', badge: 'BEST OF 5' },
  wordguess: { id: 'wordguess', title: 'Word Guess', cab: 'CAB-08', category: 'Word', badge: '5-LETTER DUEL' },
  reaction: { id: 'reaction', title: 'Reaction Duel', cab: 'CAB-09', category: 'Reflex', badge: 'BEST OF 5' },
  mathduel: { id: 'mathduel', title: 'Quick Math Duel', cab: 'CAB-10', category: 'Party', badge: 'BEST OF 5' },
};

const MEMORY_ICONS = ['bolt', 'flame', 'diamond', 'crown', 'star', 'rocket', 'ghost', 'heart'];

// ---------- Helpers ----------
function checkTicTacToeWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { winnerSeat: board[a], line: [a, b, c] };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winnerSeat: 'draw', line: [] };
  }
  return null;
}

function checkFourInARowWinner(grid) {
  const rows = 6;
  const cols = 7;
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const val = grid[r][c];
      if (val === null) continue;
      for (const [dr, dc] of dirs) {
        const cells = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] !== val) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) {
          return { winnerSeat: val, cells };
        }
      }
    }
  }
  const full = grid[0].every((v) => v !== null);
  if (full) return { winnerSeat: 'draw', cells: [] };
  return null;
}

function evaluateWordGuess(guess, secret) {
  const result = Array(5).fill('absent');
  const secretCounts = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === secret[i]) {
      result[i] = 'correct';
    } else {
      secretCounts[secret[i]] = (secretCounts[secret[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    if (secretCounts[guess[i]] > 0) {
      result[i] = 'present';
      secretCounts[guess[i]] -= 1;
    }
  }
  return result;
}

function generateMathQuestion() {
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;
  if (op === '+') {
    a = 12 + Math.floor(Math.random() * 48);
    b = 9 + Math.floor(Math.random() * 39);
    answer = a + b;
  } else if (op === '-') {
    a = 35 + Math.floor(Math.random() * 60);
    b = 8 + Math.floor(Math.random() * (a - 10));
    answer = a - b;
  } else {
    a = 3 + Math.floor(Math.random() * 10);
    b = 3 + Math.floor(Math.random() * 10);
    answer = a * b;
  }
  const opts = new Set([answer]);
  while (opts.size < 4) {
    const delta = (Math.floor(Math.random() * 9) + 1) * (Math.random() < 0.5 ? 1 : -1);
    const fake = answer + delta;
    if (fake >= 0) opts.add(fake);
  }
  return {
    prompt: `${a} ${op} ${b} = ?`,
    answer,
    options: [...opts].sort(() => Math.random() - 0.5),
  };
}

// ---------- State Factories ----------
export function createGameState(gameId, firstSeat = 0) {
  switch (gameId) {
    case 'tictactoe':
      return {
        type: 'tictactoe',
        board: Array(9).fill(null),
        turn: firstSeat,
        winnerSeat: null,
        winLine: [],
        finished: false,
        round: 1,
      };

    case 'fourinarow':
      return {
        type: 'fourinarow',
        grid: Array.from({ length: 6 }, () => Array(7).fill(null)),
        turn: firstSeat,
        lastMove: null,
        winnerSeat: null,
        winCells: [],
        finished: false,
      };

    case 'dotsboxes': {
      const size = 4; // 4x4 dots -> 3x3 boxes
      return {
        type: 'dotsboxes',
        size,
        hEdges: Array.from({ length: size }, () => Array(size - 1).fill(null)),
        vEdges: Array.from({ length: size - 1 }, () => Array(size).fill(null)),
        boxes: Array.from({ length: size - 1 }, () => Array(size - 1).fill(null)),
        scores: [0, 0],
        turn: firstSeat,
        winnerSeat: null,
        finished: false,
      };
    }

    case 'chess': {
      const chess = new Chess();
      return {
        type: 'chess',
        fen: chess.fen(),
        turn: 0, // seat 0 is White, seat 1 is Black
        clocks: [300000, 300000], // 5 min each
        lastTickAt: Date.now(),
        lastMove: null,
        captured: [[], []], // captured pieces won by seat 0, seat 1
        inCheck: false,
        statusText: "White's Move",
        winnerSeat: null,
        finished: false,
      };
    }

    case 'memory': {
      const deck = [...MEMORY_ICONS, ...MEMORY_ICONS]
        .sort(() => Math.random() - 0.5)
        .map((icon, idx) => ({ id: idx, icon, matchedBy: null, flipped: false }));
      return {
        type: 'memory',
        cards: deck,
        flippedIndices: [],
        scores: [0, 0],
        turn: firstSeat,
        locked: false,
        winnerSeat: null,
        finished: false,
      };
    }

    case 'rps':
      return {
        type: 'rps',
        round: 1,
        bestOf: 5,
        targetWins: 3,
        scores: [0, 0],
        picks: [null, null], // secret server-side
        lastRound: null, // { picks: [a,b], winnerSeat }
        history: [],
        winnerSeat: null,
        finished: false,
      };

    case 'wordguess': {
      const secret = pickRandom(WORD_GUESS_LIST);
      return {
        type: 'wordguess',
        secret, // hidden when serializing to client unless finished!
        maxAttempts: 6,
        boards: [
          { guesses: [], solved: false, done: false },
          { guesses: [], solved: false, done: false },
        ],
        winnerSeat: null,
        finished: false,
      };
    }

    case 'drawguess': {
      const choices = pickWordChoices(3);
      return {
        type: 'drawguess',
        drawerSeat: firstSeat,
        phase: 'picking', // picking | drawing | round_end
        wordChoices: choices, // only shown to drawer
        secretWord: null, // only shown to drawer or when round_end
        strokes: [],
        guesses: [], // { seat, name, text, correct }
        scores: [0, 0],
        round: 1,
        maxRounds: 4,
        roundEndsAt: null,
        winnerSeat: null,
        finished: false,
      };
    }

    case 'reaction':
      return {
        type: 'reaction',
        round: 1,
        targetWins: 3,
        scores: [0, 0],
        phase: 'ready', // ready | waiting | go | round_end
        goAt: null,
        lastResult: null,
        winnerSeat: null,
        finished: false,
      };

    case 'mathduel': {
      const q = generateMathQuestion();
      return {
        type: 'mathduel',
        round: 1,
        targetWins: 3,
        scores: [0, 0],
        question: q,
        lockedSeats: [],
        lastResult: null,
        winnerSeat: null,
        finished: false,
      };
    }

    default:
      return createGameState('tictactoe', firstSeat);
  }
}

// ---------- Client-Safe Serialization (hides secrets!) ----------
export function serializeGameForSeat(game, seat) {
  if (!game) return null;

  if (game.type === 'rps') {
    return {
      ...game,
      picks: undefined,
      myPick: seat !== null && seat !== undefined ? game.picks[seat] : null,
      locked: [game.picks[0] !== null, game.picks[1] !== null],
    };
  }

  if (game.type === 'wordguess') {
    return {
      type: game.type,
      maxAttempts: game.maxAttempts,
      winnerSeat: game.winnerSeat,
      finished: game.finished,
      secret: game.finished ? game.secret : null,
      boards: game.boards.map((b, idx) => ({
        solved: b.solved,
        done: b.done,
        attemptCount: b.guesses.length,
        guesses: idx === seat || game.finished
          ? b.guesses
          : b.guesses.map((g) => ({ word: '     ', result: g.result })),
      })),
    };
  }

  if (game.type === 'drawguess') {
    const isDrawer = seat === game.drawerSeat;
    const maskedWord = game.secretWord
      ? game.secretWord.replace(/[A-Z]/g, '_')
      : null;
    return {
      type: game.type,
      drawerSeat: game.drawerSeat,
      phase: game.phase,
      wordChoices: isDrawer ? game.wordChoices : [],
      secretWord: isDrawer || game.phase === 'round_end' || game.finished ? game.secretWord : maskedWord,
      wordLength: game.secretWord ? game.secretWord.length : 0,
      strokes: game.strokes,
      guesses: game.guesses,
      scores: game.scores,
      round: game.round,
      maxRounds: game.maxRounds,
      roundEndsAt: game.roundEndsAt,
      winnerSeat: game.winnerSeat,
      finished: game.finished,
    };
  }

  if (game.type === 'mathduel') {
    return {
      type: game.type,
      round: game.round,
      targetWins: game.targetWins,
      scores: game.scores,
      question: { prompt: game.question.prompt, options: game.question.options },
      lockedSeats: game.lockedSeats,
      lastResult: game.lastResult,
      winnerSeat: game.winnerSeat,
      finished: game.finished,
    };
  }

  return game;
}

// ---------- Move Handlers ----------
export function applyGameAction(room, seat, action) {
  const g = room.game;
  if (!g || g.finished) return { changed: false };

  switch (g.type) {
    case 'tictactoe': {
      if (action.type !== 'move') return { changed: false };
      if (g.turn !== seat) return { changed: false };
      const idx = Number(action.index);
      if (idx < 0 || idx > 8 || g.board[idx] !== null) return { changed: false };
      g.board[idx] = seat;
      const res = checkTicTacToeWinner(g.board);
      if (res) {
        g.winnerSeat = res.winnerSeat;
        g.winLine = res.line;
        g.finished = true;
      } else {
        g.turn = 1 - seat;
      }
      return { changed: true, sound: res ? 'win' : 'place' };
    }

    case 'fourinarow': {
      if (action.type !== 'drop') return { changed: false };
      if (g.turn !== seat) return { changed: false };
      const col = Number(action.col);
      if (col < 0 || col > 6) return { changed: false };
      let targetRow = -1;
      for (let r = 5; r >= 0; r--) {
        if (g.grid[r][col] === null) {
          targetRow = r;
          break;
        }
      }
      if (targetRow === -1) return { changed: false };
      g.grid[targetRow][col] = seat;
      g.lastMove = { row: targetRow, col, seat };
      const res = checkFourInARowWinner(g.grid);
      if (res) {
        g.winnerSeat = res.winnerSeat;
        g.winCells = res.cells;
        g.finished = true;
      } else {
        g.turn = 1 - seat;
      }
      return { changed: true, sound: res ? 'win' : 'drop' };
    }

    case 'dotsboxes': {
      if (action.type !== 'edge') return { changed: false };
      if (g.turn !== seat) return { changed: false };
      const { orientation, r, c } = action;
      const max = g.size;
      let scored = 0;

      if (orientation === 'h') {
        if (r < 0 || r >= max || c < 0 || c >= max - 1 || g.hEdges[r][c] !== null) {
          return { changed: false };
        }
        g.hEdges[r][c] = seat;
        // Check box above (r-1, c)
        if (r > 0 && g.boxes[r - 1][c] === null) {
          if (
            g.hEdges[r - 1][c] !== null &&
            g.hEdges[r][c] !== null &&
            g.vEdges[r - 1][c] !== null &&
            g.vEdges[r - 1][c + 1] !== null
          ) {
            g.boxes[r - 1][c] = seat;
            g.scores[seat] += 1;
            scored += 1;
          }
        }
        // Check box below (r, c)
        if (r < max - 1 && g.boxes[r][c] === null) {
          if (
            g.hEdges[r][c] !== null &&
            g.hEdges[r + 1][c] !== null &&
            g.vEdges[r][c] !== null &&
            g.vEdges[r][c + 1] !== null
          ) {
            g.boxes[r][c] = seat;
            g.scores[seat] += 1;
            scored += 1;
          }
        }
      } else if (orientation === 'v') {
        if (r < 0 || r >= max - 1 || c < 0 || c >= max || g.vEdges[r][c] !== null) {
          return { changed: false };
        }
        g.vEdges[r][c] = seat;
        // Check box left (r, c-1)
        if (c > 0 && g.boxes[r][c - 1] === null) {
          if (
            g.hEdges[r][c - 1] !== null &&
            g.hEdges[r + 1][c - 1] !== null &&
            g.vEdges[r][c - 1] !== null &&
            g.vEdges[r][c] !== null
          ) {
            g.boxes[r][c - 1] = seat;
            g.scores[seat] += 1;
            scored += 1;
          }
        }
        // Check box right (r, c)
        if (c < max - 1 && g.boxes[r][c] === null) {
          if (
            g.hEdges[r][c] !== null &&
            g.hEdges[r + 1][c] !== null &&
            g.vEdges[r][c] !== null &&
            g.vEdges[r][c + 1] !== null
          ) {
            g.boxes[r][c] = seat;
            g.scores[seat] += 1;
            scored += 1;
          }
        }
      } else {
        return { changed: false };
      }

      const totalBoxes = (max - 1) * (max - 1);
      if (g.scores[0] + g.scores[1] === totalBoxes) {
        g.finished = true;
        if (g.scores[0] > g.scores[1]) g.winnerSeat = 0;
        else if (g.scores[1] > g.scores[0]) g.winnerSeat = 1;
        else g.winnerSeat = 'draw';
      } else if (scored === 0) {
        g.turn = 1 - seat;
      }
      return { changed: true, sound: g.finished ? 'win' : scored > 0 ? 'score' : 'place' };
    }

    case 'chess': {
      if (action.type !== 'move') return { changed: false };
      if (g.turn !== seat) return { changed: false };
      const now = Date.now();
      const elapsed = Math.max(0, now - g.lastTickAt);
      g.clocks[seat] = Math.max(0, g.clocks[seat] - elapsed);
      g.lastTickAt = now;
      if (g.clocks[seat] <= 0) {
        g.winnerSeat = 1 - seat;
        g.finished = true;
        g.statusText = 'Time Out!';
        return { changed: true, sound: 'win' };
      }
      const chess = new Chess(g.fen);
      let move;
      try {
        move = chess.move({
          from: action.from,
          to: action.to,
          promotion: action.promotion || 'q',
        });
      } catch {
        return { changed: false };
      }
      if (!move) return { changed: false };
      if (move.captured) {
        g.captured[seat].push(move.captured);
      }
      g.fen = chess.fen();
      g.lastMove = { from: move.from, to: move.to };
      g.inCheck = chess.isCheck();
      if (chess.isCheckmate()) {
        g.winnerSeat = seat;
        g.finished = true;
        g.statusText = 'Checkmate!';
      } else if (chess.isStalemate() || chess.isDraw()) {
        g.winnerSeat = 'draw';
        g.finished = true;
        g.statusText = chess.isStalemate() ? 'Stalemate' : 'Draw';
      } else {
        g.turn = 1 - seat;
        g.statusText = `${g.turn === 0 ? "White's" : "Black's"} Move${g.inCheck ? ' · Check!' : ''}`;
      }
      return { changed: true, sound: g.finished ? 'win' : move.captured ? 'score' : 'place' };
    }

    case 'memory': {
      if (action.type !== 'flip') return { changed: false };
      if (g.turn !== seat || g.locked) return { changed: false };
      const idx = Number(action.index);
      const card = g.cards[idx];
      if (!card || card.matchedBy !== null || card.flipped) return { changed: false };

      card.flipped = true;
      g.flippedIndices.push(idx);

      if (g.flippedIndices.length === 2) {
        const [aIdx, bIdx] = g.flippedIndices;
        const a = g.cards[aIdx];
        const b = g.cards[bIdx];
        if (a.icon === b.icon) {
          a.matchedBy = seat;
          b.matchedBy = seat;
          g.scores[seat] += 1;
          g.flippedIndices = [];
          if (g.scores[0] + g.scores[1] === MEMORY_ICONS.length) {
            g.finished = true;
            if (g.scores[0] > g.scores[1]) g.winnerSeat = 0;
            else if (g.scores[1] > g.scores[0]) g.winnerSeat = 1;
            else g.winnerSeat = 'draw';
          }
          return { changed: true, sound: g.finished ? 'win' : 'score' };
        }
        // Mismatch — caller server should schedule flip back
        g.locked = true;
        return { changed: true, sound: 'flip', flipBackIndices: [aIdx, bIdx] };
      }
      return { changed: true, sound: 'flip' };
    }

    case 'rps': {
      if (action.type !== 'pick') return { changed: false };
      const choice = action.choice;
      if (!['rock', 'paper', 'scissors'].includes(choice)) return { changed: false };
      if (g.picks[seat] !== null) return { changed: false };
      g.picks[seat] = choice;

      if (g.picks[0] !== null && g.picks[1] !== null) {
        const [p0, p1] = g.picks;
        let roundWinner = 'draw';
        if (
          (p0 === 'rock' && p1 === 'scissors') ||
          (p0 === 'paper' && p1 === 'rock') ||
          (p0 === 'scissors' && p1 === 'paper')
        ) {
          roundWinner = 0;
          g.scores[0] += 1;
        } else if (p0 !== p1) {
          roundWinner = 1;
          g.scores[1] += 1;
        }
        g.lastRound = { round: g.round, picks: [p0, p1], winnerSeat: roundWinner };
        g.history.push(g.lastRound);
        g.picks = [null, null];
        g.round += 1;

        if (g.scores[0] >= g.targetWins) {
          g.winnerSeat = 0;
          g.finished = true;
        } else if (g.scores[1] >= g.targetWins) {
          g.winnerSeat = 1;
          g.finished = true;
        }
        return { changed: true, sound: g.finished ? 'win' : roundWinner === 'draw' ? 'flip' : 'score' };
      }
      return { changed: true, sound: 'place' };
    }

    case 'wordguess': {
      if (action.type !== 'guess') return { changed: false };
      const playerBoard = g.boards[seat];
      if (!playerBoard || playerBoard.done) return { changed: false };
      const raw = String(action.word || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
      if (raw.length !== 5) return { changed: false, error: 'Enter exactly 5 letters' };
      const result = evaluateWordGuess(raw, g.secret);
      playerBoard.guesses.push({ word: raw, result });
      if (raw === g.secret) {
        playerBoard.solved = true;
        playerBoard.done = true;
        g.winnerSeat = seat;
        g.finished = true;
        return { changed: true, sound: 'win' };
      }
      if (playerBoard.guesses.length >= g.maxAttempts) {
        playerBoard.done = true;
        if (g.boards[0].done && g.boards[1].done && !g.boards[0].solved && !g.boards[1].solved) {
          g.winnerSeat = 'draw';
          g.finished = true;
        }
      }
      return { changed: true, sound: 'place' };
    }

    case 'drawguess': {
      if (action.type === 'pick_word') {
        if (seat !== g.drawerSeat || g.phase !== 'picking') return { changed: false };
        const word = String(action.word || '').toUpperCase();
        if (!g.wordChoices.includes(word)) return { changed: false };
        g.secretWord = word;
        g.phase = 'drawing';
        g.strokes = [];
        g.roundEndsAt = Date.now() + 75000; // 75s per round
        return { changed: true, sound: 'place', scheduleRoundEnd: 75000 };
      }
      if (action.type === 'stroke') {
        if (seat !== g.drawerSeat || g.phase !== 'drawing') return { changed: false };
        const s = action.stroke;
        if (!s || !Array.isArray(s.points) || s.points.length === 0) return { changed: false };
        g.strokes.push(s);
        if (g.strokes.length > 400) g.strokes.shift();
        return { changed: true, broadcastStroke: s };
      }
      if (action.type === 'clear') {
        if (seat !== g.drawerSeat || g.phase !== 'drawing') return { changed: false };
        g.strokes = [];
        return { changed: true, sound: 'flip' };
      }
      if (action.type === 'undo') {
        if (seat !== g.drawerSeat || g.phase !== 'drawing') return { changed: false };
        g.strokes.pop();
        return { changed: true };
      }
      if (action.type === 'guess') {
        if (seat === g.drawerSeat || g.phase !== 'drawing') return { changed: false };
        const text = String(action.text || '').trim().slice(0, 40);
        if (!text) return { changed: false };
        const correct = text.toUpperCase() === g.secretWord;
        const player = room.players[seat];
        g.guesses.push({ seat, name: player?.name || `P${seat + 1}`, text, correct });
        if (correct) {
          g.scores[seat] += 1;
          g.phase = 'round_end';
          g.roundEndsAt = null;
          return { changed: true, sound: 'score', advanceDrawRound: true };
        }
        return { changed: true, sound: 'flip' };
      }
      return { changed: false };
    }

    case 'reaction': {
      if (action.type === 'start_round' && g.phase === 'ready') {
        g.phase = 'waiting';
        g.lastResult = null;
        const delayMs = 1500 + Math.floor(Math.random() * 2800);
        return { changed: true, startReactionDelay: delayMs };
      }
      if (action.type === 'tap') {
        if (g.phase === 'waiting') {
          // False start! Opponent gets the point!
          const opp = 1 - seat;
          g.scores[opp] += 1;
          g.phase = 'round_end';
          g.lastResult = { type: 'false_start', offenderSeat: seat, winnerSeat: opp };
          if (g.scores[opp] >= g.targetWins) {
            g.winnerSeat = opp;
            g.finished = true;
          } else {
            g.round += 1;
          }
          return { changed: true, sound: 'score', scheduleReactionReady: !g.finished };
        }
        if (g.phase === 'go') {
          const reactionMs = Math.max(1, Date.now() - g.goAt);
          g.scores[seat] += 1;
          g.phase = 'round_end';
          g.lastResult = { type: 'hit', winnerSeat: seat, reactionMs };
          if (g.scores[seat] >= g.targetWins) {
            g.winnerSeat = seat;
            g.finished = true;
          } else {
            g.round += 1;
          }
          return { changed: true, sound: g.finished ? 'win' : 'score', scheduleReactionReady: !g.finished };
        }
      }
      return { changed: false };
    }

    case 'mathduel': {
      if (action.type !== 'answer') return { changed: false };
      if (g.lockedSeats.includes(seat)) return { changed: false };
      const val = Number(action.value);
      if (val === g.question.answer) {
        g.scores[seat] += 1;
        g.lastResult = { winnerSeat: seat, prompt: g.question.prompt, answer: g.question.answer };
        if (g.scores[seat] >= g.targetWins) {
          g.winnerSeat = seat;
          g.finished = true;
          return { changed: true, sound: 'win' };
        }
        g.round += 1;
        g.question = generateMathQuestion();
        g.lockedSeats = [];
        return { changed: true, sound: 'score' };
      }
      g.lockedSeats.push(seat);
      if (g.lockedSeats.length === 2) {
        g.lastResult = { winnerSeat: 'draw', prompt: g.question.prompt, answer: g.question.answer };
        g.question = generateMathQuestion();
        g.lockedSeats = [];
      }
      return { changed: true, sound: 'flip' };
    }

    default:
      return { changed: false };
  }
}
