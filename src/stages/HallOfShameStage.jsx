import { motion } from 'framer-motion';
import { Award, Flame, Gift, Skull, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import DriverMap from '../components/DriverMap';

export default function HallOfShameStage({ onOpenFinalReveal }) {
  const { state, dispatch, completeRun } = useGame();

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-extrabold text-neutral-900">
            Hall of Shame &amp; Achievements
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            completeRun();
            onOpenFinalReveal();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#176B45] px-3.5 py-2 text-xs font-extrabold text-white"
        >
          <Gift className="h-3.5 w-3.5" />
          <span>Claim Final Greeting</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-center">
          <p className="text-[11px] font-bold text-neutral-500">Rage Clicks</p>
          <p className="mt-1 flex items-center justify-center gap-1 text-xl font-black text-[#E23744]">
            <Flame className="h-4 w-4" />
            {state.rageClicks}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-center">
          <p className="text-[11px] font-bold text-neutral-500">Stolen Items</p>
          <p className="mt-1 text-xl font-black text-neutral-900">
            {state.bingleInventory.length}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-center">
          <p className="text-[11px] font-bold text-neutral-500">Refill / Reserve</p>
          <p className="mt-1 text-xl font-black text-purple-700">
            {state.storeStats?.refillRequests || 0} / {state.storeStats?.reserveAttempts || 0}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-center">
          <p className="text-[11px] font-bold text-neutral-500">Fee Challenges / Calc</p>
          <p className="mt-1 text-xl font-black text-amber-600">
            {state.storeStats?.feeChallenges || 0} / {state.storeStats?.calculatorUses || 0}
          </p>
        </div>
      </div>

      {/* Unlocked Achievements */}
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-black tracking-wider text-neutral-500 uppercase">
          <Award className="h-3.5 w-3.5 text-amber-500" />
          Unlocked Achievements ({state.achievements.length})
        </h3>
        {state.achievements.length === 0 ? (
          <p className="rounded-xl bg-neutral-50 p-4 text-center text-xs text-neutral-500">
            Keep clicking around, chasing buttons, and fighting Bingle to unlock achievements!
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {state.achievements.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs"
              >
                <p className="font-extrabold text-amber-950">🏆 {a.title}</p>
                <p className="mt-0.5 text-amber-800">{a.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Secret Ending Bait + Scooter Map */}
      <div className="space-y-3 rounded-2xl border border-red-200 bg-red-50/60 p-4">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-red-900">
            <Skull className="h-4 w-4 text-[#E23744]" />
            {state.bingleKillUnlocked
              ? 'Kill Switch Armed: Tap Bingle’s elf icon or scooter 3 times!'
              : 'Confront CEO Bingle in the Auction & follow the Retry Hint to unlock his weakness!'}
          </p>
          {!state.hasCompletedOnce && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_INVENTORY_MODAL', open: true })}
              className="cursor-pointer text-[11px] font-bold text-[#E23744] underline"
            >
              View Stolen Stash
            </button>
          )}
        </div>
        <DriverMap compact />
      </div>
    </motion.section>
  );
}
