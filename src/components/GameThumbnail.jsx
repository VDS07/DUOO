import React from 'react';

export default function GameThumbnail({ gameId }) {
  switch (gameId) {
    case 'tictactoe':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <line x1="47" y1="12" x2="47" y2="60" stroke="#383159" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="73" y1="12" x2="73" y2="60" stroke="#383159" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="25" y1="28" x2="95" y2="28" stroke="#383159" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="25" y1="44" x2="95" y2="44" stroke="#383159" strokeWidth="2.5" strokeLinecap="round" />
          {/* Winning line */}
          <line x1="30" y1="16" x2="90" y2="56" stroke="#FFE600" strokeWidth="2.5" strokeDasharray="4 3" />
          {/* X marks */}
          <g stroke="#FF7A9E" strokeWidth="3.5" strokeLinecap="round">
            <line x1="31" y1="16" x2="41" y2="24" />
            <line x1="41" y1="16" x2="31" y2="24" />
            <line x1="55" y1="32" x2="65" y2="40" />
            <line x1="65" y1="32" x2="55" y2="40" />
            <line x1="79" y1="48" x2="89" y2="56" />
            <line x1="89" y1="48" x2="79" y2="56" />
          </g>
          {/* O marks */}
          <circle cx="60" cy="20" r="5" fill="none" stroke="#00F0FF" strokeWidth="3" />
          <circle cx="36" cy="52" r="5" fill="none" stroke="#00F0FF" strokeWidth="3" />
        </svg>
      );

    case 'drawguess':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <rect x="24" y="12" width="58" height="48" rx="4" fill="#FFFDF7" stroke="#0D0B18" strokeWidth="2" />
          <path d="M35 46 L52 24 L69 46 Z" fill="none" stroke="#D9164B" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="62" cy="24" r="5" fill="#FFE600" />
          <path d="M32 52 Q50 48 72 52" fill="none" stroke="#00F0FF" strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(86, 20) rotate(28)">
            <rect x="0" y="0" width="9" height="28" rx="2" fill="#FFE600" stroke="#FFFDF7" strokeWidth="1.5" />
            <polygon points="0,28 9,28 4.5,36" fill="#FF7A9E" />
          </g>
          <rect x="82" y="10" width="16" height="12" rx="2" fill="#00F0FF" />
          <text x="90" y="19" textAnchor="middle" fill="#0D0B18" fontSize="9" fontWeight="bold" fontFamily="Space Mono">?</text>
        </svg>
      );

    case 'fourinarow':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <rect x="24" y="10" width="72" height="54" rx="5" fill="#4F46E5" stroke="#FFFDF7" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((c) =>
            [0, 1, 2, 3].map((r) => {
              const cx = 33 + c * 10.8;
              const cy = 19 + r * 11.5;
              let fill = '#0D0B18';
              if ((r === 3 && (c === 1 || c === 2 || c === 3)) || (r === 2 && c === 2)) fill = '#D9164B';
              if ((r === 3 && c === 4) || (r === 2 && c === 3) || (r === 1 && c === 2)) fill = '#FFE600';
              return <circle key={`${r}-${c}`} cx={cx} cy={cy} r="4.1" fill={fill} />;
            })
          )}
        </svg>
      );

    case 'dotsboxes':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <rect x="34" y="14" width="24" height="22" fill="#D9164B" opacity="0.85" />
          <text x="46" y="29" textAnchor="middle" fill="#FFFDF7" fontSize="12" fontWeight="bold" fontFamily="Space Mono">M</text>
          <rect x="62" y="38" width="24" height="22" fill="#00F0FF" opacity="0.85" />
          <text x="74" y="53" textAnchor="middle" fill="#0D0B18" fontSize="12" fontWeight="bold" fontFamily="Space Mono">L</text>
          <line x1="34" y1="14" x2="58" y2="14" stroke="#FF7A9E" strokeWidth="3.5" />
          <line x1="34" y1="14" x2="34" y2="36" stroke="#FF7A9E" strokeWidth="3.5" />
          <line x1="58" y1="14" x2="58" y2="36" stroke="#FF7A9E" strokeWidth="3.5" />
          <line x1="34" y1="36" x2="58" y2="36" stroke="#FF7A9E" strokeWidth="3.5" />
          <line x1="62" y1="38" x2="86" y2="38" stroke="#00F0FF" strokeWidth="3.5" />
          <line x1="62" y1="38" x2="62" y2="60" stroke="#00F0FF" strokeWidth="3.5" />
          <line x1="86" y1="38" x2="86" y2="60" stroke="#00F0FF" strokeWidth="3.5" />
          <line x1="62" y1="60" x2="86" y2="60" stroke="#00F0FF" strokeWidth="3.5" />
          {[34, 60, 86].map((x) =>
            [14, 37, 60].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#FFFDF7" />)
          )}
        </svg>
      );

    case 'chess':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <rect x="34" y="10" width="52" height="52" rx="4" fill="#1E1A33" stroke="#FFFDF7" strokeWidth="2" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={34 + c * 13}
                y={10 + r * 13}
                width="13"
                height="13"
                fill={(r + c) % 2 === 0 ? '#4F46E5' : '#161326'}
                opacity="0.85"
              />
            ))
          )}
          <text x="60" y="47" textAnchor="middle" fill="#FFE600" fontSize="34" fontWeight="bold">♞</text>
        </svg>
      );

    case 'memory':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          {[0, 1, 2].map((c) =>
            [0, 1].map((r) => {
              const matched = (c === 0 && r === 0) || (c === 2 && r === 1);
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={26 + c * 24}
                    y={12 + r * 26}
                    width="20"
                    height="22"
                    rx="3"
                    fill={matched ? '#22C55E' : '#1E1A33'}
                    stroke={matched ? '#FFFDF7' : '#383159'}
                    strokeWidth="2"
                  />
                  <text
                    x={36 + c * 24}
                    y={27 + r * 26}
                    textAnchor="middle"
                    fill={matched ? '#052E16' : '#00F0FF'}
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="Space Mono"
                  >
                    {matched ? '★' : '?'}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      );

    case 'rps':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <circle cx="34" cy="36" r="14" fill="#D9164B" stroke="#FFFDF7" strokeWidth="2" />
          <text x="34" y="41" textAnchor="middle" fontSize="14">✊</text>
          <circle cx="60" cy="36" r="14" fill="#4F46E5" stroke="#FFFDF7" strokeWidth="2" />
          <text x="60" y="41" textAnchor="middle" fontSize="14">✋</text>
          <circle cx="86" cy="36" r="14" fill="#007D87" stroke="#FFFDF7" strokeWidth="2" />
          <text x="86" y="41" textAnchor="middle" fontSize="14">✌</text>
        </svg>
      );

    case 'wordguess':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          {[
            ['S', '#22C55E'],
            ['P', '#272240'],
            ['A', '#FFE600'],
            ['R', '#272240'],
            ['K', '#22C55E'],
          ].map(([ch, color], i) => (
            <g key={i}>
              <rect
                x={14 + i * 19}
                y={22}
                width="16"
                height="28"
                rx="3"
                fill={color}
                stroke="#FFFDF7"
                strokeWidth="1.5"
              />
              <text
                x={22 + i * 19}
                y={41}
                textAnchor="middle"
                fill={color === '#272240' ? '#FFFDF7' : '#0D0B18'}
                fontSize="13"
                fontWeight="bold"
                fontFamily="Space Mono"
              >
                {ch}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'reaction':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <circle cx="60" cy="36" r="24" fill="none" stroke="#FFE600" strokeWidth="3" strokeDasharray="6 4" />
          <circle cx="60" cy="36" r="16" fill="#22C55E" />
          <path d="M63 23 L52 38 H60 L57 49 L68 34 H60 Z" fill="#0D0B18" />
        </svg>
      );

    case 'mathduel':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <rect x="18" y="18" width="84" height="36" rx="5" fill="#1E1A33" stroke="#00F0FF" strokeWidth="2.5" />
          <text x="60" y="42" textAnchor="middle" fill="#FFE600" fontSize="18" fontWeight="bold" fontFamily="Space Mono">
            7 × 8 = ?
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect width="120" height="72" fill="#080610" />
          <text x="60" y="42" textAnchor="middle" fill="#00F0FF" fontSize="18" fontFamily="Bangers">
            DUOCODE
          </text>
        </svg>
      );
  }
}
