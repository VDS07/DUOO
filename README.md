# DuoCode — Spider-Verse 2-Player Room-Code Arcade

A real-time multiplayer 2-player browser game arcade with instant 5-character room codes, zero accounts, and seamless mid-session game switching.

## Included 10 Live Multiplayer Games

1. **Tic-Tac-Toe** (`CAB-01`) — 3×3 fast duel with winning line highlight
2. **Draw & Guess** (`CAB-02`) — Live synced HTML5 canvas drawing, color palette, undo/clear, timer & live guess feed
3. **Four in a Row** (`CAB-03`) — 7×6 animated gravity drop board
4. **Dots & Boxes** (`CAB-04`) — 4×4 dots (3×3 boxes) with extra turn on capture
5. **Chess 1v1** (`CAB-05`) — Full legal chess powered by `chess.js` with Blitz 5-min clocks & pawn promotion
6. **Memory Match** (`CAB-06`) — 4×4 icon pairs deck with extra turn on match
7. **Rock Paper Scissors** (`CAB-07`) — Secret lock-in Best of 5 duel
8. **Word Guess** (`CAB-08`) — 5-letter head-to-head speed race with masked opponent progress grid
9. **Reaction Duel** (`CAB-09`) — Best of 5 reflex duel with false-start detection & millisecond readout
10. **Quick Math Duel** (`CAB-10`) — Best of 5 arithmetic speed battle

## Features

- **5-Character Room Codes & Shareable Invite Links** (`?join=K7P2M`)
- **Authoritative Node.js + Express + Socket.IO Server** (prevents cheating & hides secret picks/words)
- **Auto-Reconnect** via browser `sessionId` (refreshing keeps your seat)
- **Mid-Session Game Switching** via the bottom arcade dock without re-inviting
- **Cumulative Scoreboard & Victory Podium** with win streaks & confetti
- **Quick Comic Emotes & Web Audio SFX** (with mute toggle)

## Run Locally

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3000` in two browser tabs (or on two devices on the same Wi-Fi network!). Click **Play Now** on tab 1 to get a room code, then enter the code on tab 2 (or paste the invite link).

## Deploy on Vercel

This repo is pre-configured for **Vercel** with `vercel.json`, `api/socket-io.js` (Socket.IO over WebSockets on Fluid Compute), and `api/health.js`.

1. Push this folder to a GitHub/GitLab/Bitbucket repository (`.gitignore` already excludes `node_modules/`, `dist/`, and `.vercel/`).
2. Import the repository at [vercel.com/new](https://vercel.com/new) — Vercel auto-detects `vercel.json`:
   - **Framework:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Socket.IO Function:** `api/socket-io.js` (`maxDuration: 300`, path `/api/socket-io/socket.io`, `transports: ['websocket']`)
3. Click **Deploy**!

> **Note on scaling multiplayer rooms on Vercel:** Rooms are currently stored in-memory (`Map`), which works on a single warm Fluid Compute instance for testing and small demos. Because Vercel Functions do not guarantee instance affinity across connections, for reliable multi-instance production rooms, connect an external store such as **Upstash Redis** from the Vercel Marketplace.

You can also deploy via the Vercel CLI:
```bash
npm i -g vercel
vercel --prod
```

## Host on a Single Node Server (Alternative)

If you prefer a single persistent process with in-memory rooms:
- **Render.com / Railway.app / Fly.io**: Build Command `npm install && npm run build`, Start Command `npm start`.
