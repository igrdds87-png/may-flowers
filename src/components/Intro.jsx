import React, { useEffect, useState } from 'react';

// Abertura: a rosa se desenha e se apaga três vezes. Um toque pula.
const PETALS = [
  'M60 52c3-2 7 0 6 4s-7 6-11 2-2-12 6-13 15 6 12 14-13 13-22 9',
  'M51 68c-9-4-14-15-9-24 3-6 9-9 15-9',
  'M45 36c6-9 22-11 31-2 8 8 8 22 1 30',
  'M77 64c-5 11-20 16-31 11-10-4-16-15-14-27',
  'M32 48c-2-10 3-20 12-24 M76 34c6 2 11 9 11 17',
  'M60 77v55 M60 108c-10 1-19-5-22-15 11-1 20 5 22 15z M60 96c9 0 18-6 20-15-11-1-19 6-20 15z',
];

export default function Intro({ ready, onDone }) {
  const [minTime, setMinTime] = useState(false);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setMinTime(true), calm ? 1500 : 6900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready && (minTime || skipped)) onDone();
  }, [ready, minTime, skipped, onDone]);

  return (
    <button type="button" aria-label="Entrar no site" onClick={() => setSkipped(true)}
      className="fixed inset-0 z-[60] w-full flex flex-col items-center justify-center gap-6 bg-[#FAF7F2] text-[#1C1C1E]">
      <svg viewBox="0 0 120 140" className="w-36 h-44" fill="none" stroke="#6D1D3A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {PETALS.map((d) => <path key={d} d={d} pathLength="1" className="intro-line" />)}
      </svg>
      <span className="font-editorial text-2xl tracking-[0.26em]">MAY FLOWERS</span>
      <span className="text-[10px] uppercase tracking-[0.22em] text-[#1C1C1E]/45">Toque para entrar</span>
    </button>
  );
}
