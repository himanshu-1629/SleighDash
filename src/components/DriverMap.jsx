import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { playHeartbeat } from '../utils/soundFX';

export default function DriverMap({ compact = false }) {
  const {
    state,
    mapLocations: routeStops,
    handleBingleKillTap,
  } = useGame();

  const handleScooterTap = () => {
    if (!state.bingleKillUnlocked) return;
    playHeartbeat();
    handleBingleKillTap();
  };

  // Convert 0..100 coordinates into SVG 600x250 viewBox
  const scooterSvgX = (state.driverPos.x / 100) * 600;
  const scooterSvgY = (state.driverPos.y / 100) * 250;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-gradient-to-b from-sky-50 via-emerald-50/40 to-neutral-100 p-3">
      <div className="mb-2 flex items-center justify-between px-1 text-xs font-semibold text-neutral-600">
        <span>📍 Bingle: {state.driverPos.label}</span>
        {state.bingleKillUnlocked && (
          <span className="text-[11px] font-bold text-[#E23744]">
            Tap Bingle/Scooter 3x ({state.bingleTapCount}/3)
          </span>
        )}
      </div>

      <svg
        viewBox="0 0 600 250"
        className={`w-full select-none ${compact ? 'h-48' : 'h-56 sm:h-64'}`}
        role="img"
        aria-label="Live SleighDash delivery route map"
      >
        {/* Connecting Road Network */}
        <path
          d="M 108 95 L 312 85 L 504 125"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 108 95 L 96 185 L 288 170 L 312 85"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 288 170 L 504 125"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Dashed Lane Lines */}
        <path
          d="M 108 95 L 312 85 L 504 125 M 108 95 L 96 185 L 288 170 L 504 125"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="2"
          strokeDasharray="8 8"
        />

        {/* Route Stops */}
        {routeStops.map((stop) => {
          const cx = (stop.x / 100) * 600;
          const cy = (stop.y / 100) * 250;
          const isHome = stop.id === 'home';
          const isCurrent = state.driverPos.stopId === stop.id;

          return (
            <g key={stop.id} transform={`translate(${cx}, ${cy})`}>
              <circle
                r="14"
                fill={isHome ? '#E23744' : isCurrent ? '#176B45' : '#FFFFFF'}
                stroke={isHome ? '#991B1B' : '#CBD5E1'}
                strokeWidth="2"
              />
              <text x="0" y="5" textAnchor="middle" fontSize="13">
                {stop.emoji}
              </text>
              <rect
                x="-62"
                y="18"
                width="124"
                height="20"
                rx="10"
                fill="rgba(255,255,255,0.92)"
                stroke={isHome ? '#E23744' : '#E2E8F0'}
                strokeWidth="1"
              />
              <text
                x="0"
                y="31"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={isHome ? '#E23744' : '#334155'}
              >
                {stop.label}
              </text>
            </g>
          );
        })}

        {/* Clickable Animated Bingle Scooter (only armed after Final Clue) */}
        <motion.g
          animate={{
            x: scooterSvgX,
            y: scooterSvgY,
          }}
          transition={{
            x: { type: 'spring', stiffness: 85, damping: 15 },
            y: { type: 'spring', stiffness: 85, damping: 15 },
          }}
          onClick={handleScooterTap}
          whileHover={state.bingleKillUnlocked ? { scale: 1.15 } : undefined}
          className={state.bingleKillUnlocked ? 'cursor-pointer' : 'cursor-default'}
        >
          <circle
            cx="0"
            cy="-4"
            r="22"
            fill={state.bingleKillUnlocked ? 'rgba(226,55,68,0.34)' : 'rgba(226,55,68,0.12)'}
          />
          <text x="0" y="6" textAnchor="middle" fontSize="30">
            🛵
          </text>
        </motion.g>
      </svg>
    </div>
  );
}
