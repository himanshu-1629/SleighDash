import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Gift, Loader2, ShieldCheck, Smile, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError } from '../utils/soundFX';

export function DisappearingGiftButton() {
  const { recordRageClick, unlockAchievement, showToast } = useGame();
  const [dodges, setDodges] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [claimed, setClaimed] = useState(false);

  const handleDodge = () => {
    if (dodges >= 5 || claimed) return;
    setDodges((d) => d + 1);
    setPos({
      x: (Math.random() - 0.5) * 140,
      y: (Math.random() - 0.5) * 44,
    });
  };

  const handleClick = () => {
    recordRageClick(1);
    if (dodges < 5) {
      handleDodge();
      return;
    }
    playDing();
    setClaimed(true);
    unlockAchievement(
      'button_chaser',
      'Professional Button Chaser',
      'Chased a runaway button 5+ times.'
    );
    showToast('Congratulations. You have successfully chased a button.', 'info');
  };

  return (
    <div className="relative flex min-h-[76px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 p-4">
      <motion.button
        type="button"
        animate={{ x: pos.x, y: pos.y }}
        transition={{ type: 'spring', stiffness: 450, damping: 22 }}
        onMouseEnter={handleDodge}
        onClick={handleClick}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#E23744] px-5 py-2.5 text-xs font-black text-white shadow-md"
      >
        <Gift className="h-4 w-4" />
        <span>
          {claimed
            ? 'Congratulations. You chased a button.'
            : 'Get Free Christmas Gift'}
        </span>
      </motion.button>
    </div>
  );
}

export function MovingPriceCard() {
  const { recordRageClick, showToast, sendBingleMessage } = useGame();
  const prices = [199, 299, 499];
  const [idx, setIdx] = useState(0);

  return (
    <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div>
        <span className="text-[10px] font-black tracking-wider text-[#E23744] uppercase">
          Dynamic Pricing™
        </span>
        <h3 className="text-sm font-extrabold text-neutral-900">
          Express Santa Blessing
        </h3>
        <p className="text-xs text-neutral-500">Hovering may affect market demand.</p>
      </div>
      <button
        type="button"
        onMouseEnter={() => setIdx((i) => (i + 1) % prices.length)}
        onClick={() => {
          recordRageClick(1);
          playError();
          showToast('Price updated. Market conditions bro.', 'warning');
          sendBingleMessage('Price updated. Market conditions bro.', 400);
        }}
        className="cursor-pointer rounded-xl bg-neutral-900 px-4 py-2 text-sm font-black text-amber-400 transition hover:scale-105"
      >
        ₹{prices[idx]}
      </button>
    </div>
  );
}

export function Infinite99Loader() {
  const { recordRageClick, showToast, scheduleTimer } = useGame();
  const [loading, setLoading] = useState(false);
  const [pct, setPct] = useState(0);
  const [doneMsg, setDoneMsg] = useState(null);

  const startLoad = () => {
    recordRageClick(1);
    setDoneMsg(null);
    setLoading(true);
    setPct(25);
    scheduleTimer(() => setPct(50), 400);
    scheduleTimer(() => setPct(75), 800);
    scheduleTimer(() => {
      setPct(99);
      showToast('99% is enough. Be grateful.', 'warning');
    }, 1200);
  };

  const finishLoad = () => {
    recordRageClick(1);
    playError();
    showToast('Nice try.', 'info');
    scheduleTimer(() => {
      setPct(100);
      setLoading(false);
      setDoneMsg('Status: Bingle is still ignoring your order.');
    }, 1100);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-sm font-extrabold text-neutral-900">Check Delivery Status</span>
        <button
          type="button"
          onClick={startLoad}
          className="cursor-pointer rounded-xl bg-[#176B45] px-3.5 py-2 text-xs font-bold text-white"
        >
          Check Status
        </button>
      </div>

      {loading && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5 text-neutral-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {pct === 99 ? '99% is enough. Be grateful.' : `Loading... ${pct}%`}
            </span>
            {pct === 99 && (
              <button
                type="button"
                onClick={finishLoad}
                className="cursor-pointer rounded-lg bg-[#E23744] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Finish loading
              </button>
            )}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full bg-[#E23744] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {doneMsg && <p className="text-xs font-bold text-[#E23744]">{doneMsg}</p>}
    </div>
  );
}

export function FakeClosePopup({ onClose }) {
  const [xStep, setXStep] = useState(0);
  const [secondPopup, setSecondPopup] = useState(false);

  const handleX = () => {
    if (xStep === 0) {
      playError();
      setXStep(1);
    } else if (xStep === 1) {
      playError();
      setXStep(2);
    } else {
      setSecondPopup(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleX}
          aria-label="Close popup"
          style={{ transform: xStep === 1 ? 'translate(-44px, 14px)' : 'none' }}
          className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition"
        >
          {xStep === 2 ? <Smile className="h-4 w-4 text-[#E23744]" /> : <X className="h-4 w-4" />}
        </button>

        {!secondPopup ? (
          <>
            <h3 className="text-base font-black text-neutral-900">
              🎁 Exclusive SleighDash Offer!
            </h3>
            <p className="mt-2 text-xs text-neutral-600">
              Subscribe to SleighDash Gold for ₹9,999/sec to maybe get your free greeting!
            </p>
          </>
        ) : (
          <>
            <h3 className="text-base font-black text-[#E23744]">Wait! Are you sure?</h3>
            <p className="mt-2 text-xs text-neutral-600">
              Closing this popup may hurt Bingle&apos;s feelings.
            </p>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 cursor-pointer text-[11px] font-bold text-neutral-400 underline hover:text-neutral-700"
        >
          Force Close (Accessible Escape)
        </button>
      </div>
    </div>
  );
}

const CAPTCHA_TILES = ['🎅', '🌲', '🧝‍♂️', '🎁', '🎅', '🪨', '🧋', '🎅', '🍪'];

export function FakeSantaCaptcha() {
  const { recordRageClick, showToast } = useGame();
  const [tiles, setTiles] = useState(CAPTCHA_TILES);
  const [clicks, setClicks] = useState(0);
  const [bypassed, setBypassed] = useState(false);

  const handleTileClick = (i) => {
    recordRageClick(1);
    playError();
    const nextClicks = clicks + 1;
    setClicks(nextClicks);
    setTiles((prev) => prev.map((t, idx) => (idx === i ? (t === '🎅' ? '🧝‍♂️' : '🎅') : t)));
    if (nextClicks >= 3) {
      showToast('Santa has refused to cooperate.', 'warning');
    }
  };

  if (bypassed) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800">
        <Check className="h-4 w-4" />
        <span>Humanity questionable, but Captcha bypassed.</span>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[#E23744]" />
        <p className="text-xs font-extrabold text-neutral-900">
          Select all squares with Santa 🎅
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map((emoji, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleTileClick(i)}
            className="flex h-14 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-2xl transition hover:bg-neutral-100 active:scale-95"
          >
            {emoji}
          </button>
        ))}
      </div>
      {clicks >= 3 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-bold text-[#E23744]">
            Santa has refused to cooperate.
          </span>
          <button
            type="button"
            onClick={() => setBypassed(true)}
            className="cursor-pointer rounded-lg bg-neutral-900 px-3 py-1 text-[11px] font-bold text-white"
          >
            Bypass Captcha
          </button>
        </div>
      )}
    </div>
  );
}
