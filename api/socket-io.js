import http from 'http';
import { Server } from 'socket.io';
import { createRoomStore, attachSocketHandlers } from '../server/socketHandler.js';

const rooms = createRoomStore();
const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, rooms: rooms.size, transport: 'websocket' }));
});

const io = new Server(server, {
  path: '/api/socket-io/socket.io',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  transports: ['websocket'],
});

attachSocketHandlers(io, rooms);

export default server;
