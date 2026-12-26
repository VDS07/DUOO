import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

export default function FourInARowGame({ game, mySeat, players, onAction, onRematch }) {
  const [hoverCol, setHoverCol] = useState(null);
  const isMyTurn = !game.finished && game.turn === mySeat;
  const turnName = players[game.turn]?.name || (game.turn === 0 ? 'Player 1' : 'Player 2');
  const winnerName =
    game.winnerSeat === 'draw'
      ? "It's a Draw!"
      : `${players[game.winnerSeat]?.name || `Player ${game.winnerSeat + 1}`} Wins!`;

  const isWinCell = (r, c) =>
    game.winCells?.some(([wr, wc]) => wr === r && wc === c);

  const turnBadge = game.finished ? (
    <span className="-rotate-2 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {winnerName}
    </span>
  ) : (
    <span
      className={`rotate-1 rounded-sm border-2 border-dark-on-surface px-3 py-1 font-mono text-xs font-bold ${
        game.turn === 0
          ? 'bg-dark-primary-container text-white'
          : 'bg-gold text-on-gold'
      }`}
    >
      {isMyTurn ? 'YOUR DROP' : `${turnName}'s Drop`}
    </span>
  );

  return (
    <ArcadeShell cab="CAB-03" title="FOUR IN A ROW" turnBadge={turnBadge} badge="7×6 DROP">
      <div className="w-full max-w-[460px] mx-auto rounded-sm border-[3px] border-dark-on-surface bg-dark-secondary-container p-3 sm:p-4 shadow-comic-sm-cyan">
        {/* Column hover preview */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-1.5 px-0.5">
          {[0, 1, 2, 3, 4, 5, 6].map((c) => (
            <div key={c} className="h-4 flex items-center justify-center">
              {isMyTurn && hoverCol === c && game.grid[0][c] === null && (
                <span
                  className={`h-3.5 w-3.5 rounded-full border-2 border-dark-on-surface ${
                    mySeat === 0 ? 'bg-dark-primary-container' : 'bg-gold'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* 7x6 Board */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {game.grid.map((row, r) =>
            row.map((cell, c) => {
              const win = isWinCell(r, c);
              const isLast = game.lastMove?.row === r && game.lastMove?.col === c;
              const colFull = game.grid[0][c] !== null;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={!isMyTurn || colFull}
                  onMouseEnter={() => setHoverCol(c)}
                  onMouseLeave={() => setHoverCol(null)}
                  onClick={() => onAction({ type: 'drop', col: c })}
                  className={`aspect-square rounded-full border-2 transition-all duration-100 flex items-center justify-center ${
                    win
                      ? 'border-white ring-2 ring-gold scale-105'
                      : hoverCol === c && isMyTurn && !colFull
                      ? 'border-dark-tertiary'
                      : 'border-dark-on-surface'
                  } ${
                    cell === 0
                      ? 'bg-dark-primary-container'
                      : cell === 1
                      ? 'bg-gold'
                      : 'bg-dark-surface-container-lowest'
                  }`}
                  aria-label={`Drop in column ${c + 1}`}
                >
                  {cell !== null && (
                    <span
                      className={`w-full h-full rounded-full ${isLast ? 'animate-drop-in' : ''} ${
                        cell === 0
                          ? 'bg-gradient-to-br from-[#FF7A9E] via-[#D9164B] to-[#93002B]'
                          : 'bg-gradient-to-br from-[#FFF176] via-[#FFE600] to-[#E6B800]'
                      }`}
                    />
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="mt-4 pt-3 border-t-2 border-white/25 flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-white/90">
            {game.finished ? winnerName : 'TAP ANY COLUMN'}
          </span>
          <button
            type="button"
            onClick={onRematch}
            className="comic-btn inline-flex items-center gap-1.5 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-lowest px-3 py-1.5 font-mono text-xs font-bold text-dark-on-surface hover:bg-dark-surface-container-high"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </ArcadeShell>
  );
}
