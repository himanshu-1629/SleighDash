import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Shield, Settings, Tag, Wallet } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError } from '../utils/soundFX';

const PREFERENCES = [
  { id: 'Leave at door', reaction: 'ok I will throw it into your neighbor’s bushes.' },
  { id: 'Hand it directly to me', reaction: 'ew human interaction? +5 mins delay.' },
  { id: 'Call before delivery', reaction: 'cool, I will call and hang up immediately.' },
  { id: 'Do not disturb', reaction: 'understood, I will ring the bell 19 times.' },
  { id: 'Contactless delivery', reaction: 'launching your greeting from across the street.' },
];

const COUPONS = {
  CHRISTMAS: { msg: 'Coupon applied: +₹0 discount, +3 mins festive traffic.', eta: 3 },
  FREEDELIVERY: { msg: 'It was already ₹0 bro 😭 +2 mins for wasting my time.', eta: 2 },
  BINGLE: { msg: 'Flattered. Still not delivering it faster.', eta: 1 },
  SANTA2026: { msg: 'Expired in 2025. Nice try.', eta: 2 },
  CEO: { msg: 'HOW DO YOU KNOW THAT CODE?!', eta: 0, secret: 'coupon_ceo' },
  MATCHA420: { msg: 'Secret Matcha Code! -2 mins ETA (Bingle is stressed).', eta: -2, secret: 'coupon_matcha' },
};

export default function ControlCentreStage() {
  const {
    state,
    dispatch,
    increaseETA,
    sendBingleMessage,
    recordRageClick,
    discoverSecret,
    showToast,
  } = useGame();

  const [couponInput, setCouponInput] = useState('');
  const [customTip, setCustomTip] = useState('');
  const [showTerms, setShowTerms] = useState(false);

  const handlePrefChange = (pref) => {
    recordRageClick(1);
    playDing();
    dispatch({ type: 'SET_DELIVERY_PREF', pref: pref.id });
    sendBingleMessage(pref.reaction, 450);
  };

  const handleTip = (amount) => {
    recordRageClick(1);
    dispatch({ type: 'SET_TIP_AMOUNT', amount });
    if (amount === 0) {
      playError();
      increaseETA(3);
      sendBingleMessage('₹0 tip?? yeah your order is going in the trunk.', 450);
    } else {
      playDing();
      increaseETA(1);
      sendBingleMessage(`thanks for the ₹${amount} tip! still delaying by 1 min though 💀`, 450);
    }
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    recordRageClick(1);
    setCouponInput('');

    const match = COUPONS[code];
    if (!match) {
      playError();
      showToast(`Invalid coupon "${code}". Patience decreased.`, 'danger');
      return;
    }

    dispatch({ type: 'APPLY_COUPON', code });
    if (match.eta !== 0) increaseETA(match.eta);
    if (match.secret) {
      discoverSecret(match.secret, `Secret Coupon: ${code}`);
    }
    playDing();
    showToast(match.msg, 'info');
    sendBingleMessage(match.msg, 450);
  };

  const handleInsurance = (tier) => {
    recordRageClick(1);
    dispatch({ type: 'SET_INSURANCE', tier });
    playDing();
    if (tier === 'premium') {
      discoverSecret('insurance_clause', 'Hidden Insurance Clause');
      showToast('Policy Clause 4B: Insurance covers Bingle’s emotional health, not your order.', 'warning');
    } else {
      showToast(`Insurance updated to: ${tier.toUpperCase()}`, 'info');
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <div>
        <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-extrabold text-white uppercase">
          <Settings className="h-3 w-3" />
          Delivery Control Centre
        </span>
        <h2 className="mt-1 text-lg font-extrabold text-neutral-900">
          Customize your suffering
        </h2>
      </div>

      {/* Delivery Preferences */}
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
          Delivery Preferences
        </p>
        <div className="flex flex-wrap gap-2">
          {PREFERENCES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePrefChange(p)}
              className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition ${
                state.deliveryPref === p.id
                  ? 'bg-[#E23744] text-white'
                  : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {p.id}
            </button>
          ))}
        </div>
      </div>

      {/* Tip System */}
      <div className="space-y-2 border-t border-neutral-100 pt-4">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-neutral-500 uppercase">
          <Wallet className="h-3.5 w-3.5" />
          Tip Bingle (Current: ₹{state.tipAmount})
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {[0, 10, 50, 100].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => handleTip(amt)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                state.tipAmount === amt
                  ? 'bg-[#176B45] text-white'
                  : 'border border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              ₹{amt}
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = Math.max(0, Number(customTip) || 0);
              handleTip(val);
              setCustomTip('');
            }}
            className="flex gap-1.5"
          >
            <input
              type="number"
              min="0"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
              placeholder="Custom ₹"
              className="w-24 rounded-xl border border-neutral-300 px-2.5 py-1.5 text-xs outline-none focus:border-[#E23744]"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white"
            >
              Tip
            </button>
          </form>
        </div>
      </div>

      {/* Coupon System */}
      <div className="space-y-2 border-t border-neutral-100 pt-4">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-neutral-500 uppercase">
          <Tag className="h-3.5 w-3.5" />
          Promo Coupons (Try CHRISTMAS, FREEDELIVERY, BINGLE, CEO)
        </p>
        <form onSubmit={handleApplyCoupon} className="flex gap-2">
          <input
            type="text"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            placeholder="Enter promo code..."
            className="flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs uppercase outline-none focus:border-[#E23744] focus:bg-white"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-[#E23744] px-4 py-2 text-xs font-bold text-white hover:bg-[#c92a36]"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Delivery Insurance */}
      <div className="space-y-2 border-t border-neutral-100 pt-4">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-neutral-500 uppercase">
          <Shield className="h-3.5 w-3.5" />
          Delivery Insurance
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'none', label: 'No Insurance (Live Dangerously)' },
            { id: 'basic', label: 'Basic Elf Coverage (₹0)' },
            { id: 'premium', label: 'Premium SleighGuard™ (Inspect Policy)' },
          ].map((ins) => (
            <button
              key={ins.id}
              type="button"
              onClick={() => handleInsurance(ins.id)}
              className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition ${
                state.insuranceTier === ins.id
                  ? 'bg-neutral-900 text-white'
                  : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {ins.label}
            </button>
          ))}
        </div>
      </div>

      {/* Expandable Suspicious Terms & Conditions */}
      <div className="border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={() => setShowTerms((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between text-xs font-bold text-neutral-600 hover:text-neutral-900"
        >
          <span>Suspicious Terms &amp; Conditions</span>
          {showTerms ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showTerms && (
          <div className="mt-3 space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs text-neutral-600">
            <p>
              <strong>Clause 7.2:</strong> SleighDash technically reserves the right to{' '}
              <button
                type="button"
                onClick={() => {
                  discoverSecret('terms_auction_clause', 'Fine Print Auction Clause');
                  showToast('Secret Clause Found: Delayed orders may be legally auctioned!', 'info');
                }}
                className="cursor-pointer font-bold text-[#E23744] underline"
              >
                auction delayed greetings
              </button>{' '}
              to the highest bidder.
            </p>
            <p>
              <strong>Clause 9.9:</strong> Bingle is legally allowed to drink iced matcha on company
              time.
            </p>
            <button
              type="button"
              onClick={() => {
                playError();
                recordRageClick(1);
                dispatch({ type: 'SET_TERMS_ACCEPTED', accepted: false });
                increaseETA(5);
                sendBingleMessage('you rejected the Terms?? +5 mins delay for legal paperwork.', 450);
              }}
              className="mt-1 cursor-pointer rounded-lg border border-[#E23744]/40 bg-white px-3 py-1.5 text-[11px] font-bold text-[#E23744] hover:bg-[#E23744] hover:text-white"
            >
              Reject Terms &amp; Conditions
            </button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
