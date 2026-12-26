import React from 'react';
import { RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

export default function DotsBoxesGame({ game, mySeat, players, onAction, onRematch }) {
  const size = game.size || 4;
  const isMyTurn = !game.finished && game.turn === mySeat;
  const p0Initial = (players[0]?.name || 'P1')[0].toUpperCase();
  const p1Initial = (players[1]?.name || 'P2')[0].toUpperCase();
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
          : 'bg-dark-tertiary text-dark-on-tertiary'
      }`}
    >
      {isMyTurn ? 'YOUR LINE' : `${turnName}'s Line`}
    </span>
  );

  // Build alternating dot/edge/box rows for crisp CSS Grid alignment
  const totalTracks = size * 2 - 1;
  const gridTemplate = Array.from({ length: totalTracks }, (_, i) =>
    i % 2 === 0 ? '14px' : '1fr'
  ).join(' ');

  return (
    <ArcadeShell cab="CAB-04" title="DOTS & BOXES" turnBadge={turnBadge} badge="CLAIM BOXES">
      <div className="w-full max-w-[380px] mx-auto rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-5 shadow-comic-sm-cyan">
        <div
          className="grid gap-1.5 mx-auto aspect-square w-full max-w-[290px]"
          style={{
            gridTemplateColumns: gridTemplate,
            gridTemplateRows: gridTemplate,
          }}
        >
          {Array.from({ length: totalTracks }).map((_, gr) =>
            Array.from({ length: totalTracks }).map((__, gc) => {
              const isDot = gr % 2 === 0 && gc % 2 === 0;
              const isH = gr % 2 === 0 && gc % 2 === 1;
              const isV = gr % 2 === 1 && gc % 2 === 0;

              if (isDot) {
                return (
                  <div key={`${gr}-${gc}`} className="flex items-center justify-center">
                    <span className="h-3.5 w-3.5 rounded-full bg-dark-on-surface shadow-[0_0_6px_rgba(255,253,247,0.4)]" />
                  </div>
                );
              }

              if (isH) {
                const r = gr / 2;
                const c = (gc - 1) / 2;
                const owner = game.hEdges[r][c];
                const clickable = isMyTurn && owner === null;
                return (
                  <button
                    key={`${gr}-${gc}`}
                    type="button"
                    disabled={!clickable}
                    onClick={() => onAction({ type: 'edge', orientation: 'h', r, c })}
                    className={`my-auto h-3 w-full rounded-full transition-all duration-100 ${
                      owner === 0
                        ? 'bg-dark-primary-container shadow-[0_0_8px_#D9164B]'
                        : owner === 1
                        ? 'bg-dark-tertiary shadow-[0_0_8px_#00F0FF]'
                        : clickable
                        ? 'bg-dark-outline-variant hover:bg-gold cursor-pointer'
                        : 'bg-dark-outline-variant/60 cursor-default'
                    }`}
                    aria-label={`Horizontal line ${r}-${c}`}
                  />
                );
              }

              if (isV) {
                const r = (gr - 1) / 2;
                const c = gc / 2;
                const owner = game.vEdges[r][c];
                const clickable = isMyTurn && owner === null;
                return (
                  <button
                    key={`${gr}-${gc}`}
                    type="button"
                    disabled={!clickable}
                    onClick={() => onAction({ type: 'edge', orientation: 'v', r, c })}
                    className={`mx-auto w-3 h-full rounded-full transition-all duration-100 ${
                      owner === 0
                        ? 'bg-dark-primary-container shadow-[0_0_8px_#D9164B]'
                        : owner === 1
                        ? 'bg-dark-tertiary shadow-[0_0_8px_#00F0FF]'
                        : clickable
                        ? 'bg-dark-outline-variant hover:bg-gold cursor-pointer'
                        : 'bg-dark-outline-variant/60 cursor-default'
                    }`}
                    aria-label={`Vertical line ${r}-${c}`}
                  />
                );
              }

              // Box center
              const r = (gr - 1) / 2;
              const c = (gc - 1) / 2;
              const owner = game.boxes[r][c];
              return (
                <div
                  key={`${gr}-${gc}`}
                  className={`rounded-sm flex items-center justify-center font-headline text-2xl transition-all duration-150 ${
                    owner === 0
                      ? 'bg-dark-primary-container text-white animate-pop-in border border-dark-on-surface'
                      : owner === 1
                      ? 'bg-dark-tertiary text-dark-on-tertiary animate-pop-in border border-dark-on-surface'
                      : 'bg-transparent'
                  }`}
                >
                  {owner === 0 ? p0Initial : owner === 1 ? p1Initial : ''}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-5 pt-3 border-t-2 border-dark-outline-variant flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 font-mono text-xs font-bold">
            <span className="text-dark-primary">{p0Initial}: {game.scores[0]}</span>
            <span className="text-dark-tertiary">{p1Initial}: {game.scores[1]}</span>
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
