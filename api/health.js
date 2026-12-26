import { GAME_IDS } from '../server/games.js';

export function GET() {
  return Response.json({ ok: true, games: GAME_IDS });
}
