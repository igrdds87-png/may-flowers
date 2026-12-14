import React from 'react';

const FLOWERS = [
  { id: 1, type: 'sunflower', left: '4%', size: 16, duration: 22, delay: -3, sway: 20, swayDur: 6.5, drift: 30, spin: 210, opacity: 0.38 },
  { id: 2, type: 'rose', left: '11%', size: 14, duration: 26, delay: -14, sway: 16, swayDur: 7.2, drift: -24, spin: -180, opacity: 0.34 },
  { id: 3, type: 'petal', left: '18%', size: 12, duration: 19, delay: -8, sway: 24, swayDur: 5.8, drift: 36, spin: 260, opacity: 0.42 },
  { id: 4, type: 'lily', left: '25%', size: 15, duration: 28, delay: -20, sway: 14, swayDur: 8, drift: -18, spin: 170, opacity: 0.32 },
  { id: 5, type: 'petal', left: '33%', size: 11, duration: 21, delay: -5, sway: 22, swayDur: 6.2, drift: 28, spin: -240, opacity: 0.36 },
  { id: 6, type: 'sunflower', left: '41%', size: 15, duration: 25, delay: -17, sway: 18, swayDur: 7.4, drift: -22, spin: 200, opacity: 0.35 },
  { id: 7, type: 'rose', left: '49%', size: 13, duration: 23, delay: -11, sway: 20, swayDur: 6.8, drift: 25, spin: -210, opacity: 0.36 },
  { id: 8, type: 'lily', left: '57%', size: 16, duration: 29, delay: -24, sway: 16, swayDur: 8.2, drift: -28, spin: 190, opacity: 0.3 },
  { id: 9, type: 'petal', left: '64%', size: 12, duration: 18, delay: -2, sway: 25, swayDur: 5.5, drift: 34, spin: 270, opacity: 0.4 },
  { id: 10, type: 'sunflower', left: '72%', size: 14, duration: 24, delay: -15, sway: 18, swayDur: 7, drift: -20, spin: -195, opacity: 0.36 },
  { id: 11, type: 'rose', left: '79%', size: 15, duration: 27, delay: -9, sway: 15, swayDur: 7.6, drift: 22, spin: 220, opacity: 0.34 },
  { id: 12, type: 'petal', left: '86%', size: 11, duration: 20, delay: -19, sway: 22, swayDur: 6, drift: -30, spin: -250, opacity: 0.38 },
  { id: 13, type: 'lily', left: '92%', size: 14, duration: 26, delay: -6, sway: 17, swayDur: 7.3, drift: 18, spin: 185, opacity: 0.32 },
  { id: 14, type: 'petal', left: '46%', size: 10, duration: 22, delay: -13, sway: 20, swayDur: 6.4, drift: -26, spin: 230, opacity: 0.34 },
  { id: 15, type: 'rose', left: '68%', size: 12, duration: 25, delay: -22, sway: 16, swayDur: 7.1, drift: 20, spin: -190, opacity: 0.32 },
];

function FlowerGlyph({ type, size }) {
  if (type === 'sunflower') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g fill="#E5B94B">
          <ellipse cx="12" cy="4.2" rx="2.1" ry="4" />
          <ellipse cx="12" cy="19.8" rx="2.1" ry="4" />
          <ellipse cx="4.2" cy="12" rx="4" ry="2.1" />
          <ellipse cx="19.8" cy="12" rx="4" ry="2.1" />
          <ellipse cx="6.5" cy="6.5" rx="2.1" ry="3.8" transform="rotate(-45 6.5 6.5)" />
          <ellipse cx="17.5" cy="17.5" rx="2.1" ry="3.8" transform="rotate(-45 17.5 17.5)" />
          <ellipse cx="17.5" cy="6.5" rx="2.1" ry="3.8" transform="rotate(45 17.5 6.5)" />
          <ellipse cx="6.5" cy="17.5" rx="2.1" ry="3.8" transform="rotate(45 6.5 17.5)" />
        </g>
        <circle cx="12" cy="12" r="4.2" fill="#5E3A24" />
      </svg>
    );
  }

  if (type === 'rose') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" fill="#9E3A5A" opacity="0.85" />
        <circle cx="10.8" cy="11.2" r="5" fill="#6D1D3A" opacity="0.85" />
        <circle cx="13.2" cy="12.6" r="3.6" fill="#E8C5C5" opacity="0.8" />
        <circle cx="12" cy="12" r="2" fill="#6D1D3A" />
      </svg>
    );
  }

  if (type === 'lily') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2C14.2 6 14.2 10 12 12C9.8 10 9.8 6 12 2Z" fill="#F2D7D9" />
        <path d="M12 22C14.2 18 14.2 14 12 12C9.8 14 9.8 18 12 22Z" fill="#F2D7D9" />
        <path d="M2 12C6 14.2 10 14.2 12 12C10 9.8 6 9.8 2 12Z" fill="#E8C5C5" />
        <path d="M22 12C18 14.2 14 14.2 12 12C14 9.8 18 9.8 22 12Z" fill="#E8C5C5" />
        <circle cx="12" cy="12" r="2" fill="#C5A059" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3C16.5 6.5 18 12.5 13.5 19.5C8.5 17 6 11 12 3Z"
        fill="#E8C5C5"
      />
    </svg>
  );
}

export default function FallingFlowers() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {FLOWERS.map((f) => (
        <div
          key={f.id}
          className="falling-flower"
          style={{
            left: f.left,
            '--fall-duration': `${f.duration}s`,
            '--fall-delay': `${f.delay}s`,
            '--sway-x': `${f.sway}px`,
            '--sway-duration': `${f.swayDur}s`,
            '--drift-x': `${f.drift}px`,
            '--spin-deg': `${f.spin}deg`,
            '--flower-opacity': f.opacity,
          }}
        >
          <FlowerGlyph type={f.type} size={f.size} />
        </div>
      ))}
    </div>
  );
}
