import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Lock,
  Minus,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { PRODUCTS } from '../data/products';
import SavingsCalculator from './SavingsCalculator';
import { playDing, playError } from '../utils/soundFX';

const SURPRISE_FEES = [
  { id: 'packaging', label: 'Packaging Fee', amount: 49 },
  { id: 'happiness', label: 'Christmas Happiness Fee', amount: 29 },
  { id: 'service', label: 'Bingle Service Charge', amount: 99 },
];

const STATE_BADGE_STYLES = {
  Normal: 'bg-emerald-100 text-emerald-800',
  Recovered: 'bg-emerald-100 text-emerald-800',
  'Being processed': 'bg-sky-100 text-sky-800',
  Reserved: 'bg-amber-100 text-amber-900',
  Substituted: 'bg-purple-100 text-purple-800',
  Eaten: 'bg-red-100 text-[#E23744]',
  Stolen: 'bg-red-100 text-[#E23744]',
  'Out of stock': 'bg-neutral-200 text-neutral-700',
};

export default function CartDrawer({ isOpen, onClose }) {
  const {
    state,
    dispatch,
    recordRageClick,
    reportCartItem,
    sendBingleMessage,
    discoverSecret,
    startOrder,
    showToast,
    scheduleTimer,
  } = useGame();

  const [couponCode, setCouponCode] = useState('');
  const [cartTimer, setCartTimer] = useState(25);
  const [showProtectionModal, setShowProtectionModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [checkoutGateMsg, setCheckoutGateMsg] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [prank22Key, setPrank22Key] = useState(null);

  useEffect(() => {
    if (!isOpen || state.cart.length === 0) return;
    if (state.extraFees.length === 0) {
      SURPRISE_FEES.forEach((fee) => {
        dispatch({ type: 'ADD_EXTRA_FEE', fee: { ...fee, challenged: false } });
      });
    }
  }, [isOpen, state.cart.length, state.extraFees.length, dispatch]);

  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(() => {
      setCartTimer((prev) => {
        if (prev <= 1) {
          showToast('Sorry bro, I was checking the timer. Resetting!', 'info');
          return 25;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isOpen, showToast]);

  if (!isOpen) return null;

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = state.fakeDiscountApplied ? Math.round(subtotal * 0.9) : 0;
  const activeFeesTotal = state.extraFees
    .filter((f) => !f.challenged)
    .reduce((sum, f) => sum + f.amount, 0);
  const fakeDeliveryFee = state.fakeDiscountApplied ? discountAmount : 0;
  const total = Math.max(0, subtotal - discountAmount + fakeDeliveryFee + activeFeesTotal);

  const handleQtyChange = (item, delta) => {
    recordRageClick(1);
    const nextQty = item.qty + delta;

    if (nextQty === 2 && delta > 0) {
      setPrank22Key(item.cartKey);
      scheduleTimer(() => setPrank22Key(null), 850);
    }

    if (nextQty >= 5) {
      playError();
      dispatch({
        type: 'UPDATE_CART_QTY',
        cartKey: item.cartKey,
        productId: item.productId,
        qty: 1,
      });
      showToast('Bro, sharing is caring. Quantity reset to 1.', 'warning');
      sendBingleMessage('Bro, sharing is caring.', 400);
      return;
    }

    playDing();
    dispatch({
      type: 'UPDATE_CART_QTY',
      cartKey: item.cartKey,
      productId: item.productId,
      qty: nextQty,
    });
  };

  const handleRemoveItem = (item) => {
    playError();
    dispatch({ type: 'REMOVE_FROM_CART', cartKey: item.cartKey, productId: item.productId });
    dispatch({
      type: 'ADD_EXTRA_FEE',
      fee: { id: 'emotional_damage', label: 'Emotional Damage Fee', amount: 29, challenged: false },
    });
    showToast("Fine. I'll charge you for the emotional damage. (+₹29)", 'warning');
    sendBingleMessage("Fine. I'll charge you for the emotional damage.", 400);
  };

  const handleApplyFakeDiscount = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    setCouponCode('');
    recordRageClick(1);

    if (code === '90OFF' || code === 'SANTA90') {
      playDing();
      dispatch({ type: 'APPLY_FAKE_DISCOUNT' });
      dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: 'Greedy' });
      discoverSecret('fake_discount_90', '90% Discount Delivery Fee Scam');
      showToast('90% Discount applied! (Delivery fee adjusted accordingly)', 'warning');
      sendBingleMessage('enjoy your 90% off bro, delivery just got 90% more expensive 💀', 400);
    } else if (code === 'MATCHA420' || code === 'CEO') {
      playDing();
      dispatch({ type: 'APPLY_COUPON', code });
      dispatch({ type: 'FREEZE_THRESHOLD' });
      discoverSecret(`coupon_${code.toLowerCase()}`, `Secret Coupon: ${code}`);
      setCheckoutGateMsg(`Secret code ${code} accepted! Minimum order requirement bypassed.`);
      showToast(`Secret code ${code} applied! Checkout threshold bypassed.`, 'info');
    } else {
      playError();
      dispatch({
        type: 'ADD_EXTRA_FEE',
        fee: { id: `invalid_${code}`, label: `Coupon Penalty (${code})`, amount: 15, challenged: false },
      });
      showToast(`Invalid code "${code}". Added ₹15 Coupon Penalty!`, 'danger');
    }
  };

  const handleCheckout = () => {
    if (isPlacingOrder) return;
    recordRageClick(1);

    const hasBypassCoupon =
      state.appliedCoupons.includes('CEO') || state.appliedCoupons.includes('MATCHA420');
    const mercyBypass = state.checkoutRetryCount >= 5;
    const canBypassThreshold =
      mercyBypass ||
      hasBypassCoupon ||
      state.calculatorLoopholeUsed ||
      state.thresholdEscalations >= 2;

    const failAndRefreshCart = (msg, bingleRoast) => {
      playError();
      setCheckoutGateMsg(msg);
      showToast(msg, 'danger');
      sendBingleMessage(bingleRoast, 400);
      scheduleTimer(() => {
        dispatch({ type: 'CLEAR_CART_THRESHOLD_FAIL' });
        setCheckoutGateMsg(null);
        onClose();
      }, 1800);
    };

    // 1. Threshold check first (unless mercy bypass or loophole)
    if (!canBypassThreshold && subtotal < state.minOrderThreshold) {
      const needed = state.minOrderThreshold - subtotal;
      failAndRefreshCart(
        `❌ Minimum threshold (₹${state.minOrderThreshold}) not fulfilled! Needed ₹${needed} more. Refreshing cart... (Retry ${state.checkoutRetryCount + 1}/5)`,
        'minimum threshold not fulfilled bro 💀 wiping your cart so you can think about your life choices'
      );
      return;
    }

    // 2. Anti-Spam Same Item check (must pick 3+ different items, not spam 1 item to fill threshold!)
    const uniqueCount = new Set(state.cart.map((i) => i.productId)).size;
    const hasSpammedSingleItem = state.cart.some((i) => i.qty >= 3 && uniqueCount < 3);
    if (!mercyBypass && (uniqueCount < 3 || hasSpammedSingleItem)) {
      failAndRefreshCart(
        `❌ Stop spamming the same item! Explore at least 3 different items bro! Refreshing cart... (Retry ${state.checkoutRetryCount + 1}/5)`,
        'bro really spammed 1 item to cheat the threshold 💀 explore more items!'
      );
      return;
    }

    // 3. Scroll-Down Check: must include at least 1 of the last 3 items at the bottom of the page!
    const bottomThreeIds = new Set(PRODUCTS.slice(-3).map((p) => p.id));
    const hasBottomItem = state.cart.some((i) => bottomThreeIds.has(i.productId));
    if (!mercyBypass && !hasBottomItem) {
      failAndRefreshCart(
        `⬇️ Explore down too! Add at least 1 of the last 3 items from the bottom of the store! Refreshing cart... (Retry ${state.checkoutRetryCount + 1}/5)`,
        'scroll down lazy!! pick at least 1 item from the bottom of the page 😭'
      );
      return;
    }

    // 4. First-time threshold escalation at checkout
    if (
      !canBypassThreshold &&
      subtotal >= state.minOrderThreshold &&
      state.thresholdEscalations === 0 &&
      !state.thresholdFrozen
    ) {
      playError();
      const nextMin = 999;
      const reason = `Wait. We forgot the Christmas handling requirement. New minimum: ₹${nextMin}. Add ₹${Math.max(0, nextMin - subtotal)} more or click Place Order again to lose your cart 💀`;
      dispatch({ type: 'SET_THRESHOLD', threshold: nextMin, incrementEscalation: true });
      setCheckoutGateMsg(reason);
      showToast(`New minimum: ₹${nextMin}!`, 'warning');
      sendBingleMessage(`Wait. We forgot the Christmas handling requirement. New minimum: ₹${nextMin}.`, 450);
      return;
    }

    playDing();
    if (mercyBypass) {
      showToast('Okay okay 5+ retries... you suffered enough! Proceeding 😭', 'info');
    }
    setCheckoutGateMsg(null);
    setIsPlacingOrder(true);
    scheduleTimer(() => {
      onClose();
      startOrder();
    }, 1200);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      >
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#E23744]" />
              <h2 className="text-lg font-black text-neutral-900">Your Cart</h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                Bingle: {state.bingleMood}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="cursor-pointer rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Timer + Fight Back Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50 px-5 py-2.5 text-xs">
            <span className="flex items-center gap-1 font-bold text-[#E23744]">
              <Clock className="h-3.5 w-3.5" />
              Cart timer: {cartTimer}s
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playDing();
                  dispatch({ type: 'LOCK_CART' });
                  showToast(
                    state.cartLocked ? 'Cart unlocked.' : '🔒 Cart locked! Bingle cannot sabotage new items.',
                    'info'
                  );
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  state.cartLocked
                    ? 'bg-[#176B45] text-white'
                    : 'border border-neutral-300 bg-white text-neutral-700'
                }`}
              >
                {state.cartLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                <span>{state.cartLocked ? 'Locked' : 'Lock Cart'}</span>
              </button>

              {state.bingleInventory.length > 0 && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'SET_INVENTORY_MODAL', open: true })}
                  className="cursor-pointer rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-neutral-950"
                >
                  Stolen ({state.bingleInventory.length})
                </button>
              )}
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {state.cart.length === 0 ? (
              <div className="py-12 text-center text-sm text-neutral-500">
                Your cart is empty. Add festive items from the Christmas Store!
              </div>
            ) : (
              state.cart.map((item) => (
                <div
                  key={item.cartKey}
                  className="rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-bold text-neutral-900">{item.name}</p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              STATE_BADGE_STYLES[item.itemState] || 'bg-neutral-100 text-neutral-700'
                            }`}
                          >
                            {item.itemState}
                          </span>
                        </div>
                        {item.variantLabel && (
                          <p className="text-[11px] font-medium text-neutral-500">
                            Variant: {item.variantLabel}
                          </p>
                        )}
                        <p className="text-xs font-extrabold text-[#176B45]">
                          ₹{item.price * item.qty}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-neutral-600">
                          {item.condition}
                        </p>
                        {item.sabotageNote && (
                          <p className="text-[11px] italic text-neutral-500">{item.sabotageNote}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item)}
                      className="cursor-pointer text-neutral-400 hover:text-[#E23744]"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Qty & Fight-Back Controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQtyChange(item, -1)}
                        aria-label="Decrease quantity"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-neutral-300 bg-neutral-50"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-black">
                        {prank22Key === item.cartKey ? '22' : item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(item, 1)}
                        aria-label="Increase quantity"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-neutral-300 bg-neutral-50"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.productId === 'mystery_gift' && !item.mysteryClaimed && (
                        <button
                          type="button"
                          onClick={() => {
                            playDing();
                            dispatch({ type: 'CLAIM_MYSTERY_ITEM', productId: 'mystery_gift' });
                            discoverSecret('mystery_box_claim', 'Claimed Mystery Box Contents');
                            showToast('Mystery Box contained: Secret Code "CEO"!', 'info');
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-400 px-2 py-1 text-[10px] font-black text-zinc-950"
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>Claim Mystery</span>
                        </button>
                      )}
                      {item.replacedWith && (
                        <button
                          type="button"
                          onClick={() => {
                            playDing();
                            dispatch({
                              type: 'REJECT_REPLACEMENT',
                              cartKey: item.cartKey,
                              productId: item.productId,
                            });
                            showToast('Replacement rejected! Original item restored.', 'info');
                          }}
                          className="cursor-pointer rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900"
                        >
                          Reject Replacement
                        </button>
                      )}
                      {item.itemState === 'Eaten' && (
                        <button
                          type="button"
                          onClick={() => {
                            playDing();
                            dispatch({
                              type: 'RECOVER_CART_ITEM',
                              cartKey: item.cartKey,
                              productId: item.productId,
                              condition: 'Replacement Cake Requested (Fresh Slice Restored)',
                              sabotageNote: 'Bingle reluctantly baked a replacement.',
                            });
                            showToast('Replacement cake granted!', 'info');
                            sendBingleMessage('fine, here is a fresh cake. stop crying.', 400);
                          }}
                          className="cursor-pointer rounded-lg bg-[#176B45]/10 px-2 py-1 text-[10px] font-bold text-[#176B45]"
                        >
                          Request Replacement
                        </button>
                      )}
                      {item.productId === 'reindeer_plush' && item.itemState === 'Reserved' && (
                        <button
                          type="button"
                          onClick={() => {
                            playDing();
                            dispatch({
                              type: 'RECOVER_CART_ITEM',
                              cartKey: item.cartKey,
                              productId: item.productId,
                              condition: 'Recovered from Santa!',
                              sabotageNote: 'Santa returned your plushie safely.',
                            });
                            showToast('Reindeer Plushie recovered from Santa!', 'info');
                          }}
                          className="cursor-pointer rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800"
                        >
                          Recover from Santa
                        </button>
                      )}
                      {item.itemState !== 'Normal' && (
                        <button
                          type="button"
                          onClick={() => reportCartItem(item.name)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#E23744]/10 px-2 py-1 text-[10px] font-bold text-[#E23744]"
                        >
                          <ShieldAlert className="h-3 w-3" />
                          <span>Complain</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* Fake 90% Discount */}
            <form onSubmit={handleApplyFakeDiscount} className="flex gap-2 pt-2">
              <div className="relative flex-1">
                <Tag className="absolute top-2.5 left-3 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Promo: try 90OFF"
                  className="w-full rounded-xl border border-neutral-300 py-2 pr-3 pl-8 text-xs uppercase outline-none focus:border-[#E23744]"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-bold text-white"
              >
                Apply
              </button>
            </form>

            {/* Surprise Fees */}
            {state.extraFees.length > 0 && (
              <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
                <p className="font-extrabold text-amber-900">Checkout Fees:</p>
                {state.extraFees.map((fee) => (
                  <div key={fee.id} className="flex items-center justify-between">
                    <span className={fee.challenged ? 'line-through text-neutral-400' : ''}>
                      {fee.label}: ₹{fee.amount}
                    </span>
                    {!fee.challenged && (
                      <button
                        type="button"
                        onClick={() => {
                          playDing();
                          dispatch({ type: 'INC_STORE_STAT', key: 'feeChallenges' });
                          dispatch({ type: 'CHALLENGE_FEE', id: fee.id });
                          showToast(`${fee.label} waived!`, 'info');
                        }}
                        className="cursor-pointer font-bold text-[#E23744] underline"
                      >
                        Challenge
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Protection Scam */}
            <button
              type="button"
              onClick={() => setShowProtectionModal(true)}
              className="w-full cursor-pointer rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-left text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              🛡️ {state.protectionSigned ? 'SleighGuard™ Contract Signed' : 'Add Delivery Protection (Inspect Policy)'}
            </button>

            {/* Optional Christmas Savings Calculator (revealed inside Cart/Checkout) */}
            <div>
              <button
                type="button"
                onClick={() => setShowCalculator((v) => !v)}
                className="w-full cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-left text-xs font-bold text-[#176B45] hover:bg-emerald-50"
              >
                {showCalculator ? '▾ Hide Christmas Savings Calculator' : '▸ Open Christmas Savings Calculator'}
              </button>
              {showCalculator && (
                <div className="mt-2">
                  <SavingsCalculator subtotal={subtotal} />
                </div>
              )}
            </div>

            {checkoutGateMsg && (
              <div className="rounded-xl border border-[#8f1d27]/30 bg-red-50 p-3 text-xs font-bold text-[#8f1d27]">
                {checkoutGateMsg}
              </div>
            )}
          </div>

          {/* Totals & Checkout */}
          <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-4">
            <div className="mb-3 space-y-1 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {state.fakeDiscountApplied && (
                <>
                  <div className="flex justify-between text-emerald-600">
                    <span>90% Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                  <div className="flex justify-between text-[#E23744]">
                    <span>Bingle Convenience Fee</span>
                    <span>+₹{fakeDeliveryFee}</span>
                  </div>
                </>
              )}
              {activeFeesTotal > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>SleighDash Fees</span>
                  <span>+₹{activeFeesTotal}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-neutral-200 pt-1.5 text-sm font-black text-neutral-900">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            {isPlacingOrder ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-[#176B45] py-3 text-sm font-bold text-white">
                <CheckCircle2 className="h-4 w-4 animate-pulse" />
                <span>ORDER #SD-1225 Confirmed!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full cursor-pointer rounded-xl bg-[#E23744] py-3.5 text-sm font-black text-white shadow-md transition hover:bg-[#c92a36]"
              >
                Place Order — ₹{total}
              </button>
            )}
          </div>
        </motion.aside>

        {showProtectionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
              <h3 className="text-base font-black text-neutral-900">SleighGuard™ Protection</h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                <strong>Clause 1:</strong> Protection covers meteor strikes and dragon attacks.
                <br />
                <strong className="text-[#E23744]">Clause 2:</strong> Protection does NOT cover
                incidents caused by Bingle.
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProtectionModal(false)}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold text-neutral-600"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'SIGN_PROTECTION' });
                    discoverSecret('protection_scam', 'Read the Protection Scam Contract');
                    setShowProtectionModal(false);
                    showToast('Protection signed (covers literally nothing).', 'warning');
                  }}
                  className="cursor-pointer rounded-lg bg-[#E23744] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Accept Anyway
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
