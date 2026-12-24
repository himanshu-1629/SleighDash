import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../../context/GameContext';
import { playGlassShatter, playVineBoom } from '../../utils/soundFX';

function TypewriterLine({ text, speedMs = 26 }) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    let idx = 0;
    const intervalId = setInterval(() => {
      idx += 1;
      setDisplayed(text.slice(0, idx));
      if (idx >= text.length) {
        clearInterval(intervalId);
      }
    }, speedMs);

    return () => clearInterval(intervalId);
  }, [text, speedMs]);

  return <span>{displayed}</span>;
}

export default function SecretTrap() {
  const { advanceStage } = useGame();

  const [showLine1, setShowLine1] = useState(false);
  const [showLine2, setShowLine2] = useState(false);
  // 'INTRO' | 'SLAM' | 'GLITCH' | 'SMASH'
  const [phase, setPhase] = useState('INTRO');
  const [showGlass, setShowGlass] = useState(false);

  useEffect(() => {
    const timers = [];

    timers.push(setTimeout(() => setShowLine1(true), 400));
    timers.push(setTimeout(() => setShowLine2(true), 1500));

    timers.push(
      setTimeout(() => {
        setPhase('SLAM');
        playVineBoom();
      }, 3100)
    );

    timers.push(
      setTimeout(() => {
        setPhase('GLITCH');
      }, 3550)
    );

    timers.push(
      setTimeout(() => {
        setPhase('SMASH');
        setShowGlass(true);
        playGlassShatter();
      }, 3750)
    );

    timers.push(
      setTimeout(() => {
        advanceStage('OUTRO');
      }, 5400)
    );

    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, [advanceStage]);

  return (
    <motion.div
      animate={
        phase === 'SMASH'
          ? {
              x: [0, -18, 16, -12, 10, -6, 4, 0],
              y: [0, 14, -14, 10, -8, 5, -3, 0],
            }
          : { x: 0, y: 0 }
      }
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#09090b] select-none"
    >
      {/* 0.0s - 3.1s: Menacing Bingle Avatar + Monospace Dialogue */}
      {phase === 'INTRO' && (
        <div className="flex max-w-xl flex-col items-center px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative mb-8 flex h-32 w-32 items-center justify-center rounded-full border-2 border-red-600/80 bg-zinc-950 drop-shadow-[0_0_35px_rgba(239,68,68,0.95)]"
          >
            <span className="text-6xl" role="img" aria-label="Menacing Bingle">
              🧝‍♂️
            </span>
            {/* Glowing red eyes overlay */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[43%] left-[41%] h-2 w-2 rounded-full bg-red-500 shadow-[0_0_12px_4px_rgba(239,68,68,1)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[43%] right-[41%] h-2 w-2 rounded-full bg-red-500 shadow-[0_0_12px_4px_rgba(239,68,68,1)]"
            />
          </motion.div>

          <div className="min-h-[72px] space-y-3 font-mono text-base text-white sm:text-xl">
            {showLine1 && (
              <p className="tracking-tight">
                <TypewriterLine text="u actually tried killing me huh?? 💀" />
              </p>
            )}
            {showLine2 && (
              <p className="tracking-tight text-red-400">
                <TypewriterLine text="happy christmas bro. no gift for u." />
              </p>
            )}
          </div>
        </div>
      )}

      {/* 3.1s: SLAM -> 3.55s: GLITCH -> 3.75s: SMASH */}
      {phase !== 'INTRO' && (
        <div className="relative flex items-center justify-center px-4 text-center">
          {phase === 'SLAM' && (
            <motion.h1
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              className="text-6xl font-black tracking-tighter text-red-600 uppercase md:text-8xl"
            >
              FUCK OFF
            </motion.h1>
          )}

          {phase === 'GLITCH' && (
            <motion.div
              animate={{
                skewX: [-12, 14, -8, 6, 0],
                x: [-8, 10, -6, 4, 0],
              }}
              transition={{ duration: 0.15 }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-1.5 text-6xl font-black tracking-tighter text-cyan-400 uppercase opacity-80 md:text-8xl"
              >
                BINGLE OFFF
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-1.5 text-6xl font-black tracking-tighter text-fuchsia-500 uppercase opacity-80 md:text-8xl"
              >
                BINGLE OFFF
              </span>
              <h1 className="relative text-6xl font-black tracking-tighter text-red-600 uppercase md:text-8xl">
                BINGLE OFFF
              </h1>
            </motion.div>
          )}

          {phase === 'SMASH' && (
            <motion.h1
              initial={{ scale: 0.9, rotate: 0 }}
              animate={{
                scale: [0.9, 2.6, 1.35],
                rotate: [0, -3, 2],
              }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="text-6xl font-black tracking-tighter text-red-600 uppercase drop-shadow-[0_0_40px_rgba(220,38,38,0.85)] md:text-8xl"
            >
              BINGLE OFFF
            </motion.h1>
          )}
        </div>
      )}

      {/* Full-Screen Shattered Glass SVG Overlay */}
      {showGlass && (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-80"
        >
          {/* Translucent glass shard polygons */}
          <polygon points="500,500 220,120 460,40" fill="rgba(224,242,254,0.12)" />
          <polygon points="500,500 780,90 930,280" fill="rgba(255,255,255,0.10)" />
          <polygon points="500,500 940,540 810,870" fill="rgba(186,230,253,0.13)" />
          <polygon points="500,500 410,950 140,830" fill="rgba(255,255,255,0.09)" />
          <polygon points="500,500 60,460 170,180" fill="rgba(224,242,254,0.11)" />

          {/* Radial impact cracks from center */}
          <g stroke="rgba(255,255,255,0.85)" strokeWidth="2.2" fill="none">
            <path d="M500,500 L450,350 L470,190 L430,0" />
            <path d="M500,500 L610,360 L720,210 L860,0" />
            <path d="M500,500 L680,440 L840,390 L1000,310" />
            <path d="M500,500 L690,560 L860,640 L1000,760" />
            <path d="M500,500 L580,680 L650,840 L720,1000" />
            <path d="M500,500 L440,690 L370,860 L290,1000" />
            <path d="M500,500 L310,610 L160,720 L0,850" />
            <path d="M500,500 L290,480 L140,420 L0,350" />
            <path d="M500,500 L340,350 L210,180 L90,0" />
          </g>

          {/* Secondary spiderweb fractures */}
          <g stroke="rgba(224,242,254,0.6)" strokeWidth="1.3" fill="none">
            <path d="M450,350 L610,360 L680,440 L690,560 L580,680 L440,690 L310,610 L290,480 L340,350 Z" />
            <path d="M470,190 L720,210 L840,390 L860,640 L650,840 L370,860 L160,720 L140,420 L210,180 Z" />
            <path d="M610,360 L740,330" />
            <path d="M310,610 L240,680" />
            <path d="M440,690 L480,790" />
            <path d="M340,350 L260,310" />
          </g>

          {/* Impact core */}
          <circle cx="500" cy="500" r="14" fill="rgba(255,255,255,0.45)" />
        </svg>
      )}
    </motion.div>
  );
}
