import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  Eye,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../data/products';
import { useGame } from '../context/GameContext';
import CartDrawer from '../components/CartDrawer';
import ChristmasLights from '../components/ChristmasLights';
import { playDing, playError } from '../utils/soundFX';
import { getBingleReaction } from '../utils/bingleBrain';

export default function Storefront() {
  const {
    state,
    addToCartWithSabotage,
    reserveBeforeRefill,
    requestQuickRefill,
    cancelRefillSkipQueue,
    discoverClue,
    discoverSecret,
    sendBingleMessage,
    recordRageClick,
    setActiveTab,
    showToast,
  } = useGame();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [teaseId, setTeaseId] = useState(null);
  const [jiggleId, setJiggleId] = useState(null);
  const [justFinishedIds, setJustFinishedIds] = useState(() => new Set());
  const [expressDodges, setExpressDodges] = useState(0);
  const [expressPos, setExpressPos] = useState({ x: 0, y: 0 });

  const filteredProducts =
    selectedCategory === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === selectedCategory);

  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="relative">
      {/* Decorative pulsing Christmas lights along upper edge */}
      <ChristmasLights />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-3 pb-40 sm:px-6 sm:pt-5 sm:pb-44">
        {/* Clean, welcoming Festive Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-amber-300/45 bg-gradient-to-br from-[#7f1d1d] via-[#991b1b] to-[#14532d] p-7 text-white shadow-[0_20px_50px_rgba(127,29,29,0.28)] sm:p-10"
        >
          {/* Pine corner flourishes */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -left-2 text-4xl opacity-35 select-none"
          >
            🌲
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-2 text-5xl opacity-25 select-none"
          >
            🎄
          </span>

          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/15 px-3 py-1 text-[11px] font-bold tracking-wide text-amber-100 uppercase backdrop-blur-xs">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  <span>North Pole&apos;s Most Questionable Christmas Store</span>
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white/95">
                  Bingle: {state.bingleMood}
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
                Christmas has arrived at SleighDash.
              </h1>
              <p className="mt-2.5 text-sm font-medium text-amber-50/95 sm:text-base">
                Find your favourite festive gifts before Bingle gets to them.
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-2.5 sm:items-end">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white px-6 py-3.5 text-sm font-black text-[#8f1d27] shadow-lg transition hover:bg-amber-50 active:scale-95"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Open Cart ({cartCount})</span>
              </button>

              <motion.button
                type="button"
                animate={{ x: expressPos.x, y: expressPos.y }}
                transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                onMouseEnter={() => {
                  if (expressDodges < 2) {
                    setExpressDodges((d) => d + 1);
                    setExpressPos({ x: expressDodges === 0 ? -42 : 34, y: -10 });
                  }
                }}
                onClick={() => {
                  if (expressDodges < 2) {
                    setExpressDodges((d) => d + 1);
                    setExpressPos({ x: -36, y: 8 });
                    return;
                  }
                  showToast('Nice try. Bingle disabled Express Checkout because he feels rushed 💀', 'danger');
                }}
                className="cursor-pointer rounded-full border border-amber-300/50 bg-black/25 px-3.5 py-1.5 text-[11px] font-bold text-amber-200 backdrop-blur-xs hover:bg-black/40"
              >
                ⚡ Instant ₹0 Express Skip
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* Live Translucent Rage Ticker */}
        <div className="mt-4 overflow-hidden rounded-full border border-white/20 bg-[#3d0b12]/45 px-4 py-1.5 text-[11px] font-semibold text-amber-100 shadow-sm backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
            <span className="font-black text-red-300">● LIVE CHAOS</span>
            <span>Bingle Mood: {state.bingleMood}</span>
            <span>•</span>
            <span>Under-threshold checkouts wipe your cart 💀</span>
            <span>•</span>
            <span>Rage Clicks: {state.rageClicks}</span>
          </div>
        </div>

        {/* Refill Queue appears ONLY after the user actually requests a refill */}
        {state.refillRequests.length > 0 && (
          <section className="mt-5 rounded-2xl border border-amber-300/70 bg-white/95 p-4 shadow-sm backdrop-blur-xs">
            <p className="mb-2 text-xs font-black tracking-wider text-amber-900 uppercase">
              Warehouse Refill Queue (#{state.refillQueuePos})
            </p>
            <div className="space-y-2">
              {state.refillRequests.slice(0, 3).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs"
                >
                  <span>
                    <strong>{req.productName}:</strong> {req.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => cancelRefillSkipQueue(req)}
                    className="cursor-pointer font-bold text-[#991b1b] underline hover:text-[#7f1d1d]"
                  >
                    Cancel Request
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Clean Category Filter Pills */}
        <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                if (cat === 'Mystery Boxes') {
                  showToast('Checking Mystery Boxes? Bold financial move.', 'info');
                } else if (cat === "Bingle's Personal Recommendations") {
                  showToast('Bingle recommends everything he wants to eat.', 'warning');
                }
              }}
              className={`min-h-[38px] shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-[#8f1d27] text-white shadow-sm'
                  : 'border border-amber-900/15 bg-white/90 text-neutral-700 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Polished Festive Product Grid */}
        <section
          aria-label="Christmas Store"
          className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredProducts.map((product) => {
            const inCartCount = state.cart
              .filter((c) => c.productId === product.id)
              .reduce((s, c) => s + c.qty, 0);
            const stockTimer = state.stockTimers[product.id];
            const activeVariant =
              product.variants && (selectedVariants[product.id] || product.variants[0]);
            const displayPrice = activeVariant ? activeVariant.price : product.price;

            return (
              <motion.article
                key={product.id}
                animate={jiggleId === product.id ? { rotate: [-1.5, 1.5, -1, 0], scale: [1, 1.02, 1] } : {}}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.22 }}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-900/12 bg-white/92 p-5 shadow-[0_8px_24px_rgba(92,32,24,0.12)] backdrop-blur-xs transition hover:border-amber-400/70 hover:shadow-[0_14px_34px_rgba(92,32,24,0.18)]"
              >
                {/* Subtle gold corner accent */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 h-12 w-12 rounded-bl-full bg-gradient-to-bl from-amber-200/45 to-transparent"
                />

                <div>
                  <div className="mb-3.5 flex items-start justify-between gap-2">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200/70 bg-gradient-to-br from-[#fef3e2] via-white to-[#ecfdf5] text-4xl shadow-inner">
                      {product.emoji}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-full bg-[#8f1d27]/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#8f1d27] uppercase">
                        {product.badge}
                      </span>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#176B45] px-2 py-0.5 text-[10px] font-bold text-white">
                        <Star className="h-2.5 w-2.5 fill-white" />
                        {product.rating}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold text-neutral-900">{product.name}</h3>
                  <p className="mt-1 text-lg font-black text-[#176B45]">
                    {displayPrice === 0 ? '₹0 FREE' : `₹${displayPrice}`}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    {product.description}
                  </p>

                  {/* Variant Selector */}
                  {product.variants && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {product.variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setSelectedVariants((prev) => ({ ...prev, [product.id]: v }))
                          }
                          className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                            activeVariant?.id === v.id
                              ? 'bg-[#8f1d27] text-white'
                              : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                          }`}
                        >
                          {v.label} (₹{v.price})
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Stock Countdown ONLY on genuinely limited-stock products */}
                  {stockTimer && (
                    <div className="mt-3 space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/80 p-2.5 text-[11px]">
                      <div className="flex items-center justify-between font-bold text-amber-900">
                        <span>Only {stockTimer.stock} left</span>
                        <span className="flex items-center gap-1 text-[#991b1b]">
                          <Clock className="h-3 w-3" />
                          00:{String(stockTimer.seconds).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => reserveBeforeRefill(product)}
                          className="flex-1 cursor-pointer rounded-lg bg-amber-400 py-1 text-[10px] font-black text-zinc-950 hover:bg-amber-300"
                        >
                          Reserve
                        </button>
                        <button
                          type="button"
                          onClick={() => requestQuickRefill(product)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-neutral-900 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-neutral-800"
                        >
                          <RefreshCw className="h-2.5 w-2.5" />
                          <span>PLEASE REFILL QUICKLY</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Warnings ONLY on selected products */}
                  {product.warning && (
                    <p className="mt-2.5 rounded-lg border border-amber-200/70 bg-[#fffaf0] px-2.5 py-1 text-[11px] font-medium text-amber-900">
                      {product.warning}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-neutral-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      playDing();
                      setInspectedProduct(product);
                      if (state.isMobile) {
                        showToast("Zooming in won't make it cheaper.", 'info');
                      }
                      if (product.clue) {
                        discoverClue(product.clue);
                        discoverSecret(`inspect_${product.id}`, `Inspected ${product.name}`);
                      }
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Details</span>
                  </button>

                  {justFinishedIds.has(product.id) ? (
                    <span className="flex min-h-[42px] flex-1 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-center text-[11px] font-black text-amber-900">
                      Just finished! lol hehe 😂
                    </span>
                  ) : product.temporarilyUnavailable ? (
                    <button
                      type="button"
                      onClick={() => requestQuickRefill(product)}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-neutral-300 bg-neutral-100 px-3 py-2 text-[11px] font-bold text-neutral-700 hover:bg-neutral-200"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>PLEASE REFILL QUICKLY</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onMouseEnter={() => {
                        if (Math.random() < 0.28) {
                          setTeaseId(product.id);
                          setTimeout(() => setTeaseId((t) => (t === product.id ? null : t)), 900);
                        }
                      }}
                      onClick={() => {
                        setJiggleId(product.id);
                        setTimeout(() => setJiggleId(null), 350);
                        if (product.justFinishedTrap) {
                          playError();
                          recordRageClick(1);
                          setJustFinishedIds((prev) => {
                            const next = new Set(prev);
                            next.add(product.id);
                            return next;
                          });
                          const roast = getBingleReaction('justFinished', { name: product.name });
                          showToast(`${product.name}: ${roast}`, 'warning');
                          sendBingleMessage(roast, 400);
                          return;
                        }
                        addToCartWithSabotage(product, activeVariant);
                      }}
                      className="flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#8f1d27] px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#74161e] active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>
                        {teaseId === product.id
                          ? 'Bingle watching 👀'
                          : inCartCount > 0
                            ? `Add More (${inCartCount})`
                            : 'Add to Cart'}
                      </span>
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </section>

        {/* Subtle "Your Christmas story awaits..." Teaser */}
        <section className="mt-12 rounded-2xl border border-amber-300/60 bg-white/85 p-6 text-center shadow-xs backdrop-blur-xs">
          <p className="inline-flex items-center gap-1.5 text-xs font-black tracking-widest text-[#176B45] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Your Christmas story awaits...
          </p>
          <h3 className="mt-1 text-base font-extrabold text-neutral-900">
            Think this is just a shopping website?
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            There&apos;s a lot more happening at the North Pole.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('DELIVERY')}
            className="mt-3 cursor-pointer rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-100"
          >
            Discover what&apos;s next →
          </button>
        </section>
      </main>

      {/* Translucent Glass Bottom Bar when cart has items */}
      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-[#3d0b12]/65 px-4 py-3 text-white shadow-[0_-8px_30px_rgba(30,6,10,0.28)] backdrop-blur-xl"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
              <div className="text-xs sm:text-sm">
                <span className="font-black text-white">
                  {cartCount} item{cartCount === 1 ? '' : 's'} • ₹{subtotal}
                </span>
                {state.bingleInventory.length > 0 && (
                  <span className="ml-2 text-xs font-bold text-amber-300">
                    • {state.bingleInventory.length} in Bingle&apos;s custody
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="cursor-pointer rounded-xl bg-white px-5 py-2.5 text-xs font-black text-[#8f1d27] shadow-sm transition hover:bg-amber-50 sm:text-sm"
              >
                Open Cart →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Details Modal */}
      <AnimatePresence>
        {inspectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{inspectedProduct.emoji}</span>
                  <h3 className="text-base font-black text-neutral-900">
                    {inspectedProduct.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedProduct(null)}
                  className="cursor-pointer rounded-lg p-1 text-neutral-400 hover:bg-neutral-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="font-extrabold text-amber-900">
                    🔍 {inspectedProduct.interactiveAction}:
                  </p>
                  <p className="mt-1 text-neutral-800">{inspectedProduct.interactiveResult}</p>
                </div>

                <div>
                  <p className="font-bold text-neutral-500 uppercase">Customer Reviews:</p>
                  {inspectedProduct.reviews.map((rev, idx) => (
                    <p key={idx} className="mt-1 rounded-lg bg-neutral-100 p-2 text-neutral-700">
                      {rev}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                {!inspectedProduct.temporarilyUnavailable && (
                  <button
                    type="button"
                    onClick={() => {
                      addToCartWithSabotage(inspectedProduct);
                      setInspectedProduct(null);
                    }}
                    className="cursor-pointer rounded-xl bg-[#8f1d27] px-4 py-2 text-xs font-bold text-white"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
