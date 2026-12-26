import React, { useState, useMemo } from 'react';
import { RotateCcw, CornerDownLeft } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const TILE_COLOR = {
  correct: 'bg-success text-on-success border-dark-on-surface',
  present: 'bg-gold text-on-gold border-dark-on-surface',
  absent: 'bg-dark-surface-container-high text-dark-on-surface-variant border-dark-outline-variant',
};

export default function WordGuessGame({ game, mySeat, players, onAction, onRematch }) {
  const [input, setInput] = useState('');
  const oppSeat = 1 - mySeat;
  const myBoard = game.boards[mySeat] || { guesses: [], done: false, solved: false };
  const oppBoard = game.boards[oppSeat] || { guesses: [], done: false, solved: false };

  const keyStates = useMemo(() => {
    const rank = { absent: 1, present: 2, correct: 3 };
    const map = {};
    for (const g of myBoard.guesses) {
      for (let i = 0; i < 5; i++) {
        const ch = g.word[i];
        const st = g.result[i];
        if (!map[ch] || rank[st] > rank[map[ch]]) map[ch] = st;
      }
    }
    return map;
  }, [myBoard.guesses]);

  const submitGuess = (e) => {
    e?.preventDefault();
    const word = input.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (word.length !== 5 || myBoard.done || game.finished) return;
    onAction({ type: 'guess', word });
    setInput('');
  };

  const turnBadge = game.finished ? (
    <span className="-rotate-2 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {game.winnerSeat === 'draw'
        ? `DRAW! WORD: ${game.secret}`
        : `${players[game.winnerSeat]?.name || `P${game.winnerSeat + 1}`} SOLVED: ${game.secret}`}
    </span>
  ) : (
    <span className="rotate-1 rounded-sm border-2 border-dark-on-surface bg-dark-tertiary-container px-3 py-1 font-mono text-xs font-bold text-white">
      RACE TO SOLVE
    </span>
  );

  return (
    <ArcadeShell cab="WORD RACE" title="WORD GUESS" turnBadge={turnBadge} badge="5-LETTER DUEL">
      <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-4">
        <div className="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-start">
          {/* My Board */}
          <div className="rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low p-3.5 shadow-comic-sm-cyan mx-auto w-full max-w-[320px]">
            <div className="flex flex-col gap-2">
              {Array.from({ length: game.maxAttempts || 6 }).map((_, r) => {
                const g = myBoard.guesses[r];
                const isCurrentRow = !g && r === myBoard.guesses.length && !game.finished && !myBoard.done;
                return (
                  <div key={r} className="grid grid-cols-5 gap-1.5">
                    {Array.from({ length: 5 }).map((__, c) => {
                      const ch = g ? g.word[c] : isCurrentRow ? input[c] || '' : '';
                      const st = g ? g.result[c] : null;
                      return (
                        <div
                          key={c}
                          className={`aspect-square rounded-sm border-2 flex items-center justify-center font-mono text-xl font-bold uppercase ${
                            st
                              ? `${TILE_COLOR[st]} animate-pop-in`
                              : ch
                              ? 'border-dark-tertiary bg-dark-surface-container text-dark-on-surface'
                              : 'border-dark-outline-variant bg-dark-surface-container-lowest'
                          }`}
                        >
                          {ch}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Guess Input */}
            <form onSubmit={submitGuess} className="mt-3 flex gap-2">
              <input
                type="text"
                maxLength={5}
                disabled={myBoard.done || game.finished}
                value={input}
                onChange={(e) => setInput(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5))}
                placeholder="5-LETTER WORD"
                className="flex-1 min-w-0 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-lowest px-3 py-2 font-mono text-sm font-bold uppercase tracking-widest text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:border-dark-tertiary focus:outline-none"
              />
              <button
                type="submit"
                disabled={input.length !== 5 || myBoard.done || game.finished}
                className="comic-btn inline-flex items-center gap-1 rounded-sm border-2 border-dark-on-surface bg-dark-primary-container px-4 py-2 font-headline text-xl text-white disabled:opacity-50"
              >
                GUESS
              </button>
            </form>
          </div>

          {/* Opponent Progress Mini-Grid */}
          <div className="rounded-sm border-2 border-dark-outline-variant bg-dark-surface-container-low p-3 min-w-[130px] mx-auto">
            <p className="font-mono text-[10px] font-bold text-dark-tertiary mb-2 text-center truncate">
              {players[oppSeat]?.name || `P${oppSeat + 1}`} ({oppBoard.attemptCount || 0}/6)
            </p>
            <div className="flex flex-col gap-1">
              {Array.from({ length: 6 }).map((_, r) => {
                const g = oppBoard.guesses[r];
                return (
                  <div key={r} className="grid grid-cols-5 gap-1">
                    {Array.from({ length: 5 }).map((__, c) => {
                      const st = g?.result?.[c];
                      return (
                        <span
                          key={c}
                          className={`h-3.5 w-3.5 rounded-[2px] border border-dark-on-surface/50 ${
                            st === 'correct'
                              ? 'bg-success'
                              : st === 'present'
                              ? 'bg-gold'
                              : st === 'absent'
                              ? 'bg-dark-surface-container-high'
                              : 'bg-dark-surface-container-lowest'
                          }`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onRematch}
              className="mt-3 w-full comic-btn inline-flex items-center justify-center gap-1 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container px-2 py-1.5 font-mono text-[11px] font-bold text-dark-on-surface"
            >
              <RotateCcw className="h-3 w-3" />
              New Word
            </button>
          </div>
        </div>

        {/* Compact Comic Keyboard */}
        <div className="w-full max-w-md flex flex-col gap-1.5">
          {KEY_ROWS.map((row, ri) => (
            <div key={ri} className="flex justify-center gap-1">
              {row.map((k) => {
                const st = keyStates[k];
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={myBoard.done || game.finished}
                    onClick={() => setInput((prev) => (prev.length < 5 ? prev + k : prev))}
                    className={`h-8 min-w-[26px] sm:min-w-[32px] px-1 rounded-sm border font-mono text-xs font-bold transition-colors ${
                      st
                        ? TILE_COLOR[st]
                        : 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-dark-tertiary'
                    }`}
                  >
                    {k}
                  </button>
                );
              })}
              {ri === 2 && (
                <>
                  <button
                    type="button"
                    onClick={() => setInput((prev) => prev.slice(0, -1))}
                    className="h-8 px-2 rounded-sm border border-dark-outline-variant bg-dark-surface-container-high font-mono text-[11px] font-bold text-dark-on-surface"
                  >
                    ⌫
                  </button>
                  <button
                    type="button"
                    onClick={submitGuess}
                    className="h-8 px-2 rounded-sm border border-dark-on-surface bg-dark-primary-container text-white flex items-center"
                    aria-label="Submit guess"
                  >
                    <CornerDownLeft className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </ArcadeShell>
  );
}
