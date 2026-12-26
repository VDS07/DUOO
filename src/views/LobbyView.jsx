import React, { useState, useMemo } from 'react';
import {
  Zap,
  Copy,
  Check,
  RefreshCw,
  Play,
  Bot,
  Search,
  Volume2,
  VolumeX,
  User,
} from 'lucide-react';
import { LIVE_GAMES, CATEGORIES, SHADOW_CLASS } from '../lib/catalog.js';
import { generatePreviewCode } from '../lib/session.js';
import GameThumbnail from '../components/GameThumbnail.jsx';

export default function LobbyView({
  playerName,
  onNameChange,
  onCreateRoom,
  onStartBot,
  onJoinRoom,
  joinError,
  muted,
  onToggleMute,
  connecting,
}) {
  const [selectedGameId, setSelectedGameId] = useState('tictactoe');
  const [previewCode, setPreviewCode] = useState(() => generatePreviewCode());
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('All');

  const selectedGame =
    LIVE_GAMES.find((g) => g.id === selectedGameId) || LIVE_GAMES[0];
  const featured = LIVE_GAMES.filter((g) => g.featured);

  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LIVE_GAMES.filter((g) => {
      const catOk = activeCat === 'All' || g.category === activeCat;
      const searchOk =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [search, activeCat]);

  const handleCopyPreview = () => {
    navigator.clipboard?.writeText(previewCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length !== 5) {
      onJoinRoom(cleaned);
      return;
    }
    onJoinRoom(cleaned);
  };

  const handleSelectGame = (gameId, autoScroll = true) => {
    setSelectedGameId(gameId);
    setPreviewCode(generatePreviewCode());
    if (autoScroll && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col spider-halftone arena-radial-glow">
      {/* Sticky Comic Header */}
      <header className="sticky top-0 z-30 border-b-[3px] border-dark-on-surface bg-dark-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 -rotate-3 items-center justify-center rounded-sm border-2 border-dark-on-surface bg-dark-primary-container text-white shadow-comic-sm-cyan">
              <Zap className="h-6 w-6 fill-gold text-gold" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-headline text-3xl sm:text-4xl tracking-wider text-dark-on-surface spider-glitch-sm">
                DUOCODE
              </span>
              <span className="hidden sm:inline-flex -rotate-2 items-center rounded-sm border-2 border-dark-on-surface bg-gold px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-gold">
                2P · NO LOGIN
              </span>
            </div>
          </div>

          {/* Right controls: Name + Join Code + Sound */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 rounded-sm border-2 border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1.5">
              <User className="h-3.5 w-3.5 text-dark-tertiary" />
              <input
                type="text"
                maxLength={14}
                value={playerName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Your nickname"
                aria-label="Your nickname"
                className="w-28 bg-transparent font-label text-xs font-semibold text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none"
              />
            </div>

            <form onSubmit={handleJoinSubmit} className="flex items-center gap-2">
              <label className="sr-only" htmlFor="join-code-input">
                5-character room code
              </label>
              <input
                id="join-code-input"
                type="text"
                maxLength={5}
                value={joinCode}
                onChange={(e) =>
                  setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))
                }
                placeholder="CODE"
                className="w-24 sm:w-28 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-2.5 py-1.5 text-center font-mono text-sm font-bold tracking-widest uppercase text-dark-tertiary placeholder:text-dark-on-surface-variant/70 focus:border-dark-tertiary focus:outline-none"
              />
              <button
                type="submit"
                disabled={connecting}
                className="comic-btn rounded-sm border-2 border-dark-on-surface bg-dark-secondary-container px-4 py-1.5 font-headline text-xl tracking-wider text-white shadow-comic-sm-cyan disabled:opacity-60"
              >
                JOIN ROOM
              </button>
            </form>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Unmute SFX' : 'Mute SFX'}
              className="comic-btn h-9 w-9 flex items-center justify-center rounded-sm border-2 border-dark-on-surface bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high"
            >
              {muted ? <VolumeX className="h-4 w-4 text-dark-primary" /> : <Volume2 className="h-4 w-4 text-dark-tertiary" />}
            </button>
          </div>
        </div>

        {joinError && (
          <div className="mx-auto max-w-6xl px-4 sm:px-8 pb-2.5">
            <p
              role="alert"
              className="inline-block rounded-sm border-2 border-dark-primary-container bg-dark-error-container px-3 py-1 font-mono text-xs font-bold text-dark-error animate-comic-shake"
            >
              {joinError}
            </p>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 py-8 sm:py-12 flex flex-col gap-12">
        {/* Section 1: Hero + Room Code Comic Ticket */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex -rotate-1 items-center rounded-sm border-2 border-dark-on-surface bg-dark-primary-container px-3 py-1 font-mono text-xs font-bold text-white">
                ISSUE #01 · MULTIVERSE 2P
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1 font-mono text-xs font-bold text-success">
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                10 LIVE GAMES READY
              </span>
            </div>

            <h1 className="font-headline text-5xl sm:text-6xl md:text-[66px] leading-[1.02] tracking-wider text-dark-on-surface spider-glitch-text">
              PICK A GAME.
              <br />
              SHARE THE CODE.
            </h1>

            <p className="font-body text-base sm:text-lg text-dark-on-surface-variant max-w-xl leading-relaxed">
              Tap any comic arcade cabinet below to generate a 5-letter room code. Send the code or link to a friend and battle live in 1v1 — no sign-up, no downloads, and instant game switching!
            </p>

            {/* Mobile Nickname input */}
            <div className="flex md:hidden items-center gap-2 max-w-xs rounded-sm border-2 border-dark-outline-variant bg-dark-surface-container-low px-3 py-2">
              <User className="h-4 w-4 text-dark-tertiary" />
              <input
                type="text"
                maxLength={14}
                value={playerName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Your nickname (optional)"
                className="flex-1 bg-transparent font-label text-sm text-dark-on-surface focus:outline-none"
              />
            </div>
          </div>

          {/* Comic Ticket Card */}
          <div className="lg:col-span-5">
            <article className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low comic-card-halftone p-5 sm:p-6 shadow-comic-cyan flex flex-col gap-4">
              <header className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-dark-tertiary tracking-wider">
                    SELECTED GAME • {selectedGame.cab}
                  </span>
                  <h2 className="font-headline text-3xl tracking-wider text-dark-on-surface">
                    {selectedGame.title.toUpperCase()}
                  </h2>
                </div>
                <span className="rotate-2 rounded-sm border-2 border-dark-on-surface bg-gold px-2.5 py-0.5 font-mono text-xs font-bold text-on-gold">
                  READY!
                </span>
              </header>

              {/* Code Preview Well */}
              <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-lowest p-3.5 flex items-center justify-between gap-2">
                <div>
                  <span className="block font-mono text-[10px] font-bold text-dark-on-surface-variant tracking-wider">
                    ROOM CODE
                  </span>
                  <span className="font-mono text-3xl font-bold tracking-[0.18em] text-dark-tertiary tabular-nums">
                    {previewCode}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyPreview}
                    className="comic-btn inline-flex items-center gap-1 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-2.5 py-2 font-label text-xs font-bold text-dark-on-surface hover:bg-dark-surface-container-high"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewCode(generatePreviewCode())}
                    title="Generate new code"
                    className="comic-btn flex items-center justify-center rounded-sm border-2 border-dark-on-surface bg-dark-surface-container p-2 text-dark-on-surface hover:bg-dark-surface-container-high"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={connecting}
                  onClick={() => onCreateRoom(selectedGame.id, previewCode)}
                  className="comic-btn w-full inline-flex items-center justify-center gap-2 rounded-sm border-[3px] border-dark-on-surface bg-dark-primary-container py-3.5 px-4 font-headline text-2xl tracking-wider text-white shadow-comic-sm-gold disabled:opacity-60"
                >
                  <Play className="h-5 w-5 fill-white" />
                  PLAY 2P
                </button>
                <button
                  type="button"
                  onClick={() => onStartBot(selectedGame.id)}
                  className="comic-btn w-full inline-flex items-center justify-center gap-2 rounded-sm border-[3px] border-dark-on-surface bg-dark-secondary-container py-3.5 px-4 font-headline text-2xl tracking-wider text-white shadow-comic-sm-cyan"
                >
                  <Bot className="h-5 w-5" />
                  VS BOT
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* Section 2: Featured Arcades */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-3xl tracking-wider text-dark-on-surface spider-glitch-sm">
              FEATURED ARCADES
            </h2>
            <span className="font-mono text-xs font-bold text-dark-tertiary">TOP 2P CABINETS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((game) => {
              const isSelected = selectedGameId === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => handleSelectGame(game.id)}
                  onDoubleClick={() => onCreateRoom(game.id, generatePreviewCode())}
                  className={`group text-left flex flex-col justify-between gap-3 rounded-sm border-[3px] bg-dark-surface-container-low comic-card-halftone p-3.5 transition-all duration-100 hover:-translate-y-1 ${
                    isSelected
                      ? 'border-gold ring-2 ring-gold/60'
                      : 'border-dark-on-surface'
                  } ${SHADOW_CLASS[game.shadow]}`}
                >
                  <div className="w-full rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-lowest overflow-hidden">
                    <div className="flex items-center justify-between border-b-2 border-dark-on-surface bg-dark-surface-container-high px-2.5 py-1">
                      <span className="font-mono text-[10px] font-bold text-dark-tertiary">{game.cab}</span>
                      <div className="flex items-center gap-1" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-dark-primary-container" />
                        <span className="h-2 w-2 rounded-full bg-gold" />
                        <span className="h-2 w-2 rounded-full bg-dark-tertiary" />
                      </div>
                    </div>
                    <div className="aspect-[120/72] w-full">
                      <GameThumbnail gameId={game.id} />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2 px-0.5">
                    <div>
                      <h3 className="font-headline text-2xl tracking-wider text-dark-on-surface leading-tight">
                        {game.title.toUpperCase()}
                      </h3>
                      <p className="font-body text-xs text-dark-on-surface-variant">
                        {game.duration} • {game.tagline}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-sm bg-dark-primary-container px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      2P
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: All 10 Live Arcade Games */}
        <section className="flex flex-col gap-5 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-3xl tracking-wider text-dark-on-surface spider-glitch-sm">
                ALL 10 LIVE ARCADE GAMES
              </h2>
              <p className="font-body text-sm text-dark-on-surface-variant">
                Every single cabinet below is 100% playable live online with a 5-letter room code.
              </p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-dark-on-surface-variant" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search games..."
                className="w-56 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low pl-9 pr-3 py-2 font-body text-sm text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-dark-tertiary focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? LIVE_GAMES.length
                  : LIVE_GAMES.filter((g) => g.category === cat).length;
              const active = activeCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`comic-btn rounded-sm border-2 border-dark-on-surface px-3 py-1 font-mono text-xs font-bold ${
                    active
                      ? 'bg-dark-primary-container text-white shadow-comic-sm-cyan'
                      : 'bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {filteredGames.map((game) => {
              const isSelected = selectedGameId === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => handleSelectGame(game.id)}
                  className={`text-left flex flex-col gap-2.5 rounded-sm border-[3px] bg-dark-surface-container-low p-3 transition-all duration-100 hover:-translate-y-1 ${
                    isSelected
                      ? 'border-gold shadow-comic-gold'
                      : 'border-dark-on-surface shadow-comic-sm-cyan'
                  }`}
                >
                  <div className="aspect-[120/72] w-full rounded-sm border-2 border-dark-on-surface overflow-hidden">
                    <GameThumbnail gameId={game.id} />
                  </div>
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <h3 className="font-headline text-xl tracking-wider text-dark-on-surface truncate">
                        {game.title.toUpperCase()}
                      </h3>
                      <span className="font-mono text-[10px] text-dark-on-surface-variant">
                        {game.category} • {game.duration}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-sm bg-success px-1.5 py-0.5 font-mono text-[9px] font-bold text-on-success">
                      LIVE
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t-[3px] border-dark-on-surface bg-dark-surface-container-lowest py-5 px-4 sm:px-8">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-dark-on-surface-variant">
          <span>⚡ DUOCODE — 2P INSTANT ROOM-CODE ARCADE</span>
          <span>NO ACCOUNTS • NO DOWNLOADS • 100% REAL-TIME</span>
        </div>
      </footer>
    </div>
  );
}
