import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Compass,
  Gavel,
  Loader2,
  PackageCheck,
  Phone,
  PhoneOff,
  Settings,
  Truck,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import ExploreStage from './ExploreStage';
import ControlCentreStage from './ControlCentreStage';
import { getDynamicCallLine, getDynamicReminderLine } from '../utils/bingleBrain';
import { playDing, playError, playRingtone, stopRingtone } from '../utils/soundFX';

export default function DeliveryHub() {
  const {
    state,
    dispatch,
    increaseETA,
    moveDriver,
    updateOrderStatus,
    sendBingleMessage,
    recordRageClick,
    setActiveTab,
    showToast,
    scheduleTimer,
  } = useGame();

  // 'TRACKER' | 'EXPLORE' | 'PREFS'
  const [subTab, setSubTab] = useState('TRACKER');
  const [statusPct, setStatusPct] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleCheckStatus = () => {
    recordRageClick(1);
    dispatch({ type: 'SHOW_CLUE_PROMPT' });
    setStatusMsg(null);
    setStatusPct(25);
    scheduleTimer(() => setStatusPct(50), 350);
    scheduleTimer(() => setStatusPct(75), 700);
    scheduleTimer(() => {
      setStatusPct(99);
      playError();
      showToast('99% is enough. Be grateful.', 'warning');
    }, 1050);
  };

  const handleFinish99 = () => {
    recordRageClick(1);
    playError();
    showToast('Nice try.', 'info');
    scheduleTimer(() => {
      setStatusPct(null);
      setStatusMsg('Status: Bingle stopped for an unscheduled vibe check.');
    }, 900);
  };

  const handleCallDriver = () => {
    if (state.callStatus === 'calling') return;
    recordRageClick(1);
    dispatch({ type: 'SHOW_CLUE_PROMPT' });
    dispatch({ type: 'SET_CALL_STATUS', status: 'calling', increment: true });
    playRingtone();
    scheduleTimer(() => {
      stopRingtone();
      playError();
      dispatch({ type: 'SET_CALL_STATUS', status: 'rejected' });
      updateOrderStatus('Driver is busy');
      const rejectToasts = [
        'Bingle rejected your call.',
        'Call declined — Bingle is busy ignoring you.',
        'Sent straight to North Pole voicemail.',
        'Bingle put you on mute and kept sipping matcha.',
        'Call forwarded to Grinch_69.',
      ];
      showToast(rejectToasts[(state.callCount || 0) % rejectToasts.length], 'danger');
      sendBingleMessage(getDynamicCallLine(state.callCount + 1), 400);
    }, 1200);
  };

  const handleReminder = () => {
    recordRageClick(1);
    dispatch({ type: 'INCREMENT_REMINDER' });
    dispatch({ type: 'SHOW_CLUE_PROMPT' });
    playDing();
    increaseETA(4);
    moveDriver(16, 74, 'matcha', 'Stopped at Matcha Shop', 'North Pole Matcha Shop');
    showToast('Reminder sent! ETA increased by +4 mins. Investigate the Map for clues!', 'warning');
    sendBingleMessage(getDynamicReminderLine(state.reminderCount + 1), 400);
  };

  return (
    <div className="space-y-4">
      {/* Unified Order Summary & Sub-Navigation Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-amber-200/70 bg-white/95 p-5 shadow-md backdrop-blur-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#176B45]/10 text-[#176B45]">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black tracking-wider text-neutral-400 uppercase">
                  ORDER {state.orderId}
                </span>
                <span className="rounded-full bg-[#176B45]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#176B45]">
                  {state.cart.length} Item(s)
                </span>
              </div>
              <h2 className="mt-0.5 text-base font-extrabold text-neutral-900">
                {state.orderStatus}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-xl border border-[#E23744]/20 bg-[#E23744]/10 px-3.5 py-1.5 text-right">
              <span className="block text-[10px] font-bold text-neutral-500 uppercase">ETA</span>
              <span className="text-sm font-black text-[#E23744]">{state.etaMinutes} mins</span>
            </div>
          </div>
        </div>

        {/* Ordered Items Preview Chips */}
        {state.cart.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {state.cart.map((item) => (
              <span
                key={item.cartKey}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold text-neutral-700"
              >
                <span>{item.emoji}</span>
                <span>{item.name}</span>
                {item.itemState !== 'Normal' && (
                  <span className="font-bold text-[#E23744]">({item.itemState})</span>
                )}
              </span>
            ))}
          </div>
        )}

        {/* Compact 3-Tab Switcher inside Delivery */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-neutral-100 pt-3.5">
          <button
            type="button"
            onClick={() => setSubTab('TRACKER')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              subTab === 'TRACKER'
                ? 'bg-[#8f1d27] text-white'
                : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            <span>Driver &amp; Status</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('EXPLORE')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              subTab === 'EXPLORE'
                ? 'bg-[#8f1d27] text-white'
                : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Investigate Map ({state.visitedLocations.length}/9)</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('PREFS')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              subTab === 'PREFS'
                ? 'bg-[#8f1d27] text-white'
                : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Preferences, Tip &amp; Coupons</span>
          </button>
        </div>
      </motion.section>

      {/* Active Sub-Tab Content */}
      {subTab === 'TRACKER' && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 rounded-2xl border border-neutral-200 bg-white/95 p-5 shadow-sm"
        >
          {/* Driver Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#176B45]/10 text-2xl">
                🧝‍♂️
              </div>
              <div>
                <p className="text-sm font-extrabold text-neutral-900">
                  Bingle the Elf • 4.9 ★
                </p>
                <p className="text-xs text-neutral-500">
                  Calls ignored: <strong>{state.callCount}</strong> • Reminders:{' '}
                  <strong>{state.reminderCount}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckStatus}
              className="cursor-pointer rounded-xl bg-[#176B45] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#125536]"
            >
              Check Delivery Status
            </button>
          </div>

          {/* Inline 99% Status Loader */}
          {statusPct !== null && (
            <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-700">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {statusPct === 99 ? '99% is enough. Be grateful.' : `Loading... ${statusPct}%`}
                </span>
                {statusPct === 99 && (
                  <button
                    type="button"
                    onClick={handleFinish99}
                    className="cursor-pointer rounded-lg bg-[#E23744] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Finish loading
                  </button>
                )}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                <div
                  className="h-full bg-[#E23744] transition-all duration-300"
                  style={{ width: `${statusPct}%` }}
                />
              </div>
            </div>
          )}

          {statusMsg && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-[#8f1d27]">
              {statusMsg}
            </p>
          )}

          {/* Clue Hunt Banner triggered when Bingle adds time / stalls */}
          {state.cluePromptVisible && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <p className="font-black">
                🔍 Bingle is stalling and adding time!
              </p>
              <p className="mt-0.5 text-amber-900">
                Collect clues on the <strong>North Pole Map</strong> to expose him before confronting
                him! ({state.discoveredClues.length} clues found)
              </p>
              <button
                type="button"
                onClick={() => setSubTab('EXPLORE')}
                className="mt-2 cursor-pointer rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-black text-zinc-950 hover:bg-amber-300"
              >
                Open Investigate Map →
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleCallDriver}
              disabled={state.callStatus === 'calling'}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold transition sm:text-sm ${
                state.callStatus === 'calling'
                  ? 'animate-pulse bg-emerald-600 text-white'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800'
              }`}
            >
              {state.callStatus === 'calling' ? (
                <>
                  <Phone className="h-4 w-4 animate-bounce" />
                  <span>Calling Bingle...</span>
                </>
              ) : state.callStatus === 'rejected' ? (
                <>
                  <PhoneOff className="h-4 w-4" />
                  <span>Call Driver Again</span>
                </>
              ) : (
                <>
                  <Phone className="h-4 w-4" />
                  <span>Call Driver</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReminder}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E23744] px-4 py-3 text-xs font-extrabold text-white hover:bg-[#c92a36] sm:text-sm"
            >
              <Bell className="h-4 w-4" />
              <span>Send Delivery Reminder</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
            <span className="text-xs text-neutral-500">
              Clues collected: <strong>{state.discoveredClues.length}</strong> • Ready to confront
              CEO Bingle?
            </span>
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'UNLOCK_AUCTION' });
                setActiveTab('AUCTION');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-zinc-950 hover:bg-amber-300"
            >
              <Gavel className="h-3.5 w-3.5" />
              <span>Confront CEO Bingle →</span>
            </button>
          </div>
        </motion.section>
      )}

      {subTab === 'EXPLORE' && <ExploreStage />}
      {subTab === 'PREFS' && <ControlCentreStage />}
    </div>
  );
}
