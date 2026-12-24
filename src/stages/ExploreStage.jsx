import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Eye, FileSearch, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError, playHeartbeat } from '../utils/soundFX';
import { getBingleReaction } from '../utils/bingleBrain';

export default function ExploreStage() {
  const {
    state,
    dispatch,
    mapLocations,
    discoverClue,
    discoverSecret,
    sendBingleMessage,
    recordRageClick,
    handleBingleKillTap,
    showToast,
  } = useGame();

  const [selectedLoc, setSelectedLoc] = useState('warehouse');
  const [driverFlip180, setDriverFlip180] = useState(false);

  const isStorageUnlocked = state.discoveredClues.length >= 2 || state.inventoryUnlocked;

  const handleSelectLocation = (locId) => {
    recordRageClick(1);
    if (locId === 'private_storage' && !isStorageUnlocked) {
      playError();
      showToast(
        `Private Storage is locked! Discover ${Math.max(0, 2 - state.discoveredClues.length)} more clue(s) first.`,
        'warning'
      );
      return;
    }

    playDing();
    setSelectedLoc(locId);
    dispatch({ type: 'VISIT_LOCATION', id: locId });

    if (state.visitedLocations.length >= 2 && locId !== 'private_storage') {
      sendBingleMessage(getBingleReaction('exploreWorkplace'), 450);
    }
    if (locId === 'private_storage') {
      dispatch({ type: 'UNLOCK_INVENTORY' });
      sendBingleMessage(getBingleReaction('privateStorage'), 400);
    }
  };

  const handleScooterTap = () => {
    if (!state.bingleKillUnlocked) return;
    playHeartbeat();
    handleBingleKillTap();
  };

  const scooterX = (state.driverPos.x / 100) * 600;
  const scooterY = (state.driverPos.y / 100) * 260;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, rotate: driverFlip180 ? 180 : 0 }}
      transition={{ duration: 0.55 }}
      className={`space-y-4 rounded-2xl border p-5 shadow-sm ${
        driverFlip180
          ? 'border-amber-400 bg-zinc-950 text-amber-300'
          : 'border-neutral-200 bg-white'
      }`}
    >

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#176B45]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#176B45] uppercase">
            <Compass className="h-3 w-3" />
            North Pole Exploration ({state.visitedLocations.length}/9 Explored)
          </span>
          <h2 className="mt-1 text-lg font-extrabold text-neutral-900">
            Investigate the Warehouse &amp; North Pole
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              recordRageClick(1);
              setDriverFlip180((v) => !v);
              showToast(
                driverFlip180
                  ? 'Exited 180° Driver Mode.'
                  : 'PARTNER MODE: Deliver your own Christmas upside down 💀',
                'warning'
              );
            }}
            className="cursor-pointer rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-zinc-950 hover:bg-amber-300"
          >
            {driverFlip180 ? 'Unflip Screen' : '180° Driver Mode 🛵'}
          </button>
          <span className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-bold text-neutral-700">
            Clues: {state.discoveredClues.length}
          </span>
        </div>
      </div>

      {/* 9-Location Interactive SVG Map */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-gradient-to-b from-sky-50 via-emerald-50/40 to-neutral-100 p-2">
        <svg viewBox="0 0 600 260" className="h-60 w-full select-none sm:h-68">
          <path
            d="M 84 62 L 228 52 L 372 57 L 504 62 M 96 192 L 228 192 L 372 192 L 504 192 M 300 125 L 84 62 M 300 125 L 504 192"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {mapLocations.map((loc) => {
            const cx = (loc.x / 100) * 600;
            const cy = (loc.y / 100) * 260;
            const isSelected = selectedLoc === loc.id;
            const isLocked = loc.id === 'private_storage' && !isStorageUnlocked;

            return (
              <g
                key={loc.id}
                transform={`translate(${cx}, ${cy})`}
                onClick={() => handleSelectLocation(loc.id)}
                className="cursor-pointer"
              >
                <circle
                  r={isSelected ? 18 : 15}
                  fill={isLocked ? '#E2E8F0' : isSelected ? '#E23744' : '#FFFFFF'}
                  stroke={isSelected ? '#991B1B' : '#94A3B8'}
                  strokeWidth="2"
                />
                <text x="0" y="5" textAnchor="middle" fontSize="14">
                  {isLocked ? '🔒' : loc.emoji}
                </text>
                <rect
                  x="-58"
                  y="18"
                  width="116"
                  height="16"
                  rx="8"
                  fill="rgba(255,255,255,0.95)"
                  stroke={isSelected ? '#E23744' : '#CBD5E1'}
                />
                <text
                  x="0"
                  y="29"
                  textAnchor="middle"
                  fontSize="8.2"
                  fontWeight="700"
                  fill={isSelected ? '#E23744' : '#334155'}
                >
                  {loc.label}
                </text>
              </g>
            );
          })}

          <motion.g
            animate={{
              x: scooterX,
              y: scooterY,
            }}
            transition={{ type: 'spring', stiffness: 90, damping: 16 }}
            onClick={handleScooterTap}
            whileHover={state.bingleKillUnlocked ? { scale: 1.22 } : undefined}
            className={state.bingleKillUnlocked ? 'cursor-pointer' : 'cursor-default'}
          >
            <circle
              cx="0"
              cy="-3"
              r={state.bingleKillUnlocked ? 24 : 18}
              fill={state.bingleKillUnlocked ? 'rgba(226,55,68,0.42)' : 'rgba(226,55,68,0.12)'}
            />
            <text x="0" y="5" textAnchor="middle" fontSize="22">
              {state.bingleKillUnlocked ? '🧝‍♂️🛵' : '🛵'}
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Location Inspector */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs">
        {selectedLoc === 'warehouse' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🏭 Christmas Warehouse</h3>
            <p className="text-neutral-600">
              Stock ledger shows &ldquo;Available&rdquo;, but shelf 4B (Cookies &amp; Cake) is empty.
            </p>
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('warehouse_ledger');
                showToast('Warehouse Clue saved: Stock was stolen internally.');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-900 px-3 py-2 font-bold text-white"
            >
              <FileSearch className="h-3.5 w-3.5" />
              <span>Log Missing Stock Evidence</span>
            </button>
          </div>
        )}

        {selectedLoc === 'food_prep' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🍳 Food Preparation Area</h3>
            <p className="text-neutral-600">
              Chef Elf says: &ldquo;Bingle grabbed 3 cake slices and ran out laughing.&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('chef_witness');
                showToast('Clue saved: Chef Elf Witness Statement!');
              }}
              className="cursor-pointer rounded-xl bg-neutral-900 px-3 py-2 font-bold text-white"
            >
              Record Chef Witness Clue 📝
            </button>
          </div>
        )}

        {selectedLoc === 'packaging' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">📦 Packaging Department</h3>
            <p className="text-neutral-600">
              You catch Bingle swapping premium gift boxes with raw potatoes.
            </p>
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('packaging_swap');
                discoverSecret('potato_swap_proof', 'Caught Bingle Swapping Gifts');
                showToast('Evidence saved: Potato replacement scam!');
              }}
              className="cursor-pointer rounded-xl bg-[#E23744] px-3 py-2 font-bold text-white"
            >
              Photograph Potato Swap 📸
            </button>
          </div>
        )}

        {selectedLoc === 'quality' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🔍 Quality Inspection Room</h3>
            <p className="text-neutral-600">
              Every single snow globe has a sticker: &ldquo;Pre-broken for your convenience — Bingle&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('quality_sticker');
                showToast('Clue saved: Pre-Broken Sticker Evidence!');
              }}
              className="cursor-pointer rounded-xl bg-neutral-900 px-3 py-2 font-bold text-white"
            >
              Collect Sticker Evidence 🏷️
            </button>
          </div>
        )}

        {selectedLoc === 'matcha' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🧋 North Pole Matcha Shop</h3>
            <p className="text-neutral-600">
              Bingle is here drinking iced matcha on the SleighDash corporate card.
            </p>
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('matcha_receipt');
                discoverSecret('receipt_code', 'Company Card Fraud Receipt');
                sendBingleMessage('STOP LOOKING AT MY RECEIPT 😭', 400);
              }}
              className="cursor-pointer rounded-xl bg-neutral-900 px-3 py-2 font-bold text-white"
            >
              Inspect Receipt (Code: MATCHA420)
            </button>
          </div>
        )}

        {selectedLoc === 'cafeteria' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🍽️ Employee Cafeteria</h3>
            <p className="text-neutral-600">
              Bingle is eating customer orders at Table 3.
            </p>
          </div>
        )}

        {selectedLoc === 'lost_found' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🧳 Lost and Found</h3>
            <p className="text-neutral-600">
              Found an Auction VIP Pass belonging to <strong>Bingle&apos;s Alt Account</strong>!
            </p>
            <button
              type="button"
              onClick={() => {
                playDing();
                discoverClue('lost_auction_clue');
                discoverSecret('alt_clue', 'Auction Alt Account Clue');
                showToast("Clue saved! You can expose Bingle's Alt Account in the Auction.");
              }}
              className="cursor-pointer rounded-xl bg-amber-400 px-3 py-2 font-black text-zinc-950"
            >
              Save Auction Clue 📄
            </button>
          </div>
        )}

        {selectedLoc === 'private_storage' && (
          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-amber-800">
              <Sparkles className="h-4 w-4" />
              🔐 Bingle&apos;s Private Storage
            </h3>
            <p className="text-neutral-700">
              You unlocked Bingle&apos;s secret stash! Inspect everything he stole from your cart.
            </p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_INVENTORY_MODAL', open: true })}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 font-black text-amber-400"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Open Bingle&apos;s Stolen Inventory</span>
            </button>
          </div>
        )}

        {selectedLoc === 'home' && (
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-neutral-900">🏠 Your Home</h3>
            <p className="text-neutral-600">
              Still waiting for your delivery. Go to Support to escalate this disaster!
            </p>
            <button
              type="button"
              onClick={() => advanceStage('SUPPORT')}
              className="cursor-pointer rounded-xl bg-[#E23744] px-3 py-2 font-bold text-white"
            >
              Go to Support →
            </button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
