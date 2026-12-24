import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Bell, Info } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function NotificationSystem() {
  const { state, dispatch } = useGame();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:right-6"
    >
      <AnimatePresence>
        {state.notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={() => dispatch({ type: 'DISMISS_NOTIFICATION', id: n.id })}
            className={`pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
              n.tone === 'danger'
                ? 'border-red-500/40 bg-red-950/95 text-red-100'
                : n.tone === 'info'
                  ? 'border-neutral-700 bg-neutral-900/95 text-white'
                  : 'border-amber-500/40 bg-neutral-900/95 text-amber-100'
            }`}
          >
            {n.tone === 'danger' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
            ) : n.tone === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-sky-400" />
            ) : (
              <Bell className="h-4 w-4 shrink-0 text-amber-400" />
            )}
            <span>{n.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
