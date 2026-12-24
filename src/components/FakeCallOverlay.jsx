import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BellOff, Phone, PhoneOff } from 'lucide-react';
import { playRingtone, playVineBoom, stopRingtone } from '../utils/soundFX';

export default function FakeCallOverlay({ onAccept, onDecline, onIgnore }) {
  const [connected, setConnected] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    playRingtone();
    return () => {
      stopRingtone();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAccept = () => {
    if (connected) return;
    stopRingtone();
    playVineBoom();
    setConnected(true);
    timerRef.current = setTimeout(() => {
      onAccept?.();
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 px-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.92, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        className="flex w-full max-w-sm flex-col items-center rounded-3xl border border-white/10 bg-neutral-900/95 px-6 py-10 text-center text-white shadow-2xl"
      >
        <div className="relative mb-5 flex h-24 w-24 items-center justify-center">
          <span
            className={`absolute inset-0 rounded-full ${
              connected ? 'animate-ping bg-emerald-500/25' : 'animate-ping bg-amber-400/25'
            }`}
          />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400/70 bg-gradient-to-br from-amber-400/20 to-[#E23744]/30 text-4xl">
            🧝‍♂️
          </div>
        </div>

        <h3 className="text-2xl font-black tracking-tight">CEO Bingle 👑</h3>
        <p className="mt-1 text-sm font-medium text-neutral-400">
          {connected ? 'Connected (00:01)' : 'SleighDash HQ • Incoming Call...'}
        </p>

        {connected ? (
          <div className="mt-8 flex w-full flex-col items-center gap-4">
            <div className="flex h-10 items-center justify-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                <motion.span
                  key={bar}
                  animate={{ height: ['20%', '100%', '35%', '85%', '20%'] }}
                  transition={{ repeat: Infinity, duration: 0.7, delay: bar * 0.08 }}
                  className="w-1.5 rounded-full bg-emerald-400"
                />
              ))}
            </div>
            <p className="rounded-xl bg-white/5 px-4 py-2 text-xs italic text-neutral-300">
              *aggressive wind noise &amp; heavy breathing*
            </p>
          </div>
        ) : (
          <div className="mt-8 flex w-full flex-col items-center gap-5">
            <div className="flex w-full items-center justify-around gap-4">
              <button
                type="button"
                onClick={() => {
                  stopRingtone();
                  onDecline?.();
                }}
                className="flex cursor-pointer flex-col items-center gap-2 transition hover:scale-105"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E23744] text-white shadow-lg">
                  <PhoneOff className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-neutral-300">Decline</span>
              </button>

              <button
                type="button"
                onClick={handleAccept}
                className="flex cursor-pointer flex-col items-center gap-2 transition hover:scale-105"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
                  <Phone className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-neutral-300">Accept</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                stopRingtone();
                onIgnore?.();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-neutral-400 hover:bg-white/10 hover:text-white"
            >
              <BellOff className="h-3.5 w-3.5" />
              <span>Ignore Call</span>
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
