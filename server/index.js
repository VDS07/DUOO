import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { GAME_IDS, GAME_META } from './games.js';
import { createRoomStore, attachSocketHandlers } from './socketHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  path: '/api/socket-io',
  addTrailingSlash: false,
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const rooms = createRoomStore();
attachSocketHandlers(io, rooms);

// REST endpoints
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size, games: GAME_IDS });
});

app.get('/api/rooms/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = rooms.get(code);
  if (!room) {
    return res.status(404).json({ exists: false, message: 'Room not found' });
  }
  const openSeat = room.players.some((p) => !p || !p.connected);
  return res.json({
    exists: true,
    code: room.code,
    gameId: room.gameId,
    gameTitle: GAME_META[room.gameId]?.title || room.gameId,
    playersCount: room.players.filter(Boolean).length,
    full: !openSeat,
  });
});

// Serve production frontend build if present
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.send('DuoCode server running! Run "npm run build" to serve the frontend.');
  });
}

server.listen(PORT, () => {
  console.log(`⚡ DuoCode Arena Server running on http://localhost:${PORT}`);
});
