import React, { useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Check,
  Link2,
  Volume2,
  VolumeX,
  Grid,
  X,
} from 'lucide-react';
import { LIVE_GAMES, QUICK_EMOTES } from '../lib/catalog.js';
import ResultStampOverlay from '../components/ResultStampOverlay.jsx';
import TicTacToeGame from '../games/TicTacToeGame.jsx';
import FourInARowGame from '../games/FourInARowGame.jsx';
import DotsBoxesGame from '../games/DotsBoxesGame.jsx';
import ChessGame from '../games/ChessGame.jsx';
import MemoryMatchGame from '../games/MemoryMatchGame.jsx';
import RockPaperScissorsGame from '../games/RockPaperScissorsGame.jsx';
import WordGuessGame from '../games/WordGuessGame.jsx';
import DrawGuessGame from '../games/DrawGuessGame.jsx';
import ReactionDuelGame from '../games/ReactionDuelGame.jsx';
import MathDuelGame from '../games/MathDuelGame.jsx';

export default function RoomView({
  room,
  socket,
  emotes,
  onLeave,
  onAction,
  onSwitchGame,
  onRematch,
  onEndMatch,
  onSendEmote,
  muted,
  onToggleMute,
}) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const p0 = room.players[0];
  const p1 = room.players[1];
  const waitingForP2 = !p1 || !p1.connected;

  const copyCode = () => {
    navigator.clipboard?.writeText(room.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1600);
  };

  const copyShareLink = () => {
    const url = `${window.location.origin}/?join=${room.code}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const commonProps = {
    game: room.game,
    mySeat: room.mySeat,
    players: room.players,
    onAction,
    onRematch,
    socket,
  };

  const renderActiveGame = () => {
    switch (room.gameId) {
      case 'tictactoe':
        return <TicTacToeGame {...commonProps} />;
      case 'fourinarow':
        return <FourInARowGame {...commonProps} />;
      case 'dotsboxes':
        return <DotsBoxesGame {...commonProps} />;
      case 'chess':
        return <ChessGame {...commonProps} />;
      case 'memory':
        return <MemoryMatchGame {...commonProps} />;
      case 'rps':
        return <RockPaperScissorsGame {...commonProps} />;
      case 'wordguess':
        return <WordGuessGame {...commonProps} />;
      case 'drawguess':
        return <DrawGuessGame {...commonProps} />;
      case 'reaction':
        return <ReactionDuelGame {...commonProps} />;
      case 'mathduel':
        return <MathDuelGame {...commonProps} />;
      default:
        return <TicTacToeGame {...commonProps} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between pb-24 spider-halftone arena-radial-glow">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b-[3px] border-dark-on-surface bg-dark-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3 sm:px-6 py-3">
          {/* Left: Lobby + Code */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLeave}
              className="comic-btn inline-flex items-center gap-1 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-2.5 py-1.5 font-label text-xs font-bold text-dark-on-surface hover:bg-dark-surface-container-high"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Lobby
            </button>

            <button
              type="button"
              onClick={copyCode}
              className="comic-btn flex items-center gap-2 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-3 py-1.5"
              title="Copy room code"
            >
              <span className="font-mono text-sm font-bold tracking-widest text-dark-tertiary tabular-nums">
                {room.code}
              </span>
              {copiedCode ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <span className="font-label text-[11px] text-dark-on-surface-variant">Copy</span>
              )}
            </button>

            <button
              type="button"
              onClick={copyShareLink}
              className="hidden sm:inline-flex comic-btn items-center gap-1 rounded-sm border-2 border-dark-outline-variant bg-dark-surface-container px-2.5 py-1.5 font-mono text-[11px] font-bold text-dark-on-surface hover:border-dark-tertiary"
              title="Copy invite link"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-success" /> : <Link2 className="h-3.5 w-3.5 text-dark-tertiary" />}
              {copiedLink ? 'Link Copied!' : 'Invite Link'}
            </button>
          </div>

          {/* Center: 1v1 VS Strip */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-sm border-2 border-dark-on-surface bg-dark-primary-container px-2.5 py-1 text-white">
              <span
                className={`h-2 w-2 rounded-full ${p0?.connected ? 'bg-success' : 'bg-warning'}`}
              />
              <span className="font-label text-xs font-bold max-w-[85px] truncate">
                {p0?.name || 'Player 1'}
              </span>
              <span className="font-mono text-sm font-bold tabular-nums">{p0?.score ?? 0}</span>
            </div>

            <span className="font-headline text-xl text-gold">VS</span>

            <div className="flex items-center gap-2 rounded-sm border-2 border-dark-on-surface bg-dark-secondary-container px-2.5 py-1 text-white">
              <span className="font-mono text-sm font-bold tabular-nums">{p1?.score ?? 0}</span>
              <span className="font-label text-xs font-bold max-w-[85px] truncate">
                {p1?.name || 'Waiting...'}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${p1?.connected ? 'bg-success' : 'bg-warning animate-pulse'}`}
              />
            </div>
          </div>

          {/* Right: Mute + End Match */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              className="comic-btn h-8 w-8 flex items-center justify-center rounded-sm border-2 border-dark-on-surface bg-dark-surface-container text-dark-on-surface"
            >
              {muted ? <VolumeX className="h-4 w-4 text-dark-primary" /> : <Volume2 className="h-4 w-4 text-dark-tertiary" />}
            </button>
            <button
              type="button"
              onClick={onEndMatch}
              className="comic-btn rounded-sm border-2 border-dark-on-surface bg-gold px-3.5 py-1 font-headline text-lg tracking-wider text-on-gold shadow-comic-sm-crimson"
            >
              END MATCH
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-3 sm:px-6 py-6 flex flex-col items-center justify-center gap-4 relative">
        {/* Floating Emote Toasts */}
        <div className="fixed top-20 right-4 z-40 flex flex-col gap-1.5 pointer-events-none">
          {emotes.map((em) => (
            <div
              key={em.id}
              className={`animate-pop-in rounded-sm border-2 border-dark-on-surface px-3 py-1.5 font-mono text-xs font-bold shadow-comic-sm-cyan ${
                em.seat === 0
                  ? 'bg-dark-primary-container text-white'
                  : 'bg-dark-secondary-container text-white'
              }`}
            >
              <span className="opacity-80">{em.name}:</span> {em.text}
            </div>
          ))}
        </div>

        {/* Waiting for Player 2 Callout */}
        {waitingForP2 && (
          <div className="w-full max-w-3xl rounded-sm border-2 border-gold bg-dark-surface-container-low px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-comic-sm-gold">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gold animate-ping" />
              <span className="font-mono text-xs sm:text-sm font-bold text-gold">
                Waiting for Player 2 to join Room{' '}
                <span className="text-dark-tertiary underline decoration-2">{room.code}</span>...
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyCode}
                className="comic-btn inline-flex items-center gap-1 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-2.5 py-1 font-mono text-xs font-bold text-dark-on-surface"
              >
                <Copy className="h-3 w-3" />
                {copiedCode ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={copyShareLink}
                className="comic-btn inline-flex items-center gap-1 rounded-sm border-2 border-dark-on-surface bg-gold px-2.5 py-1 font-mono text-xs font-bold text-on-gold"
              >
                <Link2 className="h-3 w-3" />
                {copiedLink ? 'Copied Link!' : 'Copy Link'}
              </button>
            </div>
          </div>
        )}

        {/* Active Arcade Cabinet */}
        <div className="relative w-full max-w-3xl mx-auto">
          {renderActiveGame()}
          {room.game?.finished && room.view === 'playing' && (
            <ResultStampOverlay
              winnerSeat={room.game.winnerSeat}
              mySeat={room.mySeat}
              onDismissAndRestart={onRematch}
            />
          )}
        </div>

        {/* Quick Comic Emotes Bar */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
          {QUICK_EMOTES.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onSendEmote(em)}
              className="comic-btn rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1 font-mono text-[11px] font-bold text-dark-on-surface hover:border-dark-tertiary"
            >
              {em}
            </button>
          ))}
        </div>
      </main>

      {/* Bottom Floating Game-Switcher Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-auto max-w-[95vw]">
        <div className="flex items-center gap-1.5 rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-lowest p-1.5 shadow-comic-sm-gold">
          {LIVE_GAMES.slice(0, 4).map((g) => {
            const active = room.gameId === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onSwitchGame(g.id)}
                className={`hidden sm:inline-flex comic-btn rounded-sm px-3 py-1.5 font-headline text-lg tracking-wider whitespace-nowrap ${
                  active
                    ? 'bg-dark-primary-container text-white border border-dark-on-surface'
                    : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-white'
                }`}
              >
                {g.title.toUpperCase()}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSwitcherOpen(true)}
            className="comic-btn inline-flex items-center gap-1.5 rounded-sm border border-dark-on-surface bg-dark-secondary-container px-3 py-1.5 font-headline text-lg tracking-wider text-white whitespace-nowrap"
          >
            <Grid className="h-4 w-4" />
            SWITCH GAME (10)
          </button>
        </div>
      </div>

      {/* Full Game Switcher Modal */}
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
