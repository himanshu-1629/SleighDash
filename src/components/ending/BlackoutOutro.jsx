import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useGame } from '../../context/GameContext';

export default function BlackoutOutro() {
  const { resetRun } = useGame();

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center">
      {/* 0.6s dead black, then 1.2s smooth fade-in */}
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1.2, ease: 'easeOut' }}
        className="text-2xl font-light tracking-widest text-white md:text-3xl"
      >
        created by - Himanshu
      </motion.h1>

      {/* Fade in 0.8s later */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4, duration: 0.8, ease: 'easeOut' }}
        className="mt-8 flex flex-col items-center gap-6"
      >
        <button
          type="button"
          onClick={resetRun}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(255,255,255,0.08)] transition hover:border-white/60 hover:bg-white/10 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          <span>🔄 Try Again</span>
        </button>

        <p className="text-xs font-light tracking-widest text-zinc-500">
          i hope u regretted
        </p>
      </motion.div>
    </div>
  );
}
