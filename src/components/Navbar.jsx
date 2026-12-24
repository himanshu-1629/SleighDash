import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Flame, Volume2, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError } from '../utils/soundFX';

export default function Navbar() {
  const { state, dispatch, showToast, discoverSecret } = useGame();
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);

  const handleLogoClick = () => {
    const next = state.logoClicks + 1;
    dispatch({ type: 'INCREMENT_LOGO_CLICK' });
    if (next === 5) {
      playDing();
      discoverSecret('logo_burner_notes', "Bingle's Burner Notes");
    }
  };

  const handleFakeMute = () => {
    playError();
    showToast('Bingle disabled mute because he feels ignored.', 'info');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-white/15 bg-[#3d0b12]/55 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={handleLogoClick}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 text-left"
            title="SleighDash"
          >
            <span className="text-xl font-black tracking-tight text-white drop-shadow-xs sm:text-2xl">
              SleighDash
            </span>
            <span className="text-xl sm:text-2xl" role="img" aria-label="Santa">
              🎅
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            {state.activeTab !== 'STORE' && (
              <>
                <span className="hidden rounded-full border border-amber-300/35 bg-amber-300/15 px-2.5 py-1 text-xs font-bold text-amber-200 sm:inline-flex">
                  Bingle: {state.bingleMood}
                </span>

                <motion.div
                  key={state.rageClicks}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.12 }}
                  className="flex items-center gap-1.5 rounded-full border border-red-400/40 bg-red-500/25 px-3 py-1 text-xs font-extrabold text-red-100"
                >
                  <Flame className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                  <span>Rage: {state.rageClicks}</span>
                </motion.div>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowNotifDrawer((v) => !v)}
              aria-label="Open Notification Centre"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Bell className="h-4 w-4" />
              {state.notificationHistory.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E23744] px-1 text-[10px] font-black text-white">
                  {state.notificationHistory.length > 9 ? '9+' : state.notificationHistory.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleFakeMute}
              aria-label="Mute audio"
              title="Mute audio"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Notification Centre Drawer */}
      <AnimatePresence>
        {showNotifDrawer && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed top-20 right-4 z-50 w-80 rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xl sm:right-6"
          >
            <div className="mb-3 flex items-center justify-between border-b border-neutral-100 pb-2">
              <span className="text-xs font-black tracking-wider text-neutral-500 uppercase">
                Notification Centre
              </span>
              <button
                type="button"
                onClick={() => setShowNotifDrawer(false)}
                className="cursor-pointer rounded-lg p-1 text-neutral-400 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {state.notificationHistory.length === 0 ? (
              <p className="py-4 text-center text-xs text-neutral-400">
                No notifications yet. Start clicking things!
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {state.notificationHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-neutral-100 bg-neutral-50 p-2.5 text-xs text-neutral-700"
                  >
                    <p className="font-semibold">{item.text}</p>
                    <span className="text-[10px] text-neutral-400">{item.time}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden Logo Secret Modal */}
      <AnimatePresence>
        {state.showBurnerModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-2xl border border-amber-400/50 bg-zinc-950 p-6 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                  🔓 Secret Discovered: Burner Notes
                </span>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'CLOSE_BURNER_MODAL' })}
                  className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-3 text-lg font-black">Bingle&apos;s Private To-Do List</h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-300">
                <li>1. Roast mobile users immediately.</li>
                <li>2. Eat customer cake &amp; cookies.</li>
                <li>3. Auction customer&apos;s ₹0 greeting using my alt account.</li>
                <li>4. Never let loading reach 100%.</li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
