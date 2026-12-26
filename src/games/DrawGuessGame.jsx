import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Trash2, Undo2, Eraser, Send } from 'lucide-react';
import ArcadeShell from '../components/ArcadeShell.jsx';

const PALETTE = ['#0D0B18', '#D9164B', '#00B8CC', '#4F46E5', '#22C55E', '#FFE600', '#F97316', '#9333EA'];
const SIZES = [3, 7, 13];

function renderStroke(ctx, stroke) {
  if (!stroke || !stroke.points || stroke.points.length === 0) return;
  ctx.save();
  ctx.strokeStyle = stroke.color || '#0D0B18';
  ctx.lineWidth = stroke.size || 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(stroke.points[0][0], stroke.points[0][1]);
  for (let i = 1; i < stroke.points.length; i++) {
    ctx.lineTo(stroke.points[i][0], stroke.points[i][1]);
  }
  if (stroke.points.length === 1) {
    ctx.lineTo(stroke.points[0][0] + 0.1, stroke.points[0][1] + 0.1);
  }
  ctx.stroke();
  ctx.restore();
}

export default function DrawGuessGame({ game, mySeat, players, onAction, socket }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const activeStrokeRef = useRef(null);
  const [color, setColor] = useState('#0D0B18');
  const [brushSize, setBrushSize] = useState(7);
  const [eraser, setEraser] = useState(false);
  const [guessText, setGuessText] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);

  const isDrawer = mySeat === game.drawerSeat;
  const drawerName = players[game.drawerSeat]?.name || `P${game.drawerSeat + 1}`;

  // Countdown timer
  useEffect(() => {
    if (!game.roundEndsAt) {
      setTimeLeft(0);
      return;
    }
    const tick = () => setTimeLeft(Math.max(0, Math.ceil((game.roundEndsAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [game.roundEndsAt]);

  // Redraw all strokes from authoritative state
  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const s of game.strokes || []) {
      renderStroke(ctx, s);
    }
  }, [game.strokes]);

  useEffect(() => {
    redrawAll();
  }, [redrawAll]);

  // Receive live opponent strokes
  useEffect(() => {
    if (!socket) return;
    const handler = ({ stroke }) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      renderStroke(canvas.getContext('2d'), stroke);
    };
    socket.on('draw_stroke', handler);
    return () => socket.off('draw_stroke', handler);
  }, [socket]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return [
      ((clientX - rect.left) / rect.width) * canvas.width,
      ((clientY - rect.top) / rect.height) * canvas.height,
    ];
  };

  const startDraw = (e) => {
    if (!isDrawer || game.phase !== 'drawing') return;
    e.preventDefault();
    const pt = getPoint(e);
    drawingRef.current = true;
    activeStrokeRef.current = {
      color: eraser ? '#FFFDF7' : color,
      size: eraser ? brushSize * 2.5 : brushSize,
      points: [pt],
    };
    renderStroke(canvasRef.current.getContext('2d'), activeStrokeRef.current);
  };

  const moveDraw = (e) => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    e.preventDefault();
    const pt = getPoint(e);
    activeStrokeRef.current.points.push(pt);
    renderStroke(canvasRef.current.getContext('2d'), {
      ...activeStrokeRef.current,
      points: activeStrokeRef.current.points.slice(-2),
    });
  };

  const endDraw = () => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    drawingRef.current = false;
    onAction({ type: 'stroke', stroke: activeStrokeRef.current });
    activeStrokeRef.current = null;
  };

  const handleGuess = (e) => {
    e.preventDefault();
    if (!guessText.trim() || isDrawer || game.phase !== 'drawing') return;
    onAction({ type: 'guess', text: guessText.trim() });
    setGuessText('');
  };

  const turnBadge = (
    <span className="rotate-1 rounded-sm border-2 border-dark-on-surface bg-gold px-3 py-1 font-mono text-xs font-bold text-on-gold">
      {game.phase === 'drawing' ? `${timeLeft}s LEFT · RD ${game.round}/${game.maxRounds}` : `RD ${game.round}/${game.maxRounds}`}
    </span>
  );

  return (
    <ArcadeShell cab="CAB-02" title="DRAW & GUESS" turnBadge={turnBadge} badge="LIVE CANVAS">
      <div className="w-full flex flex-col gap-3">
        {/* Word Bar */}
        <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-dark-on-surface-variant">
            {isDrawer ? 'YOUR SECRET WORD:' : `${drawerName.toUpperCase()} IS DRAWING:`}
          </span>
          <span className="font-mono text-lg font-bold tracking-[0.25em] text-dark-tertiary">
            {game.secretWord ? game.secretWord : game.phase === 'picking' ? 'PICKING...' : '—'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-3">
          {/* Canvas Container */}
          <div className="relative rounded-sm border-[3px] border-dark-on-surface bg-[#FFFDF7] overflow-hidden shadow-comic-sm-cyan">
            <canvas
              ref={canvasRef}
              width={560}
              height={340}
              onMouseDown={startDraw}
              onMouseMove={moveDraw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={moveDraw}
              onTouchEnd={endDraw}
              className={`w-full aspect-[56/34] block touch-none ${
                isDrawer && game.phase === 'drawing' ? 'cursor-crosshair' : 'cursor-default'
              }`}
            />

            {/* Drawer Word Picker Overlay */}
            {game.phase === 'picking' && (
              <div className="absolute inset-0 bg-dark-surface-container-lowest/90 flex flex-col items-center justify-center p-4 text-center">
                {isDrawer ? (
                  <>
                    <p className="font-headline text-3xl text-gold mb-3">PICK A WORD TO DRAW!</p>
                    <div className="flex flex-wrap justify-center gap-2.5">
                      {game.wordChoices.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => onAction({ type: 'pick_word', word: w })}
                          className="comic-btn rounded-sm border-2 border-dark-on-surface bg-dark-primary-container px-4 py-2.5 font-headline text-2xl tracking-wider text-white shadow-comic-sm-cyan"
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="font-headline text-3xl text-dark-tertiary animate-pulse">
                    {drawerName.toUpperCase()} IS PICKING A WORD...
                  </p>
                )}
              </div>
            )}

            {/* Round End Overlay */}
            {game.phase === 'round_end' && !game.finished && (
              <div className="absolute inset-0 bg-dark-surface-container-lowest/85 flex flex-col items-center justify-center p-4 text-center">
                <p className="font-mono text-xs text-dark-on-surface-variant mb-1">THE WORD WAS</p>
                <p className="font-headline text-5xl text-gold spider-glitch-sm">{game.secretWord}</p>
                <p className="font-mono text-xs text-dark-tertiary mt-2">Swapping turns...</p>
              </div>
            )}
          </div>

          {/* Guess Feed */}
          <div className="rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low p-2.5 flex flex-col justify-between h-[260px] md:h-auto">
            <div className="overflow-y-auto flex-1 flex flex-col gap-1.5 pr-1">
              <p className="font-mono text-[10px] font-bold text-dark-on-surface-variant uppercase border-b border-dark-outline-variant pb-1">
                Live Guesses
              </p>
              {(game.guesses || []).length === 0 && (
                <p className="font-body text-xs text-dark-on-surface-variant/60 italic mt-2">
                  Guesses appear here...
                </p>
              )}
              {(game.guesses || []).slice(-12).map((g, i) => (
                <div
                  key={i}
                  className={`rounded-sm px-2 py-1 text-xs font-medium ${
                    g.correct
                      ? 'bg-success text-on-success font-bold'
                      : 'bg-dark-surface-container text-dark-on-surface'
                  }`}
                >
                  <span className="font-bold">{g.name}:</span> {g.correct ? '🎉 GOT IT!' : g.text}
                </div>
              ))}
            </div>

            {!isDrawer && game.phase === 'drawing' && (
              <form onSubmit={handleGuess} className="mt-2 flex gap-1.5">
                <input
                  type="text"
                  value={guessText}
                  onChange={(e) => setGuessText(e.target.value)}
                  placeholder="Type guess..."
                  className="flex-1 min-w-0 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-lowest px-2 py-1.5 font-body text-xs text-dark-on-surface focus:border-dark-tertiary focus:outline-none"
                />
                <button
                  type="submit"
                  className="comic-btn rounded-sm border-2 border-dark-on-surface bg-dark-primary-container px-2.5 py-1.5 text-white"
                  aria-label="Send guess"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Drawer Toolbar */}
        {isDrawer && game.phase === 'drawing' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    setEraser(false);
                  }}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    !eraser && color === c ? 'border-white scale-115 ring-2 ring-dark-tertiary' : 'border-dark-on-surface'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setBrushSize(s)}
                  className={`h-7 w-7 rounded-sm border flex items-center justify-center ${
                    brushSize === s ? 'border-dark-tertiary bg-dark-surface-container-high' : 'border-dark-outline-variant bg-dark-surface-container'
                  }`}
                >
                  <span className="rounded-full bg-dark-on-surface" style={{ width: s + 2, height: s + 2 }} />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setEraser((v) => !v)}
                className={`h-7 px-2 rounded-sm border flex items-center gap-1 font-mono text-[11px] font-bold ${
                  eraser ? 'border-gold bg-gold text-on-gold' : 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onAction({ type: 'undo' })}
                className="h-7 px-2 rounded-sm border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface"
                aria-label="Undo"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onAction({ type: 'clear' })}
                className="h-7 px-2 rounded-sm border border-dark-outline-variant bg-dark-primary-container text-white"
                aria-label="Clear canvas"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </ArcadeShell>
  );
}
