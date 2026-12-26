import React from 'react';
import { Zap, RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

export default function ReactionDuelGame({ game, mySeat, players, onAction, onRematch }) {
  const res = game.lastResult;
  const winnerName =
    game.winnerSeat === 'draw'
      ? 'Draw!'
      : `${players[game.winnerSeat]?.name || `P${game.winnerSeat + 1}`} Wins!`;

  const turnBadge = (
    <span className="rotate-1 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {game.finished ? winnerName : `ROUND ${game.round} · FIRST TO ${game.targetWins}`}
    </span>
  );

  const handlePadClick = () => {
    if (game.finished) return;
    if (game.phase === 'ready') {
      onAction({ type: 'start_round' });
    } else if (game.phase === 'waiting' || game.phase === 'go') {
      onAction({ type: 'tap' });
    }
  };

  let padBg = 'bg-dark-surface-container-high border-dark-tertiary';
  let padTitle = 'TAP TO START ROUND';
  let padSub = 'Wait for GREEN FLASH, then smash!';

  if (game.phase === 'waiting') {
    padBg = 'bg-dark-primary-container border-white';
    padTitle = 'WAIT FOR IT...';
    padSub = 'Tapping early gives the point to your opponent!';
  } else if (game.phase === 'go') {
    padBg = 'bg-success border-white animate-pulse';
    padTitle = 'GO! TAP NOW!';
    padSub = 'FASTEST FINGER WINS!';
  } else if (game.phase === 'round_end' && res) {
    padBg = res.type === 'false_start' ? 'bg-warning border-white' : 'bg-dark-secondary-container border-gold';
    const wName = players[res.winnerSeat]?.name || `P${res.winnerSeat + 1}`;
    if (res.type === 'false_start') {
      padTitle = 'FALSE START!';
      padSub = `${players[res.offenderSeat]?.name || `P${res.offenderSeat + 1}`} jumped early! Point to ${wName}`;
    } else {
      padTitle = `${wName.toUpperCase()} HIT FIRST!`;
      padSub = `Reaction time: ${res.reactionMs} ms`;
    }
  } else if (game.finished) {
    padBg = 'bg-gold border-dark-on-surface';
    padTitle = winnerName.toUpperCase();
    padSub = 'Hit Reset to play another Best of 5!';
  }

  return (
    <ArcadeShell cab="CAB-09" title="REACTION DUEL" turnBadge={turnBadge} badge="BEST OF 5">
      <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
        {/* Round Score */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-4 py-2 flex items-center justify-between font-mono text-sm font-bold">
            <span className="text-dark-primary truncate">{players[0]?.name || 'P1'}</span>
            <span className="text-gold">{game.scores[0]} / {game.targetWins}</span>
          </div>
          <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-4 py-2 flex items-center justify-between font-mono text-sm font-bold">
            <span className="text-dark-tertiary truncate">{players[1]?.name || 'P2'}</span>
            <span className="text-gold">{game.scores[1]} / {game.targetWins}</span>
          </div>
        </div>

        {/* Massive Reaction Pad */}
        <button
          type="button"
          onClick={handlePadClick}
          className={`w-full min-h-[220px] rounded-sm border-[4px] ${padBg} shadow-comic-cyan flex flex-col items-center justify-center gap-2 p-6 text-center transition-colors select-none cursor-pointer active:scale-[0.99]`}
        >
          <Zap
            className={`h-12 w-12 ${
              game.phase === 'go' || game.finished || res?.type === 'false_start'
                ? 'text-on-gold'
                : 'text-gold'
            }`}
          />
          <span
            className={`font-headline text-4xl sm:text-5xl tracking-wider ${
              game.phase === 'go' || game.finished || res?.type === 'false_start'
                ? 'text-on-gold'
                : 'text-white spider-glitch-sm'
            }`}
          >
            {padTitle}
          </span>
          <span
            className={`font-mono text-xs font-bold ${
              game.phase === 'go' || game.finished || res?.type === 'false_start'
                ? 'text-on-gold/80'
                : 'text-white/85'
            }`}
          >
            {padSub}
          </span>
        </button>

        <div className="flex justify-between items-center">
          <span className="font-mono text-xs text-dark-on-surface-variant">
            You are {players[mySeat]?.name || `P${mySeat + 1}`}
          </span>
          <button
            type="button"
            onClick={onRematch}
            className="comic-btn inline-flex items-center gap-1.5 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-3 py-1.5 font-mono text-xs font-bold text-dark-on-surface"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </ArcadeShell>
  );
}
