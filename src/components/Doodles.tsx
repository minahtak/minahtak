import type { ReactNode } from 'react';

type BrushTone = 'yellow' | 'peach' | 'mint' | 'lilac' | 'sky';

const BRUSH_COLORS: Record<BrushTone, { back: string; front: string }> = {
  yellow: { back: '#FDE68A', front: '#FCD34D' },
  peach: { back: '#FECDD3', front: '#FCA5A5' },
  mint: { back: '#A7F3D0', front: '#6EE7B7' },
  lilac: { back: '#DDD6FE', front: '#C4B5FD' },
  sky: { back: '#BAE6FD', front: '#7DD3FC' },
};

export function BrushHighlight({
  children,
  tone = 'yellow',
  className = '',
}: {
  children: ReactNode;
  tone?: BrushTone;
  className?: string;
}) {
  const c = BRUSH_COLORS[tone];
  return (
    <span className={`relative inline-block px-2 py-0.5 ${className}`}>
      <svg
        viewBox="0 0 220 54"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none select-none -z-0"
        aria-hidden="true"
      >
        <path
          d="M6,16 C55,6 155,8 214,14 C218,22 212,34 206,39 C155,44 65,42 8,36 C2,30 3,20 6,16 Z"
          fill={c.back}
          opacity="0.88"
        />
        <path
          d="M12,24 C75,18 145,20 209,23 C213,31 206,45 198,48 C135,51 58,48 14,44 C7,38 8,28 12,24 Z"
          fill={c.front}
          opacity="0.55"
        />
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
}

export function SquiggleUnderline({
  color = 'var(--site-accent)',
  className = '',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 18"
      fill="none"
      preserveAspectRatio="none"
      className={`w-full h-3 pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 11 C 28 3, 52 15, 82 8 C 110 2, 136 14, 177 6"
        stroke={color}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 15 C 58 10, 108 16, 154 11"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}

export function DoodleArrow({ className = 'w-12 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 42"
      fill="none"
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M4 10 C 26 8, 44 12, 46 34"
        stroke="#111111"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M37 26 L46 36 L55 26"
        stroke="#111111"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClickMeStarburst({
  label = 'CLICK!',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center relative px-2.5 py-1 text-[10px] font-bold tracking-tight text-[#111111] select-none ${className}`}
    >
      <svg
        viewBox="0 0 80 46"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <polygon
          points="40,2 49,12 64,6 60,20 77,25 62,33 68,44 50,39 40,45 31,38 14,43 19,31 3,24 19,18 13,6 30,12"
          fill="#FDE047"
          stroke="#111111"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
      <span className="relative z-10 font-mono-tabular -rotate-6">{label}</span>
    </span>
  );
}

export function MaskingTape({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-16 h-5 bg-[#FEF3C7]/85 border border-[#E5D59B]/70 shadow-xs -rotate-3 pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}
