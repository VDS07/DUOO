import React from 'react';
import { RotateCcw } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

const MOVES = [
  { id: 'rock', label: 'ROCK', emoji: '✊', bg: 'bg-dark-primary-container', shadow: 'shadow-comic-sm-cyan' },
  { id: 'paper', label: 'PAPER', emoji: '✋', bg: 'bg-dark-secondary-container', shadow: 'shadow-comic-sm-gold' },
  { id: 'scissors', label: 'SCISSORS', emoji: '✌️', bg: 'bg-dark-tertiary-container', shadow: 'shadow-comic-sm-crimson' },
];

const EMOJI_MAP = { rock: '✊', paper: '✋', scissors: '✌️' };

export default function RockPaperScissorsGame({ game, mySeat, players, onAction, onRematch }) {
  const oppSeat = 1 - mySeat;
  const myLocked = game.locked?.[mySeat];
  const oppLocked = game.locked?.[oppSeat];
  const last = game.lastRound;

  const p0Name = players[0]?.name || 'P1';
  const p1Name = players[1]?.name || 'P2';
  const winnerName =
    game.winnerSeat === 'draw'
      ? "It's a Draw!"
      : `${players[game.winnerSeat]?.name || `Player ${game.winnerSeat + 1}`} Wins!`;

  const turnBadge = game.finished ? (
    <span className="-rotate-2 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {winnerName}
    </span>
  ) : (
    <span className="rotate-1 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {myLocked ? 'WAITING FOR OPPONENT...' : 'PICK YOUR MOVE'}
    </span>
  );

  const displayPick = (seat) => {
    if (seat === mySeat && game.myPick) return `${EMOJI_MAP[game.myPick]} ${game.myPick.toUpperCase()}`;
    if (game.locked?.[seat]) return 'LOCKED IN ✓';
    if (last) return `${EMOJI_MAP[last.picks[seat]]} ${last.picks[seat].toUpperCase()}`;
    return 'THINKING...';
  };

  return (
    <ArcadeShell cab="CAB-07" title="ROCK PAPER SCISSORS" turnBadge={turnBadge} badge="BEST OF 5">
      <div className="w-full max-w-lg mx-auto flex flex-col gap-5">
        {/* VS Cards */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low p-4 text-center">
            <span className="block font-mono text-[11px] font-bold text-dark-primary mb-1">
              {p0Name.toUpperCase()} (1P) · {game.scores[0]}/{game.targetWins}
            </span>
            <span className="font-headline text-2xl sm:text-3xl tracking-wider text-dark-on-surface">
              {displayPick(0)}
            </span>
          </div>
          <span className="font-headline text-3xl text-gold spider-glitch-sm">VS</span>
          <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low p-4 text-center">
            <span className="block font-mono text-[11px] font-bold text-dark-tertiary mb-1">
              {p1Name.toUpperCase()} (2P) · {game.scores[1]}/{game.targetWins}
            </span>
            <span className="font-headline text-2xl sm:text-3xl tracking-wider text-dark-on-surface">
              {displayPick(1)}
            </span>
          </div>
        </div>

        {/* Last round result banner */}
        {last && !myLocked && (
          <div className="text-center rounded-sm border-2 border-dark-outline-variant bg-dark-surface-container py-2 px-3 font-mono text-xs font-bold text-gold animate-pop-in">
            ROUND {last.round}:{' '}
            {last.winnerSeat === 'draw'
              ? 'TIE! Go again!'
              : `${players[last.winnerSeat]?.name || `P${last.winnerSeat + 1}`} took the round!`}{' '}
            ({last.picks[0].toUpperCase()} vs {last.picks[1].toUpperCase()})
          </div>
        )}

        {/* Action Move Buttons */}
        <div className="grid grid-cols-3 gap-3">
          {MOVES.map((m) => {
            const selected = game.myPick === m.id;
            const disabled = game.finished || myLocked;
            return (
              <button
                key={m.id}
                type="button"
                disabled={disabled}
                onClick={() => onAction({ type: 'pick', choice: m.id })}
                className={`comic-btn rounded-sm border-[3px] border-dark-on-surface ${m.bg} ${m.shadow} py-5 px-2 flex flex-col items-center justify-center gap-1.5 text-white ${
                  selected ? 'ring-4 ring-gold scale-[1.03]' : ''
                } ${disabled && !selected ? 'opacity-60 cursor-default' : ''}`}
              >
                <span className="text-3xl">{m.emoji}</span>
                <span className="font-headline text-xl tracking-wider">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="font-mono text-xs text-dark-on-surface-variant">
            {oppLocked && !myLocked ? 'Opponent is locked in! Your turn!' : `First to ${game.targetWins} wins`}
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
