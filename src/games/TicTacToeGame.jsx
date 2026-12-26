import React from 'react';
import { RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

export default function TicTacToeGame({ game, mySeat, players, onAction, onRematch }) {
  const isMyTurn = !game.finished && game.turn === mySeat;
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
      {isMyTurn ? 'YOUR TURN' : `${turnName}'s Turn`} ({game.turn === 0 ? 'X' : 'O'})
    </span>
  );

  return (
    <ArcadeShell cab="CAB-01" title="TIC-TAC-TOE" turnBadge={turnBadge} badge="FREE PLAY · 2P">
      <div className="w-full max-w-[360px] mx-auto rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-4 shadow-comic-sm-cyan">
        <div className="grid grid-cols-3 gap-2.5">
          {game.board.map((cell, idx) => {
            const isWinCell = game.winLine?.includes(idx);
            const canClick = isMyTurn && cell === null;
            return (
              <button
                key={idx}
                type="button"
                disabled={!canClick}
                onClick={() => onAction({ type: 'move', index: idx })}
                className={`aspect-square rounded-sm border-2 flex items-center justify-center font-headline text-6xl select-none transition-all duration-100 ${
                  isWinCell
                    ? 'border-gold bg-gold/20 scale-[1.03]'
                    : cell === 0
                    ? 'border-dark-primary-container bg-dark-surface-container-lowest'
                    : cell === 1
                    ? 'border-dark-tertiary bg-dark-surface-container-lowest'
                    : canClick
                    ? 'border-dark-on-surface/80 bg-dark-surface-container-lowest hover:border-gold hover:bg-dark-surface-container'
                    : 'border-dark-outline-variant bg-dark-surface-container-lowest opacity-90 cursor-default'
                }`}
              >
                {cell === 0 && (
                  <span className="text-dark-primary animate-pop-in drop-shadow-[2px_2px_0_#D9164B]">
                    X
                  </span>
                )}
                {cell === 1 && (
                  <span className="text-dark-tertiary animate-pop-in drop-shadow-[2px_2px_0_#007D87]">
                    O
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t-2 border-dark-outline-variant flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-dark-on-surface-variant">
            {game.finished ? winnerName : `YOU ARE ${mySeat === 0 ? 'X' : 'O'}`}
          </span>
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
