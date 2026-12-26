import React, { useMemo, useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

const PIECE_UNICODE = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function formatClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function ChessGame({ game, mySeat, players, onAction, onRematch }) {
  const [selected, setSelected] = useState(null);
  const [promotion, setPromotion] = useState(null); // { from, to }
  const [now, setNow] = useState(Date.now());

  const chess = useMemo(() => new Chess(game.fen), [game.fen]);
  const myColor = mySeat === 0 ? 'w' : 'b';
  const isMyTurn = !game.finished && game.turn === mySeat;

  // Tick local visual clock smoothly
  useEffect(() => {
    if (game.finished) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [game.finished]);

  const displayedClocks = useMemo(() => {
    const c = [...(game.clocks || [300000, 300000])];
    if (!game.finished && game.lastTickAt) {
      const elapsed = Math.max(0, now - game.lastTickAt);
      c[game.turn] = Math.max(0, c[game.turn] - elapsed);
    }
    return c;
  }, [game.clocks, game.lastTickAt, game.turn, game.finished, now]);

  const legalTargets = useMemo(() => {
    if (!selected || !isMyTurn) return new Set();
    try {
      const moves = chess.moves({ square: selected, verbose: true });
      return new Set(moves.map((m) => m.to));
    } catch {
      return new Set();
    }
  }, [selected, chess, isMyTurn]);

  const boardFlipped = mySeat === 1;
  const displayRanks = boardFlipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = boardFlipped ? [...FILES].reverse() : FILES;

  const handleSquareClick = (sq) => {
    if (!isMyTurn || game.finished) return;
    const piece = chess.get(sq);

    if (selected) {
      if (selected === sq) {
        setSelected(null);
        return;
      }
      if (legalTargets.has(sq)) {
        const moving = chess.get(selected);
        const isPromo =
          moving?.type === 'p' &&
          ((moving.color === 'w' && sq[1] === '8') ||
            (moving.color === 'b' && sq[1] === '1'));
        if (isPromo) {
          setPromotion({ from: selected, to: sq });
          return;
        }
        onAction({ type: 'move', from: selected, to: sq });
        setSelected(null);
        return;
      }
    }

    if (piece && piece.color === myColor) {
      setSelected(sq);
    } else {
      setSelected(null);
    }
  };

  const turnBadge = (
    <span
      className={`rotate-1 rounded-sm border-2 border-dark-on-surface px-3 py-1 font-mono text-xs font-bold ${
        game.finished
          ? 'bg-gold text-on-gold'
          : game.turn === 0
          ? 'bg-dark-primary-container text-white'
          : 'bg-dark-secondary-container text-white'
      }`}
    >
      {game.statusText || (game.turn === 0 ? "White's Move" : "Black's Move")}
    </span>
  );

  return (
    <ArcadeShell cab="CHESS" title="CHESS 1V1" turnBadge={turnBadge} badge="BLITZ 5 MIN">
      <div className="w-full max-w-[440px] mx-auto flex flex-col gap-3">
        {/* Clocks Row */}
        <div className="grid grid-cols-2 gap-2.5">
          <div
            className={`rounded-sm border-2 px-3 py-1.5 flex items-center justify-between font-mono text-xs font-bold ${
              game.turn === 0 && !game.finished
                ? 'border-gold bg-dark-primary-container text-white'
                : 'border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant'
            }`}
          >
            <span className="truncate">{players[0]?.name || 'P1'} (White)</span>
            <span className="tabular-nums text-sm">{formatClock(displayedClocks[0])}</span>
          </div>
          <div
            className={`rounded-sm border-2 px-3 py-1.5 flex items-center justify-between font-mono text-xs font-bold ${
              game.turn === 1 && !game.finished
                ? 'border-gold bg-dark-secondary-container text-white'
                : 'border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant'
            }`}
          >
            <span className="truncate">{players[1]?.name || 'P2'} (Black)</span>
            <span className="tabular-nums text-sm">{formatClock(displayedClocks[1])}</span>
          </div>
        </div>

        {/* Board */}
        <div className="relative rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-lowest p-1.5 shadow-comic-sm-cyan">
          <div className="grid grid-cols-8 aspect-square w-full border border-dark-outline-variant">
            {displayRanks.map((rank, rIdx) =>
              displayFiles.map((file, fIdx) => {
                const sq = `${file}${rank}`;
                const piece = chess.get(sq);
                const isLight = (rIdx + fIdx) % 2 === 0;
                const isSel = selected === sq;
                const isLegal = legalTargets.has(sq);
                const isLast = game.lastMove?.from === sq || game.lastMove?.to === sq;
                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => handleSquareClick(sq)}
                    className={`relative aspect-square flex items-center justify-center text-2xl sm:text-4xl leading-none select-none transition-colors ${
                      isSel
                        ? 'bg-gold/55'
                        : isLast
                        ? 'bg-dark-tertiary/30'
                        : isLight
                        ? 'bg-[#2E2854]'
                        : 'bg-[#121024]'
                    } ${isMyTurn ? 'cursor-pointer hover:brightness-110' : 'cursor-default'}`}
                    aria-label={sq}
                  >
                    {isLegal && !piece && (
                      <span className="h-3 w-3 rounded-full bg-dark-tertiary/80 shadow-[0_0_6px_#00F0FF]" />
                    )}
                    {isLegal && piece && (
                      <span className="absolute inset-0.5 rounded-sm border-2 border-dark-tertiary pointer-events-none" />
                    )}
                    {piece && (
                      <span
                        className={
                          piece.color === 'w'
                            ? 'text-[#FFFDF7] drop-shadow-[0_2px_0_#0D0B18]'
                            : 'text-[#00F0FF] drop-shadow-[0_2px_0_#0D0B18]'
                        }
                      >
                        {PIECE_UNICODE[`${piece.color}${piece.type}`]}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Promotion Modal */}
          {promotion && (
            <div className="absolute inset-0 bg-dark-surface-container-lowest/90 flex items-center justify-center p-4 z-10">
              <div className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-4 shadow-comic-cyan text-center">
                <p className="font-headline text-2xl text-gold mb-3">PROMOTE PAWN</p>
                <div className="flex gap-2 justify-center">
                  {['q', 'r', 'b', 'n'].map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => {
                        onAction({ type: 'move', from: promotion.from, to: promotion.to, promotion: pt });
                        setPromotion(null);
                        setSelected(null);
                      }}
                      className="comic-btn h-12 w-12 rounded-sm border-2 border-dark-on-surface bg-dark-secondary-container text-3xl text-white flex items-center justify-center"
                    >
                      {PIECE_UNICODE[`${myColor}${pt}`]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="font-mono text-xs text-dark-on-surface-variant">
            You play as <strong className={mySeat === 0 ? 'text-white' : 'text-dark-tertiary'}>{mySeat === 0 ? 'White' : 'Black'}</strong>
          </span>
          <button
            type="button"
            onClick={onRematch}
            className="comic-btn inline-flex items-center gap-1.5 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-3 py-1.5 font-mono text-xs font-bold text-dark-on-surface hover:bg-dark-surface-container-high"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Game
          </button>
        </div>
      </div>
    </ArcadeShell>
  );
}
