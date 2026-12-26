import React, { useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw, Shuffle, X } from 'lucide-react';
import { LIVE_GAMES } from '../lib/catalog.js';

export default function VictoryView({ room, onLeave, onRematch, onSwitchGame }) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const p0 = room.players[0] || { name: 'Player 1', score: 0, streak: 0, wins: 0 };
  const p1 = room.players[1] || { name: 'Player 2', score: 0, streak: 0, wins: 0 };

  let headline = "IT'S A DEAD HEAT!";
  let badge = 'MATCH COMPLETE • TIE SET';
  if (p0.score > p1.score) {
    headline = `${p0.name.toUpperCase()} TAKES THE SET!`;
    badge = `MATCH WINNER • ${Math.max(1, p0.streak)}-WIN STREAK!`;
  } else if (p1.score > p0.score) {
    headline = `${p1.name.toUpperCase()} TAKES THE SET!`;
    badge = `MATCH WINNER • ${Math.max(1, p1.streak)}-WIN STREAK!`;
  }

  const totalMatches = Math.max(1, p0.score + p1.score);
  const p0Pct = Math.round((p0.score / totalMatches) * 100);
  const p1Pct = Math.round((p1.score / totalMatches) * 100);

  const uniqueGames = [...new Set((room.matchHistory || []).map((m) => m.title))];
  const summaryText =
    uniqueGames.length > 0
      ? uniqueGames.join(' & ')
      : room.gameMeta?.title || 'DuoCode Arcade';

  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 4.3 + Math.random() * 2) % 100}%`,
        color: ['#D9164B', '#00F0FF', '#FFE600', '#4F46E5', '#22C55E'][i % 5],
        delay: `${(i * 0.14) % 1.8}s`,
        duration: `${2.8 + (i % 4) * 0.6}s`,
      })),
    []
  );

  return (
    <div className="min-h-screen flex flex-col spider-halftone arena-radial-glow relative overflow-hidden">
      {/* Confetti Burst */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {confetti.map((c) => (
          <span
            key={c.id}
            style={{
              left: c.left,
              backgroundColor: c.color,
              animation: `confetti-fall ${c.duration} linear ${c.delay} infinite`,
            }}
            className="absolute top-0 h-3 w-2 rounded-[1px] opacity-80"
          />
        ))}
      </div>

      {/* Top Header */}
      <header className="relative z-10 border-b-[3px] border-dark-on-surface bg-dark-surface-container-lowest/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 sm:px-8 py-3.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onLeave}
              className="comic-btn inline-flex items-center gap-1 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-3 py-1.5 font-label text-xs font-bold text-dark-on-surface"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Lobby
            </button>
            <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-3 py-1.5 font-mono text-sm font-bold text-dark-tertiary">
              ROOM {room.code}
            </div>
          </div>

          <span className="rounded-sm border-2 border-dark-on-surface bg-success px-3 py-1 font-mono text-xs font-bold text-on-success">
            {room.players.filter(Boolean).length}/2 IN ROOM
          </span>
        </div>
      </header>

      {/* Main Victory Podium */}
      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 sm:px-8 py-12 flex flex-col justify-center gap-6">
        <section className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low comic-card-halftone p-8 sm:p-10 text-center shadow-comic-gold flex flex-col items-center gap-5 animate-pop-in">
          <span className="-rotate-2 inline-flex rounded-sm border-2 border-dark-on-surface bg-gold px-4 py-1 font-mono text-xs font-bold text-on-gold">
            {badge}
          </span>

          <h1 className="font-headline text-5xl sm:text-6xl tracking-wider text-dark-on-surface spider-glitch-text">
            {headline}
          </h1>

          <p className="font-body text-base text-dark-on-surface-variant">
            Final Score:{' '}
            <strong className="font-mono text-dark-primary">{p0.score}</strong>
            {' - '}
            <strong className="font-mono text-dark-tertiary">{p1.score}</strong> across{' '}
            {summaryText}.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={onRematch}
              className="comic-btn inline-flex items-center gap-2 rounded-sm border-[3px] border-dark-on-surface bg-dark-primary-container px-7 py-3 font-headline text-2xl tracking-wider text-white shadow-comic-sm-cyan"
            >
              <RotateCcw className="h-5 w-5" />
              PLAY REMATCH
            </button>
            <button
              type="button"
              onClick={() => setSwitcherOpen(true)}
              className="comic-btn inline-flex items-center gap-2 rounded-sm border-[3px] border-dark-on-surface bg-dark-secondary-container px-7 py-3 font-headline text-2xl tracking-wider text-white shadow-comic-sm-gold"
            >
              <Shuffle className="h-5 w-5" />
              SWITCH GAME
            </button>
          </div>
        </section>

        {/* P1 & P2 Stat Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <article className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-5 shadow-comic-crimson flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border-2 border-dark-on-surface bg-dark-primary-container font-headline text-2xl text-white">
                P1
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-2xl tracking-wider text-dark-on-surface truncate">
                  {p0.name.toUpperCase()}
                </h2>
                <span className="font-mono text-[11px] font-bold text-dark-primary">
                  {p0Pct}% WIN • {p0.streak} STREAK
                </span>
              </div>
            </div>
            <span className="font-mono text-2xl font-bold text-dark-primary tabular-nums shrink-0">
              {p0.score} {p0.score === 1 ? 'PT' : 'PTS'}
            </span>
          </article>

          <article className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-5 shadow-comic-cyan flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border-2 border-dark-on-surface bg-dark-secondary-container font-headline text-2xl text-white">
                P2
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-2xl tracking-wider text-dark-on-surface truncate">
                  {p1.name.toUpperCase()}
                </h2>
                <span className="font-mono text-[11px] font-bold text-dark-tertiary">
                  {p1Pct}% WIN • {p1.streak} STREAK
                </span>
              </div>
            </div>
            <span className="font-mono text-2xl font-bold text-dark-tertiary tabular-nums shrink-0">
              {p1.score} {p1.score === 1 ? 'PT' : 'PTS'}
            </span>
          </article>
        </section>
      </main>

      {switcherOpen && (
        <div className="fixed inset-0 z-50 bg-dark-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-5 shadow-comic-cyan max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-headline text-3xl tracking-wider text-gold">
                  SWITCH GAME IN ROOM {room.code}
                </h3>
                <p className="font-body text-xs text-dark-on-surface-variant">
                  Both players jump straight into the new game — scores stay saved!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                className="comic-btn rounded-sm border-2 border-dark-on-surface bg-dark-surface-container p-1.5 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {LIVE_GAMES.map((g) => {
                const active = room.gameId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSwitchGame(g.id);
                      setSwitcherOpen(false);
                    }}
                    className={`comic-btn rounded-sm border-2 p-3 text-left ${
                      active
                        ? 'border-gold bg-dark-primary-container text-white'
                        : 'border-dark-on-surface bg-dark-surface-container text-dark-on-surface hover:border-dark-tertiary'
                    }`}
                  >
                    <span className="block font-mono text-[10px] opacity-80">{g.cab} • {g.category}</span>
                    <span className="font-headline text-xl tracking-wider block">
                      {g.title.toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
