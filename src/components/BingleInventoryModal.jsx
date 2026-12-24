import { AnimatePresence, motion } from 'framer-motion';
import { Eye, ShieldAlert, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing } from '../utils/soundFX';

export default function BingleInventoryModal() {
  const { state, dispatch, discoverClue, discoverSecret, showToast } = useGame();

  if (!state.showInventoryModal) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs"
      >
        <motion.div
          initial={{ scale: 0.94, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-lg rounded-3xl border border-amber-400/40 bg-zinc-950 p-6 text-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-amber-400" />
              <h3 className="text-base font-black tracking-wide uppercase">
                Bingle&apos;s Private Stolen Inventory
              </h3>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_INVENTORY_MODAL', open: false })}
              className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs text-zinc-400">
            Every item Bingle ate, confiscated, or &ldquo;quality inspected&rdquo; is stored here.
          </p>

          <div className="mt-4 max-h-60 space-y-2 overflow-y-auto">
            {state.bingleInventory.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center text-xs text-zinc-400">
                Nothing stolen yet... add Cake, Cookies, or Emergency Gift to your cart and watch!
              </div>
            ) : (
              state.bingleInventory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-red-500/25 bg-red-950/30 px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{item.emoji}</span>
                    <div>
                      <p className="font-bold text-white">{item.name}</p>
                      <p className="text-[11px] text-red-300">Status: {item.reason}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-black text-amber-300">
                    x{item.qty}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('stolen_inventory_evidence');
                discoverSecret('bingle_inventory_exposed', "Exposed Bingle's Stolen Stash");
                dispatch({ type: 'SET_INVENTORY_MODAL', open: false });
                showToast('Evidence saved! Use this in Support or the Live Auction.', 'info');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-zinc-950 hover:bg-amber-300"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Save as Legal Evidence</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
