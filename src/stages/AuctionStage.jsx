import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  Crown,
  Eye,
  Flag,
  Gavel,
  Handshake,
  MessageSquare,
  Pause,
  Timer,
  Trophy,
  Undo2,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import FakeCallOverlay from '../components/FakeCallOverlay';
import { playDing, playError, playVineBoom } from '../utils/soundFX';
import { getBingleReaction } from '../utils/bingleBrain';

const PARTICIPANTS = [
  { name: 'Grinch_69', avatar: '👹', bio: 'Collects stolen Christmas cheer. 142 wins.', sus: false },
  { name: 'VIT_Hostel_WiFi', avatar: '📶', bio: 'Drops every 4 minutes. Somehow bidding.', sus: false },
  { name: "Santa's Accountant", avatar: '🧮', bio: 'Auditing Bingle’s matcha expenses.', sus: false },
  { name: 'Your_Ex', avatar: '💔', bio: 'Still owes you ₹500.', sus: false },
  { name: 'RandomElf_404', avatar: '🧝', bio: 'Not found.', sus: false },
  {
    name: "Bingle's Alt Account",
    avatar: '🕶️',
    bio: 'Created 2 mins ago. IP matches SleighDash HQ.',
    sus: true,
  },
];

const CLUE_LABELS = {
  matcha_receipt: { label: '☕ Present Matcha Receipt', roast: 'Objection overruled! That was a "business expense" (+₹45 Legal Fee).' },
  warehouse_ledger: { label: '🏭 Cite Warehouse Theft', roast: 'Bingle shredded the ledger in front of you (+₹30 Paperwork Fee).' },
  packaging_swap: { label: '🥔 Show Potato Photo', roast: 'Bingle claims potatoes are festive superfoods.' },
  lost_auction_clue: { label: '🕶️ Expose Alt Account', roast: 'Fine! Alt banned... introducing Bingle’s Cousin Account 💀' },
  snow_globe_message: { label: '🔮 Read Snow Globe Note', roast: 'How did that note survive the crash?!' },
  chef_witness: { label: '🍳 Call Chef Witness', roast: 'Chef Elf was bribed with 2 cookies mid-testimony.' },
  quality_sticker: { label: '🏷️ Show Broken Sticker', roast: 'Quality control says: skill issue.' },
  stolen_inventory_evidence: { label: '🔐 Show Stolen Stash', roast: 'Bingle closed his eyes and pretended not to see it.' },
};

export default function AuctionStage() {
  const {
    state,
    dispatch,
    recordRageClick,
    sendBingleMessage,
    discoverSecret,
    showToast,
    retryFromAuctionLoss,
    setActiveTab,
    scheduleTimer,
  } = useGame();

  const [timeLeft, setTimeLeft] = useState(32);
  const [showFakeCall, setShowFakeCall] = useState(false);
  const [hasCalledOnce, setHasCalledOnce] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [customBid, setCustomBid] = useState('');
  const [hostMsg, setHostMsg] = useState('');
  const [bingleWonOverlay, setBingleWonOverlay] = useState(false);
  const [usedClues, setUsedClues] = useState(() => new Set());
  const [connLost, setConnLost] = useState(false);

  const isPausedRef = useRef(false);
  const hasEndedRef = useRef(false);
  const bidSpamRef = useRef(0);

  const { auction } = state;
  const hasStolenEvidence =
    state.discoveredClues.includes('stolen_inventory_evidence') ||
    state.discoveredClues.includes('warehouse_ledger') ||
    state.bingleInventory.length > 0;
  const stolenPreview = state.bingleInventory[0];
  const lotTitle = stolenPreview
    ? `Lot #1: Rare ${stolenPreview.name} (Original ₹${stolenPreview.price || 499})`
    : 'Lot #1: 1x Genuine Merry Christmas Greeting';

  useEffect(() => {
    isPausedRef.current = showFakeCall || bingleWonOverlay;
  }, [showFakeCall, bingleWonOverlay]);

  const finishAuction = useCallback(() => {
    if (hasEndedRef.current) return;
    hasEndedRef.current = true;
    playVineBoom();
    dispatch({
      type: 'PUSH_AUCTION_BID',
      bidder: 'CEO Bingle 👑',
      amount: 99999,
    });
    setBingleWonOverlay(true);
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    sendBingleMessage(
      'HAHAHA I WON MY OWN AUCTION (₹99,999)! Better luck next life 💀',
      450
    );
  }, [dispatch, sendBingleMessage]);

  // Countdown + random auction events + Fake Call at 18s
  useEffect(() => {
    const id = setInterval(() => {
      if (isPausedRef.current || hasEndedRef.current) return;

      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishAuction();
          return 0;
        }
        const next = prev - 1;
        if (next === 18 && !hasCalledOnce) {
          setHasCalledOnce(true);
          setShowFakeCall(true);
        }
        if (next === 26) {
          setConnLost(true);
          scheduleTimer(() => setConnLost(false), 1600);
        }
        if (next === 11) {
          showToast('Bingle added a ₹15 "Auction Lighting Fee"!', 'warning');
          dispatch({
            type: 'UPDATE_AUCTION',
            patch: { convenienceFees: auction.convenienceFees + 15 },
          });
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [auction.convenienceFees, dispatch, finishAuction, hasCalledOnce, scheduleTimer, showToast]);

  // Bot bidding loop
  useEffect(() => {
    const botId = setInterval(() => {
      if (isPausedRef.current || hasEndedRef.current) return;
      const pool = auction.altExposed
        ? PARTICIPANTS.filter((p) => !p.sus)
        : PARTICIPANTS;
      const bot = pool[Math.floor(Math.random() * pool.length)];
      const bump = bot.sus ? 15 : 2;
      dispatch({
        type: 'PUSH_AUCTION_BID',
        bidder: bot.name,
        amount: auction.currentBid + bump,
      });
    }, 2400);

    return () => clearInterval(botId);
  }, [auction.altExposed, auction.currentBid, dispatch]);

  const placeBid = (increment) => {
    if (hasEndedRef.current) return;
    recordRageClick(1);
    playDing();
    bidSpamRef.current += 1;

    if (bidSpamRef.current >= 4 && bidSpamRef.current % 3 === 1) {
      sendBingleMessage(getBingleReaction('auctionSpam', { count: bidSpamRef.current }), 400);
    }

    const nextAmount = auction.currentBid + increment;
    dispatch({ type: 'PUSH_AUCTION_BID', bidder: 'You', amount: nextAmount });

    if (increment === 100) {
      showToast('Big spender! Bingle added a ₹25 "Flex Tax".', 'warning');
      dispatch({
        type: 'UPDATE_AUCTION',
        patch: { convenienceFees: auction.convenienceFees + 25 },
      });
    }
  };

  const handleLoopholeBid = (e) => {
    e.preventDefault();
    const val = Number(customBid);
    setCustomBid('');
    recordRageClick(1);

    if (Number.isNaN(val)) return;
    if (val < 0) {
      playError();
      discoverSecret('negative_bid', 'Negative Bid Exploit');
      showToast('Nice try! Bingle fined you ₹50 for attempting math crime.', 'danger');
      sendBingleMessage(getBingleReaction('auctionNeg'), 400);
    } else if (val === 0) {
      playError();
      discoverSecret('zero_bid', '₹0 Bid Loophole');
      showToast('₹0 bid rejected: "This is a premium hostage situation."', 'warning');
      sendBingleMessage(getBingleReaction('auctionZero'), 400);
    } else {
      placeBid(val);
    }
  };

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl border-2 border-amber-500/40 bg-gradient-to-br from-zinc-950 via-red-950/75 to-black p-5 text-white shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/25 px-3 py-0.5 text-[11px] font-black tracking-widest text-red-300 uppercase">
              <Crown className="h-3 w-3 text-amber-400" />
              CEO Bingle&apos;s Live Ransom Auction
            </span>
            <h2 className="mt-1 text-lg font-black sm:text-xl">{lotTitle}</h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-amber-300">
              Fees: ₹{auction.convenienceFees}
            </span>
            <div
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-black ${
                timeLeft <= 8 ? 'animate-pulse bg-[#E23744]' : 'bg-amber-400 text-zinc-950'
              }`}
            >
              <Timer className="h-4 w-4" />
              <span>{timeLeft}s</span>
            </div>
          </div>
        </div>

        {/* Connection Interrupted Flash */}
        {connLost && (
          <div className="mt-3 rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-2 text-center text-xs font-bold text-amber-200">
            ⚠️ Reconnecting to SleighDash Auction Servers (VIT_Hostel_WiFi lagging)...
          </div>
        )}

        {/* Main Bid Board + Greeting Preview */}
        <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/50 p-5 text-center sm:col-span-2">
            <span className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
              Current Highest Bid
            </span>
            <motion.div
              key={auction.currentBid}
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              className="mt-1 flex items-center gap-2 text-4xl font-black text-amber-400"
            >
              <Gavel className="h-7 w-7" />
              <span>₹{auction.currentBid}</span>
            </motion.div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold">
              <Trophy
                className={`h-3.5 w-3.5 ${
                  auction.highestBidder === 'You' ? 'text-emerald-400' : 'text-red-400'
                }`}
              />
              <span>Leader: {auction.highestBidder}</span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-400/25 bg-white/5 p-4 text-center">
            <span className="text-3xl">🎄</span>
            <p className="mt-1.5 text-xs font-bold text-amber-200">Item Preview</p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              &ldquo;Merry Christmas&rdquo; (2 words, ₹0 MSRP)
            </p>
          </div>
        </div>

        {/* Primary Bid Controls */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => placeBid(10)}
            className="cursor-pointer rounded-xl bg-[#176B45] px-3 py-3 text-xs font-black text-white hover:bg-[#125536]"
          >
            BID +₹10
          </button>
          <button
            type="button"
            onClick={() => placeBid(100)}
            className="cursor-pointer rounded-xl bg-amber-500 px-3 py-3 text-xs font-black text-zinc-950 hover:bg-amber-400"
          >
            BID +₹100
          </button>
          <button
            type="button"
            onClick={() => {
              playError();
              recordRageClick(1);
              dispatch({
                type: 'UPDATE_AUCTION',
                patch: { convenienceFees: auction.convenienceFees + 200 },
              });
              showToast('ALL IN rejected: Overdraft fee +₹200 added!', 'danger');
              sendBingleMessage(getBingleReaction('auctionAllIn'), 400);
            }}
            className="cursor-pointer rounded-xl bg-purple-600 px-3 py-3 text-xs font-black text-white hover:bg-purple-500"
          >
            ALL IN
          </button>
          <button
            type="button"
            onClick={() => {
              playError();
              recordRageClick(1);
              dispatch({
                type: 'UPDATE_AUCTION',
                patch: { convenienceFees: auction.convenienceFees + 50 },
              });
              showToast('Withdrawal fee is ₹50. Bid remains active.', 'warning');
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-xs font-bold hover:bg-white/15"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Withdraw</span>
          </button>
        </div>

        {/* Secondary Strategy & Loophole Controls */}
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveModal('PROFILES')}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold hover:bg-white/10"
          >
            <Eye className="h-3.5 w-3.5 text-amber-300" />
            <span>Bidder Profiles</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('REPORT')}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold hover:bg-white/10"
          >
            <Flag className="h-3.5 w-3.5 text-red-400" />
            <span>Report Bidder</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('NEGOTIATE')}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold hover:bg-white/10"
          >
            <Handshake className="h-3.5 w-3.5 text-emerald-400" />
            <span>Negotiate</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('HOST_MSG')}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold hover:bg-white/10"
          >
            <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
            <span>Message Host</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playError();
              recordRageClick(1);
              showToast('Only SleighDash Platinum members can pause the auction.', 'warning');
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-bold hover:bg-white/10"
          >
            <Pause className="h-3.5 w-3.5 text-zinc-400" />
            <span>Pause Auction</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playError();
              recordRageClick(1);
              dispatch({
                type: 'PUSH_AUCTION_BID',
                bidder: 'Grinch_69',
                amount: auction.currentBid + 20,
              });
              setTimeLeft((t) => t + 4);
              sendBingleMessage(getBingleReaction('auctionGrinch'), 400);
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600/80 px-3 py-2 text-[11px] font-bold text-white hover:bg-red-600"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Give to Grinch</span>
          </button>
        </div>

        {/* Custom Bid Loophole Input + Rules */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <form onSubmit={handleLoopholeBid} className="flex flex-1 gap-2">
            <input
              type="number"
              value={customBid}
              onChange={(e) => setCustomBid(e.target.value)}
              placeholder="Custom bid ₹ (try 0 or -100)..."
              className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"
            >
              Submit Bid
            </button>
          </form>

          <button
            type="button"
            onClick={() => setActiveModal('RULES')}
            className="cursor-pointer text-[11px] font-semibold text-amber-300 underline"
          >
            Inspect Rules
          </button>

          {state.discoveredClues.length > 0 && (
            <div className="mt-3 w-full rounded-xl border border-emerald-400/30 bg-emerald-950/35 p-3">
              <p className="mb-2 text-[11px] font-black tracking-wider text-emerald-300 uppercase">
                Collected Clues Deck (Use against Bingle!):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {state.discoveredClues.map((clueId) => {
                  const meta = CLUE_LABELS[clueId] || {
                    label: `📄 ${clueId}`,
                    roast: 'Bingle ignored your evidence and fined you ₹25.',
                  };
                  const used = usedClues.has(clueId);
                  return (
                    <button
                      key={clueId}
                      type="button"
                      disabled={used}
                      onClick={() => {
                        playError();
                        recordRageClick(1);
                        setUsedClues((prev) => new Set(prev).add(clueId));
                        dispatch({
                          type: 'UPDATE_AUCTION',
                          patch: { convenienceFees: auction.convenienceFees + 35 },
                        });
                        showToast(meta.roast, 'warning');
                        sendBingleMessage(meta.roast, 400);
                      }}
                      className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                        used
                          ? 'cursor-not-allowed bg-white/5 text-zinc-500 line-through'
                          : 'bg-emerald-400 text-zinc-950 hover:bg-emerald-300'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bid History */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {auction.bidHistory.slice(0, 4).map((b) => (
            <span
              key={b.id}
              className="rounded-md bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300"
            >
              {b.bidder}: ₹{b.amount}
            </span>
          ))}
        </div>

        {/* BINGLE WON Rigged Ending + Retry Hint */}
        {bingleWonOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/92 p-6 text-center backdrop-blur-md"
          >
            <Crown className="mb-2 h-12 w-12 text-amber-400" />
            <h3 className="text-3xl font-black text-red-500">BINGLE WON! 🏆</h3>
            <p className="mt-2 max-w-md text-sm text-zinc-200">
              CEO Bingle dropped a ₹99,999 override bid using company matcha funds. Even with your
              clues, the auction was rigged from the start.
            </p>

            <div className="mt-5 max-w-md rounded-2xl border border-amber-400/50 bg-amber-500/15 p-4 text-left text-xs text-amber-100">
              <p className="font-black text-amber-300">💡 SECRET HINT:</p>
              <p className="mt-1 leading-relaxed">
                Look out for a gift dropped by <strong>Santa&apos;s sleigh on the front page</strong>
                — it only drops when you <strong>Retry</strong> from here! Wait past Bingle&apos;s
                first prank to unlock the <strong>Final Clue</strong> and learn how to{' '}
                <strong>eliminate Bingle forever</strong>.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={retryFromAuctionLoss}
                className="cursor-pointer rounded-xl bg-gradient-to-r from-[#E23744] to-amber-500 px-6 py-3 text-sm font-black text-white shadow-lg hover:brightness-110"
              >
                🔄 Retry From Start (Unlock Santa Clues)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('HALL_OF_SHAME')}
                className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-zinc-300 hover:bg-white/20"
              >
                View Hall of Shame
              </button>
            </div>
          </motion.div>
        )}
      </section>

      {/* Sub-Modals for Profiles, Report, Negotiate, Host Message, Rules */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-2xl border border-white/15 bg-zinc-900 p-5 text-white shadow-2xl">
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-black tracking-wider text-amber-400 uppercase">
                  {activeModal}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {activeModal === 'PROFILES' && (
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {PARTICIPANTS.map((p) => (
                    <div
                      key={p.name}
                      onClick={() => {
                        if (p.sus) {
                          discoverSecret('alt_account_exposed', "Exposed Bingle's Alt Account");
                          showToast("You spotted Bingle's Alt Account! Report it now!", 'info');
                        }
                      }}
                      className={`cursor-pointer rounded-xl border p-3 text-xs ${
                        p.sus
                          ? 'border-red-500/40 bg-red-950/40'
                          : 'border-white/10 bg-white/5'
                      }`}
                    >
                      <p className="font-bold">
                        {p.avatar} {p.name}
                      </p>
                      <p className="mt-0.5 text-zinc-400">{p.bio}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeModal === 'REPORT' && (
                <div className="space-y-3 text-xs">
                  <p className="text-zinc-300">
                    Select a suspicious bidder to report to CEO Bingle:
                  </p>
                  {PARTICIPANTS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        if (p.sus) {
                          playDing();
                          dispatch({ type: 'UPDATE_AUCTION', patch: { altExposed: true } });
                          discoverSecret('alt_reported', 'Banned Bingle Alt Account');
                          showToast("Bingle's Alt Account suspended! (Bingle is furious)", 'info');
                          sendBingleMessage('fine, that was my alt. happy now??', 450);
                        } else {
                          playError();
                          showToast(`Bingle reviewed your report on ${p.name} and dismissed it.`, 'warning');
                        }
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-bold hover:bg-white/10"
                    >
                      <span>
                        {p.avatar} {p.name}
                      </span>
                      <span className="text-red-400">Report</span>
                    </button>
                  ))}
                </div>
              )}

              {activeModal === 'NEGOTIATE' && (
                <div className="space-y-2.5 text-xs">
                  <p className="text-zinc-300">Make CEO Bingle a direct offer:</p>
                  {[
                    {
                      label: 'Offer ₹0 + Exposure',
                      reply: 'bro really tried paying an elf in exposure 😭',
                    },
                    {
                      label: 'Buy Bingle 1x Iced Matcha',
                      reply: 'tempting... okay I’ll end the auction early if you stop complaining.',
                      win: true,
                    },
                    {
                      label: 'Threaten 1-Star Review',
                      reply: 'I already gave YOU 1 star.',
                    },
                  ].map((offer) => (
                    <button
                      key={offer.label}
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        sendBingleMessage(offer.reply, 450);
                        if (offer.win) {
                          scheduleTimer(finishAuction, 1200);
                        }
                      }}
                      className="w-full cursor-pointer rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-left font-bold text-amber-200 hover:bg-amber-400/20"
                    >
                      {offer.label}
                    </button>
                  ))}
                </div>
              )}

              {activeModal === 'HOST_MSG' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!hostMsg.trim()) return;
                    setHostMsg('');
                    setActiveModal(null);
                    sendBingleMessage(getBingleReaction('auctionHostReply'), 450);
                  }}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    value={hostMsg}
                    onChange={(e) => setHostMsg(e.target.value)}
                    placeholder="Message CEO Bingle..."
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-xl bg-[#E23744] py-2 text-xs font-bold"
                  >
                    Send to Host
                  </button>
                </form>
              )}

              {activeModal === 'RULES' && (
                <div className="space-y-2.5 text-xs text-zinc-300">
                  <p>1. All bids are final. Convenience fees are random.</p>
                  <p>
                    2. <strong>Clause 88:</strong> SleighDash reserves the right to cancel the
                    auction if the host feels like it.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      discoverSecret('auction_rules_clause', 'Auction Clause 88');
                      setActiveModal(null);
                      showToast('You found Clause 88! Bingle refuses to honour it anyway.', 'info');
                    }}
                    className="cursor-pointer rounded-xl bg-amber-400 px-3 py-2 font-black text-zinc-950"
                  >
                    Cite Clause 88 (Attempt Cancel)
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fake Call Interrupt (Accept / Decline / Ignore) */}
      <AnimatePresence>
        {showFakeCall && (
          <FakeCallOverlay
            onAccept={() => {
              setShowFakeCall(false);
              sendBingleMessage(getBingleReaction('auctionCallAccept'), 400);
            }}
            onDecline={() => {
              setShowFakeCall(false);
              setTimeLeft((t) => t + 5);
              sendBingleMessage(getBingleReaction('auctionCallDecline'), 400);
            }}
            onIgnore={() => {
              setShowFakeCall(false);
              dispatch({
                type: 'UPDATE_AUCTION',
                patch: { convenienceFees: auction.convenienceFees + 30 },
              });
              sendBingleMessage(getBingleReaction('auctionCallIgnore'), 400);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
