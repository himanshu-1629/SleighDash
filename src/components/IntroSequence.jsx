import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { isIntroAudioRunning, playError, playVineBoom, startIntroMusic, stopIntroMusic } from '../utils/soundFX';

const INTRO_SLIDES = [
  {
    id: 0,
    startMs: 0,
    title: "It's Christmas Eve...",
    sub: 'Everyone is ordering gifts last minute.',
    initial: { opacity: 0, scale: 0.86, filter: 'blur(14px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, scale: 1.12, filter: 'blur(10px)' },
    transition: { duration: 0.85, ease: 'easeOut' },
  },
  {
    id: 1,
    startMs: 3600,
    title: 'Why settle for Blinkit or Zepto when the North Pole delivers?',
    sub: 'Fresh cheer. Zero patience. Questionable elves.',
    initial: { opacity: 0, x: -90, skewX: 10 },
    animate: { opacity: 1, x: 0, skewX: 0 },
    exit: { opacity: 0, x: 90, skewX: -10 },
    transition: { type: 'spring', stiffness: 220, damping: 22 },
  },
  {
    id: 2,
    startMs: 7800,
    title: '(FYP: way better than Blinkit tbh 👀)',
    sub: '10-minute delivery? Cute. Wait till you meet our driver.',
    initial: { opacity: 0, scale: 1.38, rotateX: -45 },
    animate: { opacity: 1, scale: 1, rotateX: 0 },
    exit: { opacity: 0, scale: 0.72, rotateZ: -4 },
    transition: { type: 'spring', stiffness: 300, damping: 20 },
  },
  {
    id: 3,
    startMs: 11800,
    isSantaBeat: true,
    title: 'Special delivery incoming...',
    sub: 'Santa personally cleared this order. Probably.',
    initial: { opacity: 0, y: -60, scale: 0.9 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 50, filter: 'blur(8px)' },
    transition: { duration: 0.7, ease: 'easeOut' },
  },
  {
    id: 4,
    startMs: 16500,
    isBrand: true,
    title: 'SleighDash 🎅',
    sub: "North Pole's Fastest* Christmas Store",
    initial: { opacity: 0, scale: 2.1, filter: 'blur(12px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, scale: 0.88, filter: 'blur(6px)' },
    transition: { type: 'spring', stiffness: 260, damping: 22 },
  },
  {
    id: 5,
    startMs: 20800,
    title: '*100% genuine. Zero drama.',
    sub: 'Definitely no passive-aggressive elf named Bingle.',
    initial: { opacity: 0, skewX: 16, x: 40 },
    animate: { opacity: 1, skewX: [16, -6, 0], x: 0 },
    exit: { opacity: 0, scale: 1.08, filter: 'blur(12px)' },
    transition: { duration: 0.65, ease: 'easeOut' },
  },
];

const ESC_WARNINGS = [
  'Bro really trying to skip a 25s masterpiece?? 😭',
  'Warning: keep pressing ESC and I will restart the video from 00:00.',
  'Still pressing ESC?! Respect the cinematography!!',
  'LAST WARNING!! One more click = FULL RESTART to 00:00! 💀',
];

function IntroSantaFlyby() {
  return (
    <motion.div
      initial={{ x: '-45vw', y: 18, scale: 0.55, opacity: 0 }}
      animate={{
        x: ['-45vw', '8vw', '45vw'],
        y: [18, -14, -8],
        scale: [0.55, 1.15, 0.72],
        opacity: [0, 1, 0],
      }}
      transition={{ duration: 4.4, ease: 'easeInOut' }}
      className="pointer-events-none my-4 select-none"
    >
      <svg viewBox="0 0 360 95" className="mx-auto h-20 w-[260px] sm:h-24 sm:w-[340px]">
        <defs>
          <linearGradient id="introSleighRed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>
        <path d="M12 72 Q52 64 88 72" stroke="rgba(253,224,71,0.7)" strokeWidth="3" fill="none" strokeDasharray="5 5" />
        <path d="M62 74 L138 74 Q156 74 160 58" fill="none" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
        <path d="M64 42 Q64 66 90 66 L138 66 Q152 66 156 46 L144 42 Q138 52 120 52 L88 52 Z" fill="url(#introSleighRed)" stroke="#eab308" strokeWidth="2" />
        <circle cx="118" cy="30" r="9" fill="#dc2626" />
        <circle cx="118" cy="20" r="6" fill="#fde6d2" />
        <path d="M112 22 Q118 32 124 22 Z" fill="#fff" />
        <path d="M112 17 Q118 7 127 16 Z" fill="#dc2626" />
        <path d="M150 48 Q210 58 295 40" fill="none" stroke="#eab308" strokeWidth="1.6" />
        {[210, 260, 310].map((rx, i) => (
          <g key={i} transform={`translate(${rx}, ${42 - i * 3})`}>
            <ellipse cx="0" cy="3" rx="13" ry="6.5" fill="#92400e" />
            <path d="M6 -2 L12 -10 L19 -8 L17 -2 Z" fill="#92400e" />
            <path d="M10 -10 L13 -20 M8 -10 L6 -18" stroke="#5c3a21" strokeWidth="1.6" />
            <circle cx="20" cy="-7" r={i === 2 ? 2.6 : 1.5} fill={i === 2 ? '#ef4444' : '#1f2937'} />
            <path d="M-7 8 L-12 17 M6 8 L11 17" stroke="#5c3a21" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    </motion.div>
  );
}

export default function IntroSequence({ onComplete }) {
  const [cycleId, setCycleId] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [escClicks, setEscClicks] = useState(0);
  const [escToast, setEscToast] = useState(null);
  const [introMuted, setIntroMuted] = useState(false);
  const [audioRunning, setAudioRunning] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const introMutedRef = useRef(introMuted);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  useEffect(() => {
    introMutedRef.current = introMuted;
  }, [introMuted]);

  const tryStartMusic = useCallback(() => {
    if (introMutedRef.current) return;
    if (isIntroAudioRunning()) {
      setAudioRunning(true);
      return;
    }
    const running = startIntroMusic((active) => setAudioRunning(active));
    if (running) setAudioRunning(true);
  }, []);

  useEffect(() => {
    tryStartMusic();
    const wakeEvents = ['pointerdown', 'pointerup', 'click', 'touchstart', 'keydown'];
    const wakeMusic = () => {
      if (!introMutedRef.current) tryStartMusic();
    };
    wakeEvents.forEach((evt) => window.addEventListener(evt, wakeMusic, { passive: true }));
    return () => {
      wakeEvents.forEach((evt) => window.removeEventListener(evt, wakeMusic));
      stopIntroMusic();
    };
  }, [tryStartMusic]);

  const toggleIntroAudio = useCallback(() => {
    setIntroMuted((prev) => {
      const next = !prev;
      if (next) {
        stopIntroMusic();
        setAudioRunning(false);
      } else {
        startIntroMusic((active) => setAudioRunning(active));
      }
      return next;
    });
  }, []);

  // 25-second intro timeline
  useEffect(() => {
    setSlideIdx(0);

    const timers = INTRO_SLIDES.slice(1).map((slide, idx) =>
      setTimeout(() => setSlideIdx(idx + 1), slide.startMs)
    );
    const endTimer = setTimeout(() => {
      stopIntroMusic();
      onCompleteRef.current?.();
    }, 25000);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(endTimer);
    };
  }, [cycleId]);

  const handleDummyEsc = useCallback(() => {
    tryStartMusic();
    const next = escClicks + 1;
    if (next >= 5) {
      playVineBoom();
      setEscClicks(0);
      setEscToast('TOLD YOU!! RESTARTING VIDEO FROM 00:00 💀');
      setCycleId((c) => c + 1);
      return;
    }

    playError();
    setEscClicks(next);
    setEscToast(ESC_WARNINGS[next - 1]);
  }, [escClicks, tryStartMusic]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleDummyEsc();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDummyEsc]);

  const activeSlide = INTRO_SLIDES[slideIdx];

  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center text-white select-none">
      {/* Subtle twinkling background stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-45">
        {[
          { t: '14%', l: '18%' },
          { t: '24%', l: '78%' },
          { t: '68%', l: '22%' },
          { t: '76%', l: '82%' },
          { t: '40%', l: '10%' },
          { t: '32%', l: '90%' },
        ].map((pos, i) => (
          <span
            key={i}
            className="twinkle-star absolute text-xs text-amber-200"
            style={{ top: pos.t, left: pos.l, animationDuration: `${2.2 + i * 0.4}s` }}
          >
            ✦
          </span>
        ))}
      </div>

      {/* Dummy ESC / Skip Button Trap */}
      <div className="fixed top-5 right-5 z-20 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={handleDummyEsc}
          className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-4 py-1.5 font-mono text-xs font-bold text-zinc-200 backdrop-blur-md transition hover:border-red-400 hover:bg-red-500/20"
        >
          ESC / Skip ({escClicks}/5)
        </button>

        <button
          type="button"
          onClick={toggleIntroAudio}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
            introMuted
              ? 'border-white/20 bg-white/10 text-zinc-300 hover:bg-white/15'
              : 'border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
          }`}
        >
          {introMuted ? (
            <>
              <VolumeX className="h-3.5 w-3.5" />
              <span>Audio Off (Turn On)</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5" />
              <span>Mute Audio</span>
            </>
          )}
        </button>
      </div>

      {/* Warning Toast for Dummy ESC */}
      <AnimatePresence>
        {escToast && (
          <motion.div
            key={escToast}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed top-18 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-red-500/50 bg-red-950/90 px-4 py-2 text-xs font-bold text-red-100 shadow-xl"
          >
            {escToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kinetic Intro Slides + Santa Transition */}
      <div className="relative z-10 max-w-2xl" style={{ perspective: 900 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${cycleId}-${activeSlide.id}`}
            initial={activeSlide.initial}
            animate={activeSlide.animate}
            exit={activeSlide.exit}
            transition={activeSlide.transition}
            className="space-y-4"
          >
            {activeSlide.isSantaBeat && <IntroSantaFlyby />}

            {activeSlide.isBrand ? (
              <>
                <motion.p
                  initial={{ opacity: 0, letterSpacing: '0.5em' }}
                  animate={{ opacity: 1, letterSpacing: '0.28em' }}
                  transition={{ duration: 0.7 }}
                  className="text-xs font-bold text-amber-300 uppercase"
                >
                  Introducing
                </motion.p>
                <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-[0_0_36px_rgba(226,55,68,0.85)] sm:text-7xl">
                  {activeSlide.title}
                </h1>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  className="text-base font-medium text-emerald-300 sm:text-xl"
                >
                  {activeSlide.sub}
                </motion.p>
              </>
            ) : (
              <>
                <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
                  {activeSlide.title}
                </h1>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="text-sm font-light tracking-wide text-zinc-400 sm:text-lg"
                >
                  {activeSlide.sub}
                </motion.p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Non-blocking browser autoplay unlock hint (auto-hides once sound runs) */}
      {!introMuted && !audioRunning && (
        <button
          type="button"
          onClick={tryStartMusic}
          className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 cursor-pointer animate-pulse rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md transition hover:bg-amber-500/25"
        >
          🔊 Click anywhere to unpause browser audio
        </button>
      )}
    </div>
  );
}
