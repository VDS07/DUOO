import React from 'react';

export default function ArcadeShell({ cab = 'CAB-01', label = 'ARCADE', badge = 'FREE PLAY · 2P', children, turnBadge = null, title = '' }) {
  return (
    <div className="w-full max-w-3xl mx-auto rounded-sm border-[3px] border-dark-on-surface bg-dark-surface-container-low shadow-comic-cyan overflow-hidden">
      {/* Top Bezel */}
      <div className="flex items-center justify-between gap-2 border-b-[3px] border-dark-on-surface bg-dark-surface-container-lowest px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full border-2 border-dark-on-surface bg-dark-primary-container" />
            <span className="h-3 w-3 rounded-full border-2 border-dark-on-surface bg-gold" />
            <span className="h-3 w-3 rounded-full border-2 border-dark-on-surface bg-dark-tertiary" />
          </div>
          <span className="font-headline text-xl tracking-wider text-dark-on-surface spider-glitch-sm">
            DUOCODE ARCADE • {cab || label}
          </span>
        </div>
        <span className="hidden sm:inline-flex items-center rounded-sm border-2 border-dark-on-surface bg-gold px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-gold">
          {badge}
        </span>
      </div>

      {/* Screen Area */}
      <div className="p-3 sm:p-5 bg-gradient-to-b from-[#1A1530] to-[#0D0B18]">
        <div className="relative rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-lowest p-4 sm:p-6 min-h-[380px] flex flex-col">
          {/* Corner screw accents */}
          <span className="hidden sm:block absolute top-2.5 left-2.5 h-2 w-2 rounded-full border border-dark-outline-variant" />
          <span className="hidden sm:block absolute top-2.5 right-2.5 h-2 w-2 rounded-full border border-dark-outline-variant" />
          <span className="hidden sm:block absolute bottom-2.5 left-2.5 h-2 w-2 rounded-full border border-dark-outline-variant" />
          <span className="hidden sm:block absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full border border-dark-outline-variant" />

          {/* Inner Screen Header */}
          {(title || turnBadge) && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5 px-1">
              {title && (
                <h2 className="font-headline text-3xl sm:text-4xl tracking-wider text-dark-on-surface spider-glitch-sm">
                  {title}
                </h2>
              )}
              {turnBadge}
            </div>
          )}

          {/* Game Content */}
          <div className="flex-1 flex flex-col justify-center">{children}</div>
        </div>
      </div>

      {/* Bottom Joystick Deck */}
      <div className="flex items-center justify-between gap-2 border-t-[3px] border-dark-on-surface bg-dark-surface-container-lowest px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dark-on-surface bg-dark-surface-container-high">
            <span className="h-3.5 w-3.5 rounded-full bg-dark-primary-container" />
          </span>
          <span className="font-mono text-[11px] font-bold text-dark-primary">1P</span>
          <span className="h-4 w-4 rounded-full border-2 border-dark-on-surface bg-dark-primary-container" />
          <span className="h-4 w-4 rounded-full border-2 border-dark-on-surface bg-gold" />
        </div>

        <div className="hidden sm:flex items-center gap-2 rounded-sm border-2 border-dark-on-surface bg-dark-surface-container-low px-3 py-1">
          <span className="h-3 w-1.5 rounded-full bg-dark-primary-container" />
          <span className="font-mono text-[11px] font-bold text-dark-on-surface-variant tracking-wider">
            COIN • 2P READY
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-full border-2 border-dark-on-surface bg-dark-tertiary" />
          <span className="h-4 w-4 rounded-full border-2 border-dark-on-surface bg-dark-secondary-container" />
          <span className="font-mono text-[11px] font-bold text-dark-tertiary">2P</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dark-on-surface bg-dark-surface-container-high">
            <span className="h-3.5 w-3.5 rounded-full bg-dark-tertiary" />
          </span>
        </div>
      </div>
    </div>
  );
}
