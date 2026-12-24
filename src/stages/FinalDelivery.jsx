import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { AlertOctagon, Flame, Gift, RotateCcw, Snowflake, Sparkles, Timer } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError, playVineBoom } from '../utils/soundFX';

const TOTAL_TILES = 16;

function formatDuration(startTime, endTime) {
  if (!startTime || !endTime || endTime < startTime) return '1m 12s';
  const totalSec = Math.max(1, Math.round((endTime - startTime) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins === 0 ? `${secs}s` : `${mins}m ${secs}s`;
}

export default function FinalDelivery() {
  const {
    state,
    recordRageClick,
    sendBingleMessage,
    triggerDeliveryFailure,
    updateOrderStatus,
    completeRun,
    resetRun,
    showToast,
    scheduleTimer,
  } = useGame();

  // 'COUNTDOWN' | 'FAILED_CHALLENGE' | 'SCRATCH' | 'DIWALI' | 'CHRISTMAS' | 'WRAPPED'
  const [phase, setPhase] = useState('COUNTDOWN');
  const [countdown, setCountdown] = useState(10);
  const [giftCatches, setGiftCatches] = useState(0);
  const [giftPos, setGiftPos] = useState({ x: 50, y: 50 });

  const [meltedTiles, setMeltedTiles] = useState(() => new Set());
  const [isScratching, setIsScratching] = useState(false);
  const [showMeltFallback, setShowMeltFallback] = useState(false);

  const hasRubbedRef = useRef(false);
  const hasRevealedRef = useRef(false);

  // 10s anticipation countdown -> DELIVERY FAILED
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;
    updateOrderStatus('Your delivery is arriving!');

    const intervalId = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          playVineBoom();
          triggerDeliveryFailure('DELIVERY FAILED — Customer was too impatient.');
          sendBingleMessage('Bro, small problem.', 350);
          showToast('DELIVERY FAILED: Customer was too impatient.', 'danger');
          setPhase('FAILED_CHALLENGE');
          return 0;
        }
        playDing();
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [phase, sendBingleMessage, showToast, triggerDeliveryFailure, updateOrderStatus]);

  // Fail-forward for gift catch challenge (12s)
  useEffect(() => {
    if (phase !== 'FAILED_CHALLENGE') return;
    const id = scheduleTimer(() => {
      setPhase('SCRATCH');
    }, 12000);
    return () => clearTimeout(id);
  }, [phase, scheduleTimer]);

  // Global pointer up + 10s scratch fallback
  useEffect(() => {
    if (phase !== 'SCRATCH') return;
    const up = () => setIsScratching(false);
    window.addEventListener('pointerup', up);
    window.addEventListener('mouseup', up);

    const fallbackId = scheduleTimer(() => setShowMeltFallback(true), 10000);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('mouseup', up);
      clearTimeout(fallbackId);
    };
  }, [phase, scheduleTimer]);

  const handleCatchGift = () => {
    recordRageClick(1);
    playDing();
    const next = giftCatches + 1;
    setGiftCatches(next);

    if (next >= 4) {
      updateOrderStatus('Greeting Retrieved — Scratch to Reveal');
      setPhase('SCRATCH');
      return;
    }

    setGiftPos({
      x: 15 + Math.random() * 70,
      y: 20 + Math.random() * 60,
    });
  };

  const startRevealSequence = useCallback(() => {
    if (hasRevealedRef.current) return;
    hasRevealedRef.current = true;
    setPhase('DIWALI');
    playDing();
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.55 } });

    scheduleTimer(() => {
      playError();
      setPhase('CHRISTMAS');
      completeRun();

      scheduleTimer(() => {
        setPhase('WRAPPED');
      }, 1800);
    }, 2400);
  }, [completeRun, scheduleTimer]);

  const meltTile = useCallback(
    (index) => {
      if (hasRevealedRef.current) return;
      if (!hasRubbedRef.current) {
        hasRubbedRef.current = true;
        sendBingleMessage("careful bro don't scratch my phone camera", 350);
      }

      setMeltedTiles((prev) => {
        if (prev.has(index)) return prev;
        const next = new Set(prev);
        next.add(index);
        if (next.size / TOTAL_TILES >= 0.6) {
          scheduleTimer(startRevealSequence, 180);
        }
        return next;
      });
    },
    [scheduleTimer, sendBingleMessage, startRevealSequence]
  );

  const handleTouchMove = (e) => {
    const touch = e.touches[0];
    if (!touch) return;
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    const idx = el?.getAttribute?.('data-frost-tile');
    if (idx !== null && idx !== undefined) {
      meltTile(Number(idx));
    }
  };

  const formattedDuration = useMemo(
    () => formatDuration(state.startTime, state.endTime),
    [state.startTime, state.endTime]
  );

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
      {/* 10s Countdown */}
      {phase === 'COUNTDOWN' && (
        <div className="flex flex-col items-center py-10 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#176B45]/10 text-[#176B45]">
            <Timer className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-neutral-900">Your delivery is arriving!</h2>
          <p className="mt-1 text-sm text-neutral-500">
            CEO Bingle is pulling up to your doorstep...
          </p>
          <motion.div
            key={countdown}
            initial={{ scale: 1.25, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-6 text-6xl font-black text-[#E23744]"
          >
            {countdown}s
          </motion.div>
        </div>
      )}

      {/* DELIVERY FAILED + Final Retrieval Challenge */}
      {phase === 'FAILED_CHALLENGE' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E23744]/30 bg-[#E23744]/10 p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-sm font-black text-[#E23744] uppercase">
              <AlertOctagon className="h-4 w-4" />
              <span>DELIVERY FAILED</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-neutral-700">
              Reason: <strong>Customer was too impatient.</strong>
            </p>
          </div>

          <div className="text-center">
            <h3 className="text-base font-extrabold text-neutral-900">
              Final Challenge: Catch your greeting before Bingle steals it ({giftCatches}/4)
            </h3>
            <p className="text-xs text-neutral-500">Tap the runaway gift box 4 times!</p>
          </div>

          <div className="relative h-56 w-full overflow-hidden rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50">
            <motion.button
              type="button"
              onClick={handleCatchGift}
              animate={{ left: `${giftPos.x}%`, top: `${giftPos.y}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              style={{ transform: 'translate(-50%, -50%)' }}
              className="absolute flex h-16 w-16 cursor-pointer items-center justify-center rounded-2xl bg-[#E23744] text-3xl text-white shadow-lg hover:scale-110 active:scale-90"
              aria-label="Catch gift box"
            >
              <Gift className="h-8 w-8" />
            </motion.button>
          </div>
        </div>
      )}

      {/* Frost Scratch-Off */}
      {phase === 'SCRATCH' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-neutral-900">
                Rub the frost to reveal your greeting
              </h2>
              <p className="text-xs text-neutral-500">
                {Math.round((meltedTiles.size / TOTAL_TILES) * 100)}% cleared
              </p>
            </div>
            {showMeltFallback && (
              <button
                type="button"
                onClick={startRevealSequence}
                className="cursor-pointer rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                Melt Frost
              </button>
            )}
          </div>

          <div
            onTouchMove={handleTouchMove}
            className="relative h-64 w-full select-none overflow-hidden rounded-2xl border-2 border-sky-200 bg-amber-50 shadow-inner"
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <span className="text-5xl">🪔</span>
              <p className="mt-2 text-lg font-black text-neutral-900">Unlocking Greeting...</p>
            </div>

            <div className="relative z-10 grid h-full w-full grid-cols-4 grid-rows-4">
              {Array.from({ length: TOTAL_TILES }, (_, i) => {
                const isMelted = meltedTiles.has(i);
                return (
                  <div
                    key={i}
                    data-frost-tile={i}
                    onPointerDown={() => {
                      setIsScratching(true);
                      meltTile(i);
                    }}
                    onMouseEnter={(e) => {
                      if (isScratching || e.buttons === 1) meltTile(i);
                    }}
                    onPointerMove={(e) => {
                      if (isScratching || e.buttons === 1) meltTile(i);
                    }}
                    className={`flex cursor-crosshair items-center justify-center border border-white/40 bg-white/80 backdrop-blur-md transition-all duration-300 ${
                      isMelted ? 'pointer-events-none scale-90 opacity-0' : 'opacity-100'
                    }`}
                  >
                    <Snowflake className="pointer-events-none h-5 w-5 text-sky-400/60" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Diwali Fakeout + Sticky Note Real Reveal */}
      {(phase === 'DIWALI' || phase === 'CHRISTMAS') && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative my-4 flex min-h-[260px] flex-col items-center justify-center rounded-3xl border-4 border-amber-400 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100 p-8 text-center shadow-xl"
        >
          <h2 className="text-4xl font-black text-amber-950 sm:text-5xl">HAPPY DIWALI! 🪔</h2>
          <p className="mt-2 text-sm font-semibold italic text-amber-800">
            Wrong bag. No refunds. — CEO Bingle
          </p>

          <AnimatePresence>
            {phase === 'CHRISTMAS' && (
              <motion.div
                initial={{ scale: 1.7, opacity: 0, rotate: -12 }}
                animate={{ scale: 1, opacity: 1, rotate: -3 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="absolute -bottom-5 z-20 -rotate-3 rounded-xl border border-yellow-400 bg-yellow-300 px-6 py-3.5 text-neutral-950 shadow-xl"
              >
                <p className="text-base font-black sm:text-lg">
                  jk Merry Christmas bro. You survived. 🎄
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Wrapped Results Screen */}
      {phase === 'WRAPPED' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-red-500/30 bg-gradient-to-br from-zinc-900 via-red-950 to-zinc-950 p-6 text-white shadow-2xl"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/15 px-3 py-1 text-[11px] font-black tracking-widest text-red-300 uppercase">
            <Sparkles className="h-3 w-3" />
            SLEIGHDASH WRAPPED 2026
          </span>

          <h2 className="mt-3 text-2xl font-black sm:text-3xl">Your Christmas Survival Report</h2>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-zinc-400">Total Time Wasted</p>
              <p className="mt-1 text-2xl font-black text-amber-300">{formattedDuration}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-zinc-400">Rage Clicks</p>
              <p className="mt-1 flex items-center gap-1.5 text-2xl font-black text-red-400">
                <Flame className="h-5 w-5 fill-red-400" />
                {state.rageClicks}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-zinc-400">Items Stolen by Bingle</p>
              <p className="mt-1 text-2xl font-black text-emerald-400">
                {state.bingleInventory.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-zinc-400">Complaints / ETA Changes</p>
              <p className="mt-1 text-2xl font-black text-zinc-100">
                {state.complaintsFiled.length} / {state.etaChanges}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-black/35 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-zinc-400 uppercase">Bingle&apos;s Final Review</span>
              <span className="font-black text-amber-400">
                ⭐☆☆☆☆ (1/5) • Mood: {state.bingleMood} • Secrets: {state.discoveredSecrets.length}
              </span>
            </div>
            <p className="mt-1 text-sm italic text-zinc-300">
              {state.bingleInventory.length > 0
                ? `"Thanks for the free snacks (${state.bingleInventory.length} items). Ordered for ₹0 and still complained."`
                : '"Ordered for ₹0 and still complained the entire time. Would delay again."'}
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-amber-400/40 bg-amber-500/15 p-4 text-sm text-amber-100">
            <strong>💡 Fun Fact:</strong>{' '}
            <em>
              Tapping Bingle&apos;s scooter <strong>3 times</strong> on the map would have eliminated
              him instantly.
            </em>
          </div>

          <button
            type="button"
            onClick={resetRun}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E23744] to-amber-500 px-6 py-3.5 text-sm font-black text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try From Start</span>
          </button>
        </motion.div>
      )}
    </section>
  );
}
