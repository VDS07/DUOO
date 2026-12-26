import React, { useEffect } from 'react';
import { Trophy, Skull, Handshake, RotateCcw } from 'lucide-react';

export default function ResultStampOverlay({ winnerSeat, mySeat, onDismissAndRestart }) {
  const isDraw = winnerSeat === 'draw';
  const isWinner = !isDraw && winnerSeat === mySeat;

  // Also allow pressing any key (Space / Enter / any key) to dismiss & start new game
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      onDismissAndRestart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onDismissAndRestart]);

  const stampConfig = isDraw
    ? {
        label: 'DRAW!',
        sub: 'DEAD HEAT — REMATCH!',
        bg: 'bg-dark-tertiary',
        text: 'text-dark-on-tertiary',
        border: 'border-dark-on-surface',
        ring: 'ring-dark-on-surface',
        shadow: 'shadow-[10px_10px_0_#D9164B,-6px_-6px_0_#FFE600]',
        Icon: Handshake,
      }
    : isWinner
    ? {
        label: 'WINNER',
        sub: 'VICTORY STAMPED!',
        bg: 'bg-gold',
        text: 'text-on-gold',
        border: 'border-dark-on-surface',
        ring: 'ring-success',
        shadow: 'shadow-[10px_10px_0_#00F0FF,-6px_-6px_0_#D9164B]',
        Icon: Trophy,
      }
    : {
        label: 'LOSER',
        sub: 'DEFEATED — TRY AGAIN!',
        bg: 'bg-dark-primary-container',
        text: 'text-white',
        border: 'border-dark-on-surface',
        ring: 'ring-white',
        shadow: 'shadow-[10px_10px_0_#0D0B18,-6px_-6px_0_#00F0FF]',
        Icon: Skull,
      };

  const { label, sub, bg, text, border, ring, shadow, Icon } = stampConfig;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onDismissAndRestart}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onDismissAndRestart();
        }
      }}
      aria-label={`${label} — click anywhere to start a new game`}
      className="absolute inset-0 z-30 rounded-sm bg-dark-surface-container-lowest/75 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 cursor-pointer select-none focus:outline-none"
    >
      {/* Heavy Comic Rubber Stamp */}
      <div
        className={`animate-stamp-slam stamp-ink-texture rounded-sm border-[6px] ${border} ${bg} ${text} ${shadow} ring-4 ${ring} ring-offset-4 ring-offset-dark-surface-container-lowest px-8 sm:px-12 py-5 sm:py-6 flex flex-col items-center gap-1.5`}
      >
        <div className="flex items-center gap-2.5">
          <Icon className="h-9 w-9 sm:h-11 sm:w-11 stroke-[2.8]" />
          <span className="font-headline text-6xl sm:text-7xl tracking-[0.12em] leading-none">
            {label}
          </span>
          <Icon className="h-9 w-9 sm:h-11 sm:w-11 stroke-[2.8]" />
        </div>
        <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.22em] border-t-2 border-current/40 pt-1.5 mt-0.5">
          {sub}
        </span>
      </div>

      {/* Tap to start new game prompt */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDismissAndRestart();
        }}
        className="comic-btn mt-8 inline-flex items-center gap-2 rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-lowest px-5 py-2.5 font-mono text-xs sm:text-sm font-bold text-dark-tertiary shadow-comic-sm-gold animate-pulse"
      >
        <RotateCcw className="h-4 w-4" />
        TAP ANYWHERE TO START NEW GAME
      </button>
    </div>
  );
}
