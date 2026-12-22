import React from 'react';

const FLOWERS = [
  { id: 1, type: 'rose', left: '4%', size: 24, duration: 24, delay: -3, sway: 20, swayDur: 6, drift: 20, spin: -200, opacity: 0.6 },
  { id: 2, type: 'petal', left: '14%', size: 18, duration: 19, delay: -8, sway: 20, swayDur: 7, drift: 28, spin: 200, opacity: 0.6 },
  { id: 3, type: 'blossom', left: '24%', size: 26, duration: 28, delay: -20, sway: 20, swayDur: 8, drift: -22, spin: -200, opacity: 0.6 },
  { id: 4, type: 'sunflower', left: '38%', size: 22, duration: 25, delay: -17, sway: 20, swayDur: 6, drift: 18, spin: 200, opacity: 0.6 },
  { id: 5, type: 'petal', left: '50%', size: 16, duration: 21, delay: -5, sway: 20, swayDur: 7, drift: -26, spin: -200, opacity: 0.6 },
  { id: 6, type: 'blossom', left: '61%', size: 22, duration: 23, delay: -11, sway: 20, swayDur: 8, drift: 24, spin: 200, opacity: 0.6 },
  { id: 7, type: 'rose', left: '72%', size: 20, duration: 27, delay: -9, sway: 20, swayDur: 6, drift: -18, spin: -200, opacity: 0.6 },
  { id: 8, type: 'petal', left: '80%', size: 18, duration: 18, delay: -2, sway: 20, swayDur: 7, drift: 30, spin: 200, opacity: 0.6 },
  { id: 9, type: 'sunflower', left: '88%', size: 24, duration: 26, delay: -15, sway: 20, swayDur: 8, drift: -20, spin: -200, opacity: 0.6 },
  { id: 10, type: 'blossom', left: '94%', size: 18, duration: 22, delay: -13, sway: 20, swayDur: 6, drift: 14, spin: 200, opacity: 0.6 },
];

const PETAL = 'M12 12C7.5 9.5 7.5 3.5 10.5 2.5L12 4l1.500-1.500C16.500 3.500 16.500 9.500 12 12Z';

const COLORS = {
  rose: ['#C9788F', '#6D1D3A'],
  blossom: ['#EFC3CB', '#C5A059'],
  sunflower: ['#E5B94B', '#5E3A24'],
};

function FlowerGlyph({ type, size }) {
  if (type === 'petal') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2C19 7 20 17 12 22C4 17 5 7 12 2Z" fill="#E3A9B5" />
      </svg>
    );
  }
  const [petal, center] = COLORS[type];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} d={PETAL} fill={petal} transform={`rotate(${angle} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="2.6" fill={center} />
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
