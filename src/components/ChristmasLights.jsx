const BULB_COLORS = [
  { fill: '#ff4d5a', glow: 'rgba(255, 77, 90, 0.85)' },
  { fill: '#2fd07d', glow: 'rgba(47, 208, 125, 0.85)' },
  { fill: '#ffd166', glow: 'rgba(255, 209, 102, 0.9)' },
  { fill: '#fff8e7', glow: 'rgba(255, 248, 231, 0.9)' },
];

export default function ChristmasLights() {
  const bulbs = Array.from({ length: 24 }, (_, i) => {
    const color = BULB_COLORS[i % BULB_COLORS.length];
    const x = 22 + i * 49;
    const dip = Math.sin((i % 6) * (Math.PI / 5)) * 10;
    return { id: i, x, y: 12 + dip, color, dur: `${1.8 + (i % 5) * 0.45}s`, delay: `${(i % 4) * 0.3}s` };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 w-full overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1200 38"
        preserveAspectRatio="none"
        className="h-7 w-full sm:h-9"
      >
        <path
          d="M0 10 Q150 28 300 10 T600 10 T900 10 T1200 10"
          fill="none"
          stroke="#1f2937"
          strokeWidth="2.4"
          opacity="0.75"
        />
        {bulbs.map((b) => (
          <g key={b.id} transform={`translate(${b.x}, ${b.y})`}>
            <rect x="-2.5" y="-5" width="5" height="5" rx="1" fill="#1f2937" />
            <ellipse
              cx="0"
              cy="4"
              rx="4.6"
              ry="6.6"
              fill={b.color.fill}
              className="christmas-bulb"
              style={{
                filter: `drop-shadow(0 0 6px ${b.color.glow})`,
                animationDuration: b.dur,
                animationDelay: b.delay,
              }}
            />
            <ellipse cx="-1.3" cy="2" rx="1.2" ry="2" fill="rgba(255,255,255,0.65)" />
          </g>
        ))}
      </svg>
    </div>
  );
}
