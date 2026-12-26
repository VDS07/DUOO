import { Chess } from 'chess.js';
import { LIVE_GAME_MAP } from './catalog.js';

const BOT_WORDS = [
  'SPARK', 'BLAZE', 'STORM', 'COMIC', 'FLASH', 'CLASH', 'ARENA', 'CROWN',
  'QUEST', 'POWER', 'PULSE', 'NINJA', 'PIXEL', 'GHOST', 'MAGIC', 'FLAME',
  'TURBO', 'HYPER', 'CYBER', 'LASER', 'DRIFT', 'RALLY', 'SCORE', 'MATCH',
  'BOARD', 'CHESS', 'STACK', 'BLOCK', 'HEART', 'SMILE', 'BRAIN', 'THINK',
  'SMART', 'SHARP', 'QUICK', 'SWIFT', 'BRAVE', 'LUCKY', 'CLOUD', 'RIVER',
  'OCEAN', 'BEACH', 'STONE', 'BRICK', 'STEEL', 'GLASS', 'SPACE', 'ORBIT',
  'COMET', 'EARTH', 'LIGHT', 'NIGHT', 'DREAM', 'MUSIC', 'DANCE', 'PARTY',
  'PIZZA', 'MANGO', 'PEACH', 'LEMON', 'BERRY', 'APPLE', 'TIGER', 'EAGLE',
  'SHARK', 'WHALE', 'PANDA', 'HORSE', 'SNAKE', 'TRAIN', 'PLANE', 'SPEED',
  'PRIZE', 'WORLD', 'HAPPY', 'PEACE', 'GLORY', 'GUARD', 'QUEEN', 'TOWER',
  'FIELD', 'COURT', 'STAGE', 'PAINT', 'BRUSH', 'FRAME', 'STYLE', 'FROST',
  'EMBER', 'GREEN', 'CORAL', 'AMBER', 'PEARL', 'PRISM',
];

const DRAW_CHOICES = [
  'ROCKET', 'PIZZA', 'GUITAR', 'CASTLE', 'ROBOT', 'BANANA', 'DRAGON',
  'TROPHY', 'VOLCANO', 'OCTOPUS', 'CACTUS', 'DIAMOND', 'PENGUIN', 'RAINBOW',
  'UMBRELLA', 'UNICORN', 'CROWN', 'DOLPHIN', 'GHOST', 'MOON', 'SHARK',
];

const MEMORY_ICONS = ['bolt', 'flame', 'diamond', 'crown', 'star', 'rocket', 'ghost', 'heart'];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function checkTTT(board) {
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
  if (board.every((c) => c !== null)) return { winnerSeat: 'draw', line: [] };
  return null;
}

function checkFour(grid) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const val = grid[r][c];
      if (val === null) continue;
      for (const [dr, dc] of dirs) {
        const cells = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7 || grid[nr][nc] !== val) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) return { winnerSeat: val, cells };
      }
    }
  }
  if (grid[0].every((v) => v !== null)) return { winnerSeat: 'draw', cells: [] };
  return null;
}

function evalWord(guess, secret) {
  const res = Array(5).fill('absent');
  const counts = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === secret[i]) res[i] = 'correct';
    else counts[secret[i]] = (counts[secret[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    if (counts[guess[i]] > 0) {
      res[i] = 'present';
      counts[guess[i]] -= 1;
    }
  }
  return res;
}

function genMath() {
  const ops = ['+', '-', '×'];
  const op = pickRandom(ops);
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
    if (answer + delta >= 0) opts.add(answer + delta);
  }
  return {
    prompt: `${a} ${op} ${b} = ?`,
    answer,
    options: [...opts].sort(() => Math.random() - 0.5),
  };
}

export function createLocalGameState(gameId) {
  switch (gameId) {
    case 'tictactoe':
      return { type: 'tictactoe', board: Array(9).fill(null), turn: 0, winnerSeat: null, winLine: [], finished: false };
    case 'fourinarow':
      return { type: 'fourinarow', grid: Array.from({ length: 6 }, () => Array(7).fill(null)), turn: 0, lastMove: null, winnerSeat: null, winCells: [], finished: false };
    case 'dotsboxes': {
      const size = 4;
      return {
        type: 'dotsboxes',
        size,
        hEdges: Array.from({ length: size }, () => Array(size - 1).fill(null)),
        vEdges: Array.from({ length: size - 1 }, () => Array(size).fill(null)),
        boxes: Array.from({ length: size - 1 }, () => Array(size - 1).fill(null)),
        scores: [0, 0],
        turn: 0,
        winnerSeat: null,
        finished: false,
      };
    }
    case 'chess': {
      const c = new Chess();
      return {
        type: 'chess',
        fen: c.fen(),
        turn: 0,
        clocks: [300000, 300000],
        lastTickAt: Date.now(),
        lastMove: null,
        captured: [[], []],
        inCheck: false,
        statusText: "White's Move",
        winnerSeat: null,
        finished: false,
      };
    }
    case 'memory': {
      const deck = [...MEMORY_ICONS, ...MEMORY_ICONS]
        .sort(() => Math.random() - 0.5)
        .map((icon, id) => ({ id, icon, matchedBy: null, flipped: false }));
      return { type: 'memory', cards: deck, flippedIndices: [], scores: [0, 0], turn: 0, locked: false, winnerSeat: null, finished: false };
    }
    case 'rps':
      return { type: 'rps', round: 1, bestOf: 5, targetWins: 3, scores: [0, 0], myPick: null, locked: [false, false], lastRound: null, history: [], winnerSeat: null, finished: false };
    case 'wordguess': {
      const secret = pickRandom(BOT_WORDS);
      return {
        type: 'wordguess',
        secret,
        _realSecret: secret,
        maxAttempts: 6,
        boards: [
          { guesses: [], solved: false, done: false, attemptCount: 0 },
          { guesses: [], solved: false, done: false, attemptCount: 0 },
        ],
        winnerSeat: null,
        finished: false,
      };
    }
    case 'drawguess': {
      const choices = [...DRAW_CHOICES].sort(() => Math.random() - 0.5).slice(0, 3);
      return {
        type: 'drawguess',
        drawerSeat: 0,
        phase: 'picking',
        wordChoices: choices,
        secretWord: null,
        strokes: [],
        guesses: [],
        scores: [0, 0],
        round: 1,
        maxRounds: 3,
        roundEndsAt: null,
        winnerSeat: null,
        finished: false,
      };
    }
    case 'reaction':
      return { type: 'reaction', round: 1, targetWins: 3, scores: [0, 0], phase: 'ready', goAt: null, lastResult: null, winnerSeat: null, finished: false };
    case 'mathduel':
      return { type: 'mathduel', round: 1, targetWins: 3, scores: [0, 0], question: genMath(), lockedSeats: [], lastResult: null, winnerSeat: null, finished: false };
    default:
      return createLocalGameState('tictactoe');
  }
}

export function createBotRoom(gameId, playerName) {
  return {
    code: 'BOT',
    mode: 'bot',
    gameId,
    gameMeta: LIVE_GAME_MAP[gameId] || LIVE_GAME_MAP.tictactoe,
    view: 'playing',
    roundCount: 1,
    lastWinnerSeat: null,
    matchHistory: [],
    gameRecorded: false,
    mySeat: 0,
    players: [
      { seat: 0, name: (playerName || '').trim() || 'You', connected: true, score: 0, wins: 0, streak: 0 },
      { seat: 1, name: 'DUO-BOT', connected: true, score: 0, wins: 0, streak: 0 },
    ],
    game: createLocalGameState(gameId),
  };
}

export function cloneRoom(room) {
  return JSON.parse(JSON.stringify(room));
}

export function recordLocalWin(room) {
  if (!room.game?.finished || room.gameRecorded) return;
  room.gameRecorded = true;
  const w = room.game.winnerSeat;
  room.matchHistory.push({
    gameId: room.gameId,
    title: room.gameMeta?.title || room.gameId,
    winnerSeat: w,
    at: Date.now(),
  });
  if (w === 0 || w === 1) {
    room.players[w].score += 1;
    room.players[w].wins += 1;
    room.players[w].streak += 1;
    room.players[1 - w].streak = 0;
    room.lastWinnerSeat = w;
  } else {
    room.players[0].streak = 0;
    room.players[1].streak = 0;
  }
  if (room.game.type === 'wordguess') {
    room.game.secret = room.game._realSecret;
  }
}

// Compute box completion count for a Dots & Boxes edge
function countCompletedBoxes(g, orientation, r, c) {
  const max = g.size;
  let count = 0;
  const check = (br, bc) => {
    if (br < 0 || br >= max - 1 || bc < 0 || bc >= max - 1) return false;
    if (g.boxes[br][bc] !== null) return false;
    const hTop = g.hEdges[br][bc] !== null || (orientation === 'h' && r === br && c === bc);
    const hBot = g.hEdges[br + 1][bc] !== null || (orientation === 'h' && r === br + 1 && c === bc);
    const vL = g.vEdges[br][bc] !== null || (orientation === 'v' && r === br && c === bc);
    const vR = g.vEdges[br][bc + 1] !== null || (orientation === 'v' && r === br && c === bc + 1);
    return hTop && hBot && vL && vR;
  };
  if (orientation === 'h') {
    if (check(r - 1, c)) count++;
    if (check(r, c)) count++;
  } else {
    if (check(r, c - 1)) count++;
    if (check(r, c)) count++;
  }
  return count;
}

export function applyDotsEdge(g, seat, orientation, r, c) {
  const max = g.size;
  let scored = 0;
  if (orientation === 'h') {
    if (g.hEdges[r][c] !== null) return { changed: false, scored: 0 };
    g.hEdges[r][c] = seat;
    if (r > 0 && g.boxes[r - 1][c] === null && g.hEdges[r - 1][c] !== null && g.vEdges[r - 1][c] !== null && g.vEdges[r - 1][c + 1] !== null) {
      g.boxes[r - 1][c] = seat; g.scores[seat]++; scored++;
    }
    if (r < max - 1 && g.boxes[r][c] === null && g.hEdges[r + 1][c] !== null && g.vEdges[r][c] !== null && g.vEdges[r][c + 1] !== null) {
      g.boxes[r][c] = seat; g.scores[seat]++; scored++;
    }
  } else {
    if (g.vEdges[r][c] !== null) return { changed: false, scored: 0 };
    g.vEdges[r][c] = seat;
    if (c > 0 && g.boxes[r][c - 1] === null && g.hEdges[r][c - 1] !== null && g.hEdges[r + 1][c - 1] !== null && g.vEdges[r][c - 1] !== null) {
      g.boxes[r][c - 1] = seat; g.scores[seat]++; scored++;
    }
    if (c < max - 1 && g.boxes[r][c] === null && g.hEdges[r][c] !== null && g.hEdges[r + 1][c] !== null && g.vEdges[r][c + 1] !== null) {
      g.boxes[r][c] = seat; g.scores[seat]++; scored++;
    }
  }
  const total = (max - 1) * (max - 1);
  if (g.scores[0] + g.scores[1] === total) {
    g.finished = true;
    g.winnerSeat = g.scores[0] > g.scores[1] ? 0 : g.scores[1] > g.scores[0] ? 1 : 'draw';
  } else if (scored === 0) {
    g.turn = 1 - seat;
  }
  return { changed: true, scored };
}

export function chooseBotTTT(board) {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  if (!empty.length) return -1;
  // Win if possible
  for (const idx of empty) {
    const copy = [...board]; copy[idx] = 1;
    if (checkTTT(copy)?.winnerSeat === 1) return idx;
  }
  // Block player win
  for (const idx of empty) {
    const copy = [...board]; copy[idx] = 0;
    if (checkTTT(copy)?.winnerSeat === 0) return idx;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return pickRandom(corners);
  return pickRandom(empty);
}

export function chooseBotFour(grid) {
  const validCols = [0, 1, 2, 3, 4, 5, 6].filter((c) => grid[0][c] === null);
  if (!validCols.length) return -1;
  const tryDrop = (col, seat) => {
    const copy = grid.map((r) => [...r]);
    for (let r = 5; r >= 0; r--) {
      if (copy[r][col] === null) { copy[r][col] = seat; return checkFour(copy)?.winnerSeat === seat; }
    }
    return false;
  };
  for (const c of validCols) if (tryDrop(c, 1)) return c;
  for (const c of validCols) if (tryDrop(c, 0)) return c;
  const center = validCols.filter((c) => [2, 3, 4].includes(c));
  return center.length ? pickRandom(center) : pickRandom(validCols);
}

export function chooseBotDotsEdge(g) {
  const max = g.size;
  const edges = [];
  for (let r = 0; r < max; r++) {
    for (let c = 0; c < max - 1; c++) {
      if (g.hEdges[r][c] === null) edges.push({ orientation: 'h', r, c });
    }
  }
  for (let r = 0; r < max - 1; r++) {
    for (let c = 0; c < max; c++) {
      if (g.vEdges[r][c] === null) edges.push({ orientation: 'v', r, c });
    }
  }
  if (!edges.length) return null;
  const scoring = edges.filter((e) => countCompletedBoxes(g, e.orientation, e.r, e.c) > 0);
  if (scoring.length) return pickRandom(scoring);
  return pickRandom(edges);
}

export function chooseBotChessMove(fen) {
  const c = new Chess(fen);
  const moves = c.moves({ verbose: true });
  if (!moves.length) return null;
  const captures = moves.filter((m) => m.captured);
  if (captures.length && Math.random() < 0.75) return pickRandom(captures);
  return pickRandom(moves);
}

export { checkTTT, checkFour, evalWord, BOT_WORDS, DRAW_CHOICES, MEMORY_ICONS, pickRandom };
