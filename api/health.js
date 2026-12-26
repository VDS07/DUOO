import { GAME_IDS } from '../server/games.js';

export function GET() {
  return Response.json({ ok: true, runtime: 'vercel-function', games: GAME_IDS });
}
