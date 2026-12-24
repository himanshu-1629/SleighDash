import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Bell, Compass, Flag, Phone, PhoneOff, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';
import DriverMap from '../components/DriverMap';
import { playDing, playError, playRingtone, stopRingtone } from '../utils/soundFX';

export default function DriverStage() {
  const {
    state,
    dispatch,
    moveDriver,
    increaseETA,
    updateOrderStatus,
    sendBingleMessage,
    recordRageClick,
    advanceStage,
    showToast,
    scheduleTimer,
  } = useGame();

  const hasReached99Ref = useRef(false);

  // Move closer & hit the 99% Fake Progress Bar
  useEffect(() => {
    if (!hasReached99Ref.current) {
      hasReached99Ref.current = true;
      scheduleTimer(() => {
        moveDriver(78, 52, 'home', 'Almost at Your Home');
        dispatch({ type: 'SET_PROGRESS', progress: 99 });
        sendBingleMessage('99% is basically complete bro.', 600);
      }, 1200);
    }
  }, [dispatch, moveDriver, scheduleTimer, sendBingleMessage]);

  const handleCallDriver = () => {
    if (state.callStatus === 'calling') return;
    recordRageClick(1);
    dispatch({ type: 'SET_CALL_STATUS', status: 'calling', increment: true });
    playRingtone();

    scheduleTimer(() => {
      stopRingtone();
      playError();
      dispatch({ type: 'SET_CALL_STATUS', status: 'rejected' });
      updateOrderStatus('Driver is busy');
      showToast('Bingle rejected your call.', 'danger');

      if (state.callCount >= 2) {
        sendBingleMessage(`you called me ${state.callCount + 1} times?? blocking ur number.`, 450);
      } else {
        sendBingleMessage("bro I'm literally driving, what do you want 😭", 450);
      }
    }, 1200);
  };

  const handleSendReminder = () => {
    recordRageClick(1);
    dispatch({ type: 'INCREMENT_REMINDER' });
    playDing();
    increaseETA(4);
    dispatch({ type: 'SET_PROGRESS', progress: Math.max(40, state.deliveryProgress - 12) });
    moveDriver(42, 76, 'parking', 'Stopped at Elf Parking', 'Elf Parking');
    showToast('ETA increased by 4 mins.', 'warning');
    sendBingleMessage('Thanks for reminding me. I was going too fast.', 500);
  };

  const handleReportDriver = () => {
    recordRageClick(1);
    playError();
    increaseETA(5);
    showToast('Report received by Bingle. Bingle found himself innocent.', 'danger');
    sendBingleMessage('did you seriously just report me to me?? +5 mins.', 500);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      {/* Driver Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-neutral-50 p-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#176B45]/10 text-3xl shadow-inner">
            🧝‍♂️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-neutral-900 sm:text-lg">
                Bingle the Elf
              </h2>
              <span className="inline-flex items-center gap-0.5 rounded bg-[#176B45] px-1.5 py-0.5 text-[11px] font-bold text-white">
                <Star className="h-2.5 w-2.5 fill-white" />
                4.9
              </span>
            </div>
            <p className="text-xs font-medium text-neutral-500">
              Calls ignored: <strong>{state.callCount}</strong> • Reminders:{' '}
              <strong>{state.reminderCount}</strong>
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
            Live ETA
          </span>
          <p className="text-lg font-black text-[#E23744]">{state.etaMinutes} mins</p>
        </div>
      </div>

      {/* 99% Fake Progress Bar */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span className="text-neutral-700">Delivery Progress</span>
          <span className="text-[#E23744]">{state.deliveryProgress}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-200">
          <motion.div
            animate={{ width: `${state.deliveryProgress}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="h-full rounded-full bg-gradient-to-r from-[#176B45] to-[#E23744]"
          />
        </div>
        {state.deliveryProgress === 99 && (
          <p className="mt-1.5 text-[11px] font-semibold text-neutral-500">
            Stuck at 99%. Investigate the North Pole Map to find out where Bingle actually went!
          </p>
        )}
      </div>

      {/* Live Map */}
      <DriverMap />

      {/* Actions */}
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
          onClick={handleSendReminder}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E23744] px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#c92a36] sm:text-sm"
        >
          <Bell className="h-4 w-4" />
          <span>Send Delivery Reminder</span>
        </button>

        <button
          type="button"
          onClick={handleReportDriver}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-xs font-bold text-neutral-800 hover:bg-neutral-100 sm:text-sm"
        >
          <Flag className="h-4 w-4 text-[#E23744]" />
          <span>Report Bingle</span>
        </button>

        <button
          type="button"
          onClick={() => advanceStage('EXPLORE')}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#176B45] px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#125536] sm:text-sm"
        >
          <Compass className="h-4 w-4" />
          <span>Explore North Pole Map →</span>
        </button>
      </div>
    </motion.section>
  );
}
