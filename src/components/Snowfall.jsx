import { useEffect, useMemo, useState } from 'react';

export default function Snowfall() {
  const [isPaused, setIsPaused] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );

  useEffect(() => {
    const handleVisibility = () => setIsPaused(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const flakes = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const left = (i * 23 + 7) % 100;
      const tier = i % 10 === 0 ? 'large' : i % 3 === 0 ? 'medium' : 'small';
      const size = tier === 'large' ? 11 + (i % 4) : tier === 'medium' ? 6.5 + (i % 3) : 3.5 + (i % 2);
      const duration = tier === 'large' ? 11 + (i % 4) * 1.5 : tier === 'medium' ? 14 + (i % 5) * 2 : 18 + (i % 6) * 2.1;
      const delay = -((i * 1.9) % duration);
      const opacity = tier === 'large' ? 0.92 : tier === 'medium' ? 0.78 : 0.6;
      const isGlyph = tier === 'large' && i % 20 === 0;

      return {
        id: i,
        left: `${left}%`,
        size,
        duration: `${duration}s`,
        delay: `${delay}s`,
        opacity,
        isGlyph,
        tier,
      };
    });
  }, []);

  const stars = useMemo(
    () => [
      { id: 's1', top: '6%', left: '8%', dur: '3.2s', delay: '0s' },
      { id: 's2', top: '12%', left: '24%', dur: '2.7s', delay: '0.8s' },
      { id: 's3', top: '9%', left: '72%', dur: '3.8s', delay: '1.1s' },
      { id: 's4', top: '16%', left: '89%', dur: '2.9s', delay: '0.4s' },
      { id: 's5', top: '22%', left: '4%', dur: '3.5s', delay: '1.5s' },
      { id: 's6', top: '28%', left: '95%', dur: '3.1s', delay: '0.6s' },
    ],
    []
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Subtle twinkling golden stars */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="twinkle-star fixed text-amber-200 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]"
          style={{
            top: s.top,
            left: s.left,
            fontSize: '15px',
            animationDuration: s.dur,
            animationDelay: s.delay,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        >
          ✦
        </span>
      ))}

      {/* Clearly visible layered winter snowfall */}
      {flakes.map((flake) =>
        flake.isGlyph ? (
          <span
            key={flake.id}
            className="snowflake text-white drop-shadow-[0_2px_6px_rgba(120,20,30,0.28)]"
            style={{
              left: flake.left,
              fontSize: `${flake.size + 4}px`,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            ❄
          </span>
        ) : (
          <span
            key={flake.id}
            className="snowflake rounded-full bg-white"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              boxShadow:
                flake.tier === 'large'
                  ? '0 0 10px rgba(255,255,255,0.95), 0 1px 4px rgba(100,20,30,0.2)'
                  : '0 0 5px rgba(255,255,255,0.85)',
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          />
        )
      )}
    </div>
  );
}
