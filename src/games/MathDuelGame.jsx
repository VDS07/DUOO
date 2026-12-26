import React from 'react';
import { RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

export default function MathDuelGame({ game, mySeat, players, onAction, onRematch }) {
  const isLocked = game.lockedSeats?.includes(mySeat);
  const res = game.lastResult;
  const winnerName =
    game.winnerSeat === 'draw'
      ? 'Draw!'
      : `${players[game.winnerSeat]?.name || `P${game.winnerSeat + 1}`} Wins!`;

  const turnBadge = (
    <span className="rotate-1 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {game.finished ? winnerName : `RD ${game.round} · FIRST TO ${game.targetWins}`}
    </span>
  );

  return (
    <ArcadeShell cab="CAB-10" title="QUICK MATH DUEL" turnBadge={turnBadge} badge="BEST OF 5">
      <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
        {/* Scores */}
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

        {/* Equation Panel */}
        <div className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-6 text-center shadow-comic-sm-cyan">
          <span className="block font-mono text-xs font-bold text-dark-tertiary mb-1">
            {game.finished ? 'FINAL SCORE' : isLocked ? 'WRONG! WAIT FOR NEXT...' : 'FIRST CORRECT ANSWER WINS!'}
          </span>
          <p className="font-mono text-4xl sm:text-5xl font-bold text-gold tracking-wider">
            {game.finished ? winnerName : game.question?.prompt}
          </p>
        </div>

        {/* Answer Options */}
        <div className="grid grid-cols-2 gap-3">
          {(game.question?.options || []).map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={game.finished || isLocked}
              onClick={() => onAction({ type: 'answer', value: opt })}
              className="comic-btn rounded-sm border-[3px] border-dark-on-surface bg-dark-secondary-container py-5 font-mono text-3xl font-bold text-white shadow-comic-sm-cyan disabled:opacity-45 hover:bg-dark-primary-container"
            >
              {opt}
            </button>
          ))}
        </div>

        {res && (
          <p className="text-center font-mono text-xs text-dark-on-surface-variant">
            Last: {res.prompt.replace('?', res.answer)} ·{' '}
            {res.winnerSeat === 'draw'
              ? 'Both missed!'
              : `${players[res.winnerSeat]?.name || `P${res.winnerSeat + 1}`} got it!`}
          </p>
        )}

        <div className="flex justify-end">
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
