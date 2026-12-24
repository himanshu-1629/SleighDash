import { useState } from 'react';
import { motion } from 'framer-motion';
import { Laptop, Loader2, Smartphone } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError } from '../utils/soundFX';

export default function MobileTrollGate() {
  const { dispatch, unlockAchievement, showToast, scheduleTimer } = useGame();

  // 'INITIAL' | 'TRY_AGAIN_1' | 'TRY_AGAIN_2' | 'POOR_MAN' | 'CONVERTING' | 'FAILED_CONVERT' | 'PROVE_IT' | 'FINE'
  const [step, setStep] = useState('INITIAL');

  const enterSite = (msg) => {
    playDing();
    unlockAchievement('mobile_warrior', 'Mobile Warrior', 'Survived the SleighDash mobile roast.');
    if (msg) showToast(msg, 'info');
    dispatch({ type: 'COMPLETE_MOBILE_INTRO' });
  };

  const handleOpenDesktopMode = () => {
    playDing();
    setStep('CONVERTING');
    scheduleTimer(() => {
      playError();
      setStep('FAILED_CONVERT');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 px-6 text-center text-white">
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-sm rounded-3xl border border-red-500/30 bg-zinc-900 p-7 shadow-2xl"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E23744]/15 text-[#E23744]">
          {step === 'CONVERTING' ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : step === 'FAILED_CONVERT' || step === 'PROVE_IT' ? (
            <Laptop className="h-7 w-7" />
          ) : (
            <Smartphone className="h-7 w-7" />
          )}
        </div>

        {step === 'INITIAL' && (
          <>
            <h1 className="text-3xl font-black tracking-tight text-white">WAIT.</h1>
            <p className="mt-2 text-lg font-bold text-red-400">
              You&apos;re opening SleighDash on a PHONE? 💀
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              Bro, this experience was designed for people with functioning laptops.
            </p>
            <button
              type="button"
              onClick={() => {
                playError();
                setStep('TRY_AGAIN_1');
              }}
              className="mt-6 w-full cursor-pointer rounded-xl bg-[#E23744] py-3 text-sm font-black text-white"
            >
              TRY ANYWAY
            </button>
          </>
        )}

        {step === 'TRY_AGAIN_1' && (
          <>
            <h2 className="text-2xl font-black">Try again.</h2>
            <button
              type="button"
              onClick={() => {
                playError();
                setStep('TRY_AGAIN_2');
              }}
              className="mt-6 w-full cursor-pointer rounded-xl bg-[#E23744] py-3 text-sm font-black text-white"
            >
              TRY AGAIN
            </button>
          </>
        )}

        {step === 'TRY_AGAIN_2' && (
          <>
            <h2 className="text-2xl font-black">Try again. Please.</h2>
            <button
              type="button"
              onClick={() => {
                playError();
                setStep('POOR_MAN');
              }}
              className="mt-6 w-full cursor-pointer rounded-xl bg-[#E23744] py-3 text-sm font-black text-white"
            >
              TRY AGAIN
            </button>
          </>
        )}

        {step === 'POOR_MAN' && (
          <>
            <h2 className="text-xl font-black text-amber-300">Okay, okay, okay...</h2>
            <p className="mt-1 text-lg font-bold">Poor man 😭</p>
            <p className="mt-2 text-xs text-zinc-400">At least open it in desktop mode.</p>
            <button
              type="button"
              onClick={handleOpenDesktopMode}
              className="mt-5 w-full cursor-pointer rounded-xl bg-amber-400 py-3 text-sm font-black text-zinc-950"
            >
              OPEN DESKTOP MODE
            </button>
          </>
        )}

        {step === 'CONVERTING' && (
          <>
            <h2 className="text-lg font-bold text-amber-300">
              Converting your phone into a laptop...
            </h2>
            <p className="mt-2 text-xs text-zinc-400">Downloading more RAM &amp; a keyboard...</p>
          </>
        )}

        {step === 'FAILED_CONVERT' && (
          <>
            <h2 className="text-xl font-black text-red-400">Conversion failed. We tried.</h2>
            <button
              type="button"
              onClick={() => {
                playError();
                setStep('PROVE_IT');
              }}
              className="mt-5 w-full cursor-pointer rounded-xl bg-white py-3 text-xs font-black text-zinc-950"
            >
              I ACTUALLY HAVE A LAPTOP
            </button>
          </>
        )}

        {step === 'PROVE_IT' && (
          <>
            <h2 className="text-2xl font-black">Prove it.</h2>
            <p className="mt-2 text-xs text-zinc-400">
              (We can literally see your screen width.)
            </p>
            <button
              type="button"
              onClick={() => enterSite('Fine. But don’t complain about the experience.')}
              className="mt-5 w-full cursor-pointer rounded-xl bg-[#176B45] py-3 text-sm font-black text-white"
            >
              Continue anyway
            </button>
          </>
        )}

        {/* Clear accessible escape option */}
        {step !== 'CONVERTING' && (
          <button
            type="button"
            onClick={() => enterSite('Fine. But don’t complain about the experience.')}
            className="mt-4 cursor-pointer text-[11px] font-medium text-zinc-500 underline hover:text-zinc-300"
          >
            Continue on phone
          </button>
        )}
      </motion.div>
    </div>
  );
}
