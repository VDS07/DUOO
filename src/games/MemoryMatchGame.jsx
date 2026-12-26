import React from 'react';
import { Bolt, Flame, Gem, Crown, Star, Rocket, Ghost, Heart, RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

const ICON_MAP = {
  bolt: Bolt,
  flame: Flame,
  diamond: Gem,
  crown: Crown,
  star: Star,
  rocket: Rocket,
  ghost: Ghost,
  heart: Heart,
};

export default function MemoryMatchGame({ game, mySeat, players, onAction, onRematch }) {
  const isMyTurn = !game.finished && game.turn === mySeat && !game.locked;
  const turnName = players[game.turn]?.name || (game.turn === 0 ? 'Player 1' : 'Player 2');
  const winnerName =
    game.winnerSeat === 'draw'
      ? "It's a Draw!"
      : `${players[game.winnerSeat]?.name || `Player ${game.winnerSeat + 1}`} Wins!`;

  const turnBadge = game.finished ? (
    <span className="-rotate-2 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {winnerName}
    </span>
  ) : (
    <span
      className={`rotate-1 rounded-sm border-2 border-dark-on-surface px-3 py-1 font-mono text-xs font-bold ${
        game.turn === 0
          ? 'bg-dark-primary-container text-white'
          : 'bg-dark-secondary-container text-white'
      }`}
    >
      {isMyTurn ? 'YOUR FLIP' : `${turnName}'s Flip`}
    </span>
  );

  return (
    <ArcadeShell cab="CAB-06" title="MEMORY MATCH" turnBadge={turnBadge} badge="4×4 PAIRS">
      <div className="w-full max-w-[380px] mx-auto rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-4 shadow-comic-sm-cyan">
        <div className="grid grid-cols-4 gap-2.5">
          {game.cards.map((card, idx) => {
            const revealed = card.flipped || card.matchedBy !== null;
            const Icon = ICON_MAP[card.icon] || Star;
            const clickable = isMyTurn && !revealed;
            return (
              <button
                key={card.id}
                type="button"
                disabled={!clickable}
                onClick={() => onAction({ type: 'flip', index: idx })}
                className={`aspect-square rounded-sm border-2 flex items-center justify-center transition-all duration-150 ${
                  card.matchedBy === 0
                    ? 'border-dark-on-surface bg-success text-on-success scale-[0.98]'
                    : card.matchedBy === 1
                    ? 'border-dark-on-surface bg-dark-tertiary text-dark-on-tertiary scale-[0.98]'
                    : card.flipped
                    ? 'border-gold bg-gold text-on-gold animate-pop-in'
                    : clickable
                    ? 'border-dark-on-surface bg-dark-surface-container-lowest text-dark-tertiary hover:border-gold hover:bg-dark-surface-container cursor-pointer'
                    : 'border-dark-outline-variant bg-dark-surface-container-lowest text-dark-tertiary/60 cursor-default'
                }`}
              >
                {revealed ? (
                  <Icon className="h-7 w-7 stroke-[2.5]" />
                ) : (
                  <span className="font-mono text-xl font-bold">?</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t-2 border-dark-outline-variant flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 font-mono text-xs font-bold">
            <span className="text-success">P1 Pairs: {game.scores[0]}</span>
            <span className="text-dark-tertiary">P2 Pairs: {game.scores[1]}</span>
          </div>
          <button
            type="button"
            onClick={onRematch}
            className="comic-btn inline-flex items-center gap-1.5 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-3 py-1.5 font-mono text-xs font-bold text-dark-on-surface hover:bg-dark-surface-container-high"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </ArcadeShell>
  );
}
