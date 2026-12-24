import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Skull, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError, playVineBoom } from '../utils/soundFX';

const FLIGHT_QUIPS = [
  "Bingle told me you didn't tip 👀",
  'Nice cart... would be a shame if it vanished 🎅',
  'I see you rage-clicking down there 💀',
  'Out for delivery? Never heard of her 🛷',
  'Bingle ate your cookies btw 😂',
  'Delivering to everyone EXCEPT you 🎁',
  'Ho ho ho... ₹0 tip = no gift',
  'Catch me if you want your refund 💨',
];

const STORM_POPOFFS = [
  'hehe losing it huh 😂',
  'leave it bro u will not be able to do it, leave it hehe 💀',
  'wrong gift loser 🎁',
  'hehehe still looking?? give up bro 😭',
  'Bingle is laughing at your mouse speed 👀',
  'nope! try again or just quit hehe 😂',
];

const FLIGHT_PATTERNS = [
  {
    id: 'swoop_front',
    fromLeft: true,
    bringToFront: true,
    x: ['-38vw', '14vw', '46vw', '108vw'],
    y: ['10vh', '40vh', '22vh', '6vh'],
    scale: [0.35, 1.48, 1.15, 0.38],
    rotateY: [-25, -8, 10, 22],
    rotateZ: [12, -6, -10, -14],
  },
  {
    id: 'dive_right',
    fromLeft: false,
    bringToFront: true,
    x: ['108vw', '55vw', '18vw', '-42vw'],
    y: ['8vh', '36vh', '48vh', '16vh'],
    scale: [0.4, 1.42, 0.95, 0.36],
    rotateY: [22, 6, -10, -24],
    rotateZ: [-10, 8, 5, -8],
  },
  {
    id: 'stare_front',
    fromLeft: true,
    bringToFront: true,
    isStare: true,
    x: ['-36vw', '28vw', '32vw', '108vw'],
    y: ['28vh', '30vh', '28vh', '10vh'],
    scale: [0.38, 1.52, 1.55, 0.32],
    rotateY: [-20, 0, 4, 24],
    rotateZ: [8, -2, 2, -14],
  },
  {
    id: 'wave_climb',
    fromLeft: false,
    bringToFront: false,
    x: ['106vw', '62vw', '28vw', '-40vw'],
    y: ['56vh', '18vh', '34vh', '12vh'],
    scale: [0.55, 1.12, 0.65, 0.34],
    rotateY: [18, -5, 12, -18],
    rotateZ: [10, -8, 6, -10],
  },
];

function SantaSleigh3DSVG({ stolenLabel }) {
  return (
    <svg
      viewBox="0 0 460 132"
      className="h-16 w-[215px] sm:h-28 sm:w-[410px]"
      style={{
        filter: 'drop-shadow(0 20px 22px rgba(45, 8, 14, 0.45))',
      }}
      role="img"
      aria-label="3D Santa riding a sleigh pulled by galloping reindeer"
    >
      <defs>
        <linearGradient id="sleighRed3d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="48%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#6b0f1a" />
        </linearGradient>
        <linearGradient id="sleighGold3d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="deerBody3d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c08457" />
          <stop offset="55%" stopColor="#8b5a2b" />
          <stop offset="100%" stopColor="#4a2e16" />
        </linearGradient>
        <radialGradient id="rudolphGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff1f2" />
          <stop offset="35%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="rgba(239,68,68,0)" />
        </radialGradient>
        <linearGradient id="trailGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="50%" stopColor="rgba(254,240,138,0.65)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.95)" />
        </linearGradient>
        <linearGradient id="santaSuit3d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(30,8,12,0.34)" />
          <stop offset="100%" stopColor="rgba(30,8,12,0)" />
        </radialGradient>
      </defs>

      <ellipse cx="240" cy="116" rx="185" ry="9" fill="url(#groundShadow)" />
      <path d="M4 90 Q52 80 96 92" stroke="url(#trailGrad)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M16 98 Q62 92 104 98" stroke="url(#trailGrad)" strokeWidth="2.5" fill="none" strokeDasharray="6 6" />
      <circle cx="22" cy="83" r="3" fill="#fef08a" opacity="0.9" />
      <circle cx="44" cy="96" r="2.2" fill="#ffffff" opacity="0.9" />
      <circle cx="64" cy="80" r="2.8" fill="#fde68a" opacity="0.85" />

      <path d="M84 92 L170 92 Q192 92 198 76 Q200 68 190 66" fill="none" stroke="#92400e" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="106" cy="54" rx="20" ry="17" fill="#78350f" />
      <ellipse cx="102" cy="49" rx="11" ry="8" fill="#92400e" opacity="0.65" />
      <polygon points="94,48 112,44 114,62 96,65" fill="#176B45" stroke="#f5c542" strokeWidth="1.2" />
      <polygon points="112,44 121,49 122,65 114,62" fill="#0f4d30" />
      <polygon points="114,50 128,48 130,62 115,64" fill="#eab308" />

      {stolenLabel && (
        <g transform="translate(88, 12)">
          <rect x="0" y="0" width="74" height="19" rx="9.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.4" />
          <text x="37" y="12.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#92400e">
            {stolenLabel}
          </text>
        </g>
      )}

      <path
        d="M78 52 Q76 82 108 84 L168 84 Q188 84 194 56 L180 50 Q174 64 150 64 L110 64 Q90 64 84 52 Z"
        fill="url(#sleighRed3d)"
        stroke="url(#sleighGold3d)"
        strokeWidth="2.8"
      />
      <path d="M88 68 Q128 74 176 66" stroke="rgba(255,255,255,0.38)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M76 96 L168 96 Q192 96 198 78 Q201 68 189 67" fill="none" stroke="url(#sleighGold3d)" strokeWidth="5.2" strokeLinecap="round" />
      <path d="M96 80 L96 96 M160 80 L160 96" stroke="#d49b1a" strokeWidth="4" />

      <g transform="translate(148, 30)">
        <circle cx="0" cy="18" r="13" fill="url(#santaSuit3d)" />
        <ellipse cx="-3" cy="13" rx="6" ry="4" fill="rgba(255,255,255,0.22)" />
        <circle cx="0" cy="3" r="8.5" fill="#fde6d2" />
        <path d="M-8 5 Q0 19 8 5 Z" fill="#ffffff" />
        <path d="M-9 -1 Q0 -16 12 -2 Z" fill="url(#santaSuit3d)" />
        <rect x="-9" y="-2.5" width="18" height="4" rx="2" fill="#ffffff" />
        <circle cx="13" cy="-2" r="3" fill="#ffffff" />
        <circle cx="3.5" cy="1.5" r="1.2" fill="#1f2937" />
        <path d="M6 15 L18 22" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="19" cy="22" r="2.6" fill="#1f2937" />
      </g>

      <path d="M167 52 Q218 68 264 54 M264 54 Q306 60 340 48 M340 48 Q376 56 408 46" fill="none" stroke="url(#sleighGold3d)" strokeWidth="2.1" />

      {[
        { x: 256, y: 50, isRudolph: false, scale: 0.92, delay: '0s' },
        { x: 326, y: 45, isRudolph: false, scale: 0.96, delay: '0.16s' },
        { x: 398, y: 40, isRudolph: true, scale: 1.04, delay: '0.08s' },
      ].map((r, idx) => (
        <g key={idx} transform={`translate(${r.x}, ${r.y}) scale(${r.scale}) rotate(${idx === 2 ? -7 : -4})`}>
          <g className="reindeer-leg-back" style={{ animationDelay: r.delay }}>
            <path d="M-10 10 L-19 24" stroke="#4a2e16" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M-4 10 L-10 25" stroke="#5c3a21" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g className="reindeer-leg-front" style={{ animationDelay: r.delay }}>
            <path d="M6 9 L14 23" stroke="#5c3a21" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M11 8 L21 18" stroke="#6f451f" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <ellipse cx="0" cy="4" rx="17" ry="8.8" fill="url(#deerBody3d)" />
          <ellipse cx="-2" cy="0.5" rx="10" ry="3.2" fill="rgba(255,230,200,0.28)" />
          <path d="M11 -13 L15 -27 M15 -22 L22 -25 M9 -13 L6 -24 M7 -19 L1 -21" stroke="#4a2e16" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M8 -2 L15 -14 L25 -11 L23 -4 L12 3 Z" fill="url(#deerBody3d)" />
          <path d="M10 1 L14 -5" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
          {r.isRudolph && <circle cx="26" cy="-9" r="9" fill="url(#rudolphGlow)" />}
          <circle cx="25.5" cy="-9" r={r.isRudolph ? 3.2 : 1.9} fill={r.isRudolph ? '#ef4444' : '#2c1810'} />
          <circle cx="-17" cy="2" r="2.6" fill="#f5deb3" />
        </g>
      ))}
    </svg>
  );
}

export default function RandomSanta() {
  const {
    state,
    dispatch,
    armBingleKillSwitch,
    discoverSecret,
    sendBingleMessage,
    recordRageClick,
    showToast,
  } = useGame();

  const [flight, setFlight] = useState(null);
  const [droppedPresent, setDroppedPresent] = useState(null);
  const [stormGifts, setStormGifts] = useState([]); // Decoy gifts + 1 real Final Clue gift behind them!
  const [finalClueModal, setFinalClueModal] = useState(false);

  const isHoldingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const shakeEnergyRef = useRef(0);
  const stormTriggeredRef = useRef(false);

  const isStore = state.activeTab === 'STORE';

  const revealFinalClue = useCallback(() => {
    playDing();
    armBingleKillSwitch();
    discoverSecret('santa_final_clue', "Santa's Final Bingle Assassination Clue");
    setStormGifts([]);
    setDroppedPresent(null);
    setFlight(null);
    setFinalClueModal(true);
    showToast('🗝️ FINAL CLUE FOUND! Santa has left the sky. Make an order & tap Bingle 3x on the map!', 'info');
  }, [armBingleKillSwitch, discoverSecret, showToast]);

  // Santa stops coming completely once the Final Clue has been found!
  useEffect(() => {
    if (state.finalClueFound) {
      setFlight(null);
      setDroppedPresent(null);
      return;
    }

    let hideTimer;
    let dropTimer;
    let patternCursor = Math.floor(Math.random() * FLIGHT_PATTERNS.length);

    const launch = () => {
      if (state.finalClueFound) return;
      const pattern = FLIGHT_PATTERNS[patternCursor % FLIGHT_PATTERNS.length];
      patternCursor += 1;
      const stolen = state.bingleInventory[0];
      const shouldDrop = isStore && state.hasRetriedAfterAuction;
      const quip = FLIGHT_QUIPS[Math.floor(Math.random() * FLIGHT_QUIPS.length)];

      setFlight({
        id: Date.now(),
        pattern,
        quip,
        stolenLabel: stolen ? `Got: ${stolen.emoji}` : null,
      });

      if (shouldDrop) {
        dropTimer = setTimeout(() => {
          setDroppedPresent({
            id: Date.now(),
            side: pattern.fromLeft ? 'left-4 sm:left-8' : 'right-4 sm:right-8',
          });
        }, 3400);
      }

      hideTimer = setTimeout(() => setFlight(null), 9200);
    };

    const initial = setTimeout(launch, 1200);
    const interval = setInterval(launch, 13000);

    return () => {
      clearTimeout(initial);
      clearTimeout(hideTimer);
      clearTimeout(dropTimer);
      clearInterval(interval);
    };
  }, [state.bingleInventory, state.hasRetriedAfterAuction, state.finalClueFound, isStore]);

  // Hold & Shake Screen Listener (only after Retry & before Final Clue is found)
  useEffect(() => {
    if (!isStore || !state.hasRetriedAfterAuction || state.finalClueFound) return;

    const triggerGiftStorm = () => {
      if (stormTriggeredRef.current) return;
      stormTriggeredRef.current = true;
      playError();
      showToast('Best luck finding the final clue! 🎁💀', 'danger');
      sendBingleMessage('hehe losing it huh 😂 best luck finding the final clue under all those gifts', 350);

      // Put the REAL Final Clue behind 8 stacked decoy gifts!
      const baseLeft = 50;
      const baseBottom = 38;
      const realGift = {
        id: 'real_final_clue',
        isReal: true,
        left: `${baseLeft}%`,
        bottom: `${baseBottom}%`,
        zIndex: 31,
        label: '🗝️ FINAL CLUE',
      };
      const decoys = Array.from({ length: 8 }, (_, idx) => ({
        id: `decoy_${idx}_${Date.now()}`,
        isReal: false,
        left: `${baseLeft + (Math.random() - 0.5) * 14}%`,
        bottom: `${baseBottom + (Math.random() - 0.5) * 14}%`,
        zIndex: 32 + idx,
        label: idx % 2 === 0 ? 'Gift Clue?' : 'Tap to Open!',
      }));
      setStormGifts([realGift, ...decoys]);
    };

    const onDown = (e) => {
      if (e.target.closest('button, input, a')) return;
      isHoldingRef.current = true;
      shakeEnergyRef.current = 0;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMove = (e) => {
      if (!isHoldingRef.current) return;
      const dx = Math.abs(e.clientX - lastPointerRef.current.x);
      const dy = Math.abs(e.clientY - lastPointerRef.current.y);
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      shakeEnergyRef.current += dx + dy;

      if (shakeEnergyRef.current > 420) {
        isHoldingRef.current = false;
        triggerGiftStorm();
      }
    };

    const onUp = () => {
      isHoldingRef.current = false;
    };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isStore, state.hasRetriedAfterAuction, state.finalClueFound, sendBingleMessage, showToast]);

  const handleOpenPresent = () => {
    if (!droppedPresent) return;
    setDroppedPresent(null);
    const dropNum = state.santaDropCount + 1;
    dispatch({ type: 'INC_SANTA_DROP' });

    if (dropNum === 1) {
      playError();
      showToast('u here for clue huh?? hehehe Bingle ate it!! clue comes after this 💀', 'danger');
      sendBingleMessage('u here for clue huh?? hehehe I ate it!! clue comes after this maybe 💀', 350);
    } else if (dropNum === 2) {
      playError();
      showToast('heheheheh lol 😂 not this one either!', 'warning');
      sendBingleMessage('heheheheh lol 😂 still empty!', 350);
    } else if (dropNum === 3) {
      playDing();
      showToast(
        '💡 TIP: HOLD & SHAKE the screen (hold click & move cursor fast) to drop a gift storm—or wait for the next-to-next drop! 👀',
        'info'
      );
      sendBingleMessage('hold the screen and shake your cursor if you’re impatient... or keep waiting loser 😈', 400);
    } else if (dropNum === 4) {
      playError();
      showToast('almost there... wait for the NEXT drop 😈', 'warning');
    } else {
      revealFinalClue();
    }
  };

  const handleStormGiftClick = (gift) => {
    recordRageClick(1);
    if (gift.isReal) {
      revealFinalClue();
      return;
    }

    playError();
    setStormGifts((prev) => prev.filter((g) => g.id !== gift.id));
    const popoff = STORM_POPOFFS[Math.floor(Math.random() * STORM_POPOFFS.length)];
    showToast(popoff, 'danger');
  };

  const handleSantaClick = (e) => {
    e.stopPropagation();
    recordRageClick(1);
    const nextCount = state.santaClickCount + 1;
    dispatch({ type: 'INC_SANTA_CLICK' });

    if (nextCount === 1) {
      playError();
      showToast('🎅⚠️ DO NOTTTTTT DO IT OR ELSE......', 'danger');
      sendBingleMessage('bro why did u touch Santa?? DO NOTTTTTT DO IT AGAIN OR ELSE...... 💀', 300);
    } else {
      playVineBoom();
      showToast('🎅💥 TOLD YOU SO!! SCREEN CORRUPTED — REFRESH TO FIX!', 'danger');
      sendBingleMessage('HAHAHA TOLD U NOT TO CLICK SANTA AGAIN!! REFRESH THE SITE NOW 💀🙃', 300);
    }
  };

  const scaleFactor = isStore ? (state.isMobile ? 0.78 : 1) : 0.45;
  const layerZ = isStore && flight?.pattern?.bringToFront ? 'z-30' : 'z-0';

  return (
    <>
      <div
        className={`santa-sleigh-layer santa-3d-wrap pointer-events-none fixed inset-0 overflow-hidden select-none ${layerZ}`}
      >
        <AnimatePresence>
          {flight && !state.finalClueFound && (
            <motion.div
              key={flight.id}
              initial={{
                x: flight.pattern.x[0],
                y: flight.pattern.y[0],
                scale: flight.pattern.scale[0] * scaleFactor,
                rotateY: flight.pattern.rotateY[0],
                rotateZ: flight.pattern.rotateZ[0],
                opacity: 0,
              }}
              animate={{
                x: flight.pattern.x,
                y: flight.pattern.y,
                scale: flight.pattern.scale.map((s) => s * scaleFactor),
                rotateY: flight.pattern.rotateY,
                rotateZ: flight.pattern.rotateZ,
                opacity: isStore ? [0, 0.98, 0.98, 0] : [0, 0.52, 0.52, 0],
              }}
              transition={{ duration: 8.8, ease: 'easeInOut' }}
              className="pointer-events-auto absolute top-0 left-0 cursor-pointer"
              onClick={handleSantaClick}
              title="Don't click Santa..."
            >
              <div className="santa-sleigh-pitch">
                <div className={flight.pattern.fromLeft ? '' : '-scale-x-100'}>
                  <SantaSleigh3DSVG stolenLabel={flight.stolenLabel} />
                </div>
                {isStore && flight.quip && (
                  <div className="mt-1 inline-block rounded-full border border-amber-300 bg-white/95 px-3 py-1 text-[10px] font-black text-neutral-900 shadow-lg">
                    {flight.quip}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Single Dropped Gift (ONLY after Retry & before Final Clue) */}
      <AnimatePresence>
        {isStore && droppedPresent && !state.finalClueFound && (
          <motion.div
            initial={{ y: -120, opacity: 0, rotate: -10 }}
            animate={{ y: 0, opacity: 1, rotate: [0, -4, 4, 0] }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className={`fixed bottom-24 z-40 ${droppedPresent.side}`}
          >
            <div className="flex items-center gap-2 rounded-2xl border-2 border-amber-400 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur-xs">
              <button
                type="button"
                onClick={handleOpenPresent}
                className="flex cursor-pointer items-center gap-2 text-left"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E23744] text-white">
                  <Gift className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-black text-neutral-900">Santa dropped a clue gift!</p>
                  <p className="text-[11px] font-semibold text-[#176B45]">Tap to open</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDroppedPresent(null)}
                aria-label="Dismiss present"
                className="cursor-pointer rounded-lg p-1 text-neutral-400 hover:bg-neutral-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen-Shake Gift Storm: Real Final Clue is layered BEHIND all decoy gifts! */}
      {isStore &&
        stormGifts.map((gift) => (
          <motion.button
            key={gift.id}
            type="button"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => handleStormGiftClick(gift)}
            style={{
              left: gift.left,
              bottom: gift.bottom,
              zIndex: gift.zIndex,
              transform: 'translate(-50%, 50%)',
            }}
            className={`fixed flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 text-xs font-black shadow-2xl transition active:scale-90 ${
              gift.isReal
                ? 'border-emerald-400 bg-zinc-950 text-amber-300'
                : 'border-amber-400 bg-white text-neutral-900 hover:bg-amber-50'
            }`}
          >
            <Gift className={`h-4 w-4 ${gift.isReal ? 'text-emerald-400' : 'text-[#E23744]'}`} />
            <span>{gift.label}</span>
          </motion.button>
        ))}

      {/* Final Clue Modal: Explicitly instructs to make an order & click Bingle 3x on Delivery Map */}
      <AnimatePresence>
        {finalClueModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-3xl border-2 border-red-500/60 bg-zinc-950 p-6 text-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-black tracking-widest text-red-400 uppercase">
                  <Skull className="h-4 w-4" />
                  Santa&apos;s Final Clue Unlocked
                </span>
                <button
                  type="button"
                  onClick={() => setFinalClueModal(false)}
                  className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-4 text-xl font-black text-amber-300">
                How to Defeat CEO Bingle ⚔️
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                Santa has retired from the sky! To defeat Bingle for good:{' '}
                <strong>make an order again</strong> from the Store, go to{' '}
                <strong>Delivery &amp; Map → Investigate Map</strong>, and{' '}
                <strong className="text-red-400">
                  CLICK BINGLE (🧝‍♂️🛵) 3 TIMES on the Delivery Map!
                </strong>
              </p>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setFinalClueModal(false)}
                  className="cursor-pointer rounded-xl bg-[#E23744] px-5 py-2.5 text-xs font-black text-white hover:bg-[#c92a36]"
                >
                  Got It — Time to Order &amp; Hunt Bingle!
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
