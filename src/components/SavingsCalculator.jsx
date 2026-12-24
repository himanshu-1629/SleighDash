import { useState } from 'react';
import { Calculator, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError } from '../utils/soundFX';

export default function SavingsCalculator({ subtotal }) {
  const { state, dispatch, showToast, discoverSecret } = useGame();
  const [budgetInput, setBudgetInput] = useState('1000');
  const [calcMessage, setCalcMessage] = useState(null);
  const [trollOffset, setTrollOffset] = useState(0);

  const budget = Math.max(0, Number(budgetInput) || 0);
  const remaining = Math.max(0, state.minOrderThreshold - subtotal);
  const affordableCookies = Math.floor(budget / 199);

  const handleCalculate = (e) => {
    e.preventDefault();
    dispatch({ type: 'INC_STORE_STAT', key: 'calculatorUses' });
    const uses = (state.storeStats.calculatorUses || 0) + 1;

    if (uses % 2 === 1 && remaining > 0) {
      playError();
      setTrollOffset(150);
      setCalcMessage('Your mathematics is correct. Our mathematics is different.');
      showToast('Calculator detected excessive confidence.', 'warning');
    } else {
      playDing();
      setTrollOffset(0);
      setCalcMessage(
        remaining === 0
          ? 'Minimum order satisfied! (For now...)'
          : `You need ₹${remaining} more. You can afford ${affordableCookies}x Santa's Cookies.`
      );
    }
  };

  const canUseLoophole =
    (state.storeStats.calculatorUses || 0) >= 3 && !state.calculatorLoopholeUsed;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-900">
          <Calculator className="h-4 w-4 text-[#176B45]" />
          <span>Christmas Savings Calculator</span>
        </h3>
        <span className="text-[11px] font-bold text-neutral-400">
          Uses: {state.storeStats.calculatorUses || 0}
        </span>
      </div>

      <form onSubmit={handleCalculate} className="mt-3 flex gap-2">
        <input
          type="number"
          min="0"
          value={budgetInput}
          onChange={(e) => setBudgetInput(e.target.value)}
          placeholder="Your budget ₹"
          aria-label="Enter your budget"
          className="flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#176B45] focus:bg-white"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-xl bg-[#176B45] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#125536]"
        >
          Calculate
        </button>
      </form>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
        <span>
          Remaining needed:{' '}
          <strong className="text-[#E23744]">₹{remaining + trollOffset}</strong>
        </span>
        <span>
          Cookies affordable: <strong>{affordableCookies}</strong>
        </span>
      </div>

      {calcMessage && (
        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
          {calcMessage}
        </p>
      )}

      {canUseLoophole && (
        <button
          type="button"
          onClick={() => {
            playDing();
            dispatch({ type: 'USE_CALC_LOOPHOLE' });
            discoverSecret('calculator_loophole', 'Math Loophole (-₹300 Threshold)');
            showToast('Math Loophole applied! Minimum order reduced by ₹300!', 'info');
          }}
          className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-black text-zinc-950 hover:bg-amber-300"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Apply Math Loophole (-₹300 Threshold)</span>
        </button>
      )}
    </div>
  );
}
