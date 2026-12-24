import { createContext, useCallback, useContext, useEffect, useReducer, useRef } from 'react';
import { PRODUCTS } from '../data/products';
import { PRODUCT_BEHAVIOURS } from '../data/productBehaviours';
import { resetBingleBrain } from '../utils/bingleBrain';
import { playDing, playError, setSoundMuted, stopRingtone } from '../utils/soundFX';

const COMPLETED_STORAGE_KEY = 'sleighdash_completed';
const RETRY_UNLOCKED_KEY = 'sleighdash_retry_unlocked';
const KILL_UNLOCKED_KEY = 'sleighdash_kill_unlocked';
const STORE_PERSIST_KEY = 'sleighdash_store_v1';
const DEFAULT_TITLE = 'SleighDash — Christmas Delivery';
const AWAY_TITLE = 'bro come back, Bingle is stealing your gift';

function formatTimeNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitialBool(key) {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function loadPersistedStore() {
  // Fresh cart & store state on every page reload (do not restore stale cart items)
  try {
    localStorage.removeItem(STORE_PERSIST_KEY);
  } catch {
    // Ignore storage errors
  }
  return null;
}

function detectMobileViewport() {
  if (typeof window === 'undefined') return false;
  const narrow = window.innerWidth < 768;
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  return narrow || (coarse && window.innerWidth < 900);
}

export const MAP_LOCATIONS = [
  { id: 'warehouse', label: 'Christmas Warehouse', emoji: '🏭', x: 14, y: 24 },
  { id: 'food_prep', label: 'Food Prep Area', emoji: '🍳', x: 38, y: 20 },
  { id: 'packaging', label: 'Packaging Dept', emoji: '📦', x: 62, y: 22 },
  { id: 'quality', label: 'Quality Inspection', emoji: '🔍', x: 84, y: 24 },
  { id: 'matcha', label: 'North Pole Matcha Shop', emoji: '🧋', x: 16, y: 74 },
  { id: 'cafeteria', label: 'Employee Cafeteria', emoji: '🍽️', x: 38, y: 74 },
  { id: 'lost_found', label: 'Lost and Found', emoji: '🧳', x: 62, y: 74 },
  { id: 'private_storage', label: "Bingle's Private Storage", emoji: '🔐', x: 84, y: 74 },
  { id: 'home', label: 'Your Home', emoji: '🏠', x: 50, y: 48 },
];

const REPLACEMENTS = [
  '🥔 A Raw Potato',
  '🍬 A Single Candy',
  "🍪 Bingle's Favourite Crackers",
  '📝 A Signed Apology Note',
];

const EXTRA_RANDOM_TROLLS = [
  {
    id: 'cursed_sock',
    type: 'sub',
    replacedWith: '🧦 One Wet Elf Sock',
    condition: 'Replaced with One Wet Elf Sock',
    toast: 'Bingle swapped your item with One Wet Elf Sock 🧦',
    bingle: 'it was raining at the North Pole, deal with it.',
  },
  {
    id: 'petty_fee_breath',
    type: 'fee',
    fee: { id: 'breath_fee', label: 'Bingle Breathing Fee', amount: 39 },
    toast: 'Added ₹39 Bingle Breathing Fee because you clicked twice.',
    bingle: 'oxygen isn’t free around me anymore.',
  },
  {
    id: 'petty_fee_fast',
    type: 'fee',
    fee: { id: 'fast_click_fee', label: 'Clicking Too Fast Fee', amount: 25 },
    toast: 'Slow down! ₹25 Clicking Too Fast Fee applied.',
    bingle: 'stop speedrunning my store 😭',
  },
  {
    id: 'cursed_potato',
    type: 'sub',
    replacedWith: '🥔 Festive Raw Potato',
    condition: 'Substituted with Festive Raw Potato',
    toast: 'Bingle replaced it with a Festive Raw Potato 🥔',
    bingle: 'rich in carbs, zero complaints.',
  },
  {
    id: 'steal_pocket',
    type: 'steal',
    reason: 'Confiscated on Repeat Click',
    toast: 'Bingle pocketed this one for "audit purposes".',
    bingle: 'yoink. mine now.',
  },
  {
    id: 'double_qty',
    type: 'qty_double',
    condition: 'Quantity suspiciously doubled by Bingle',
    toast: 'Bingle doubled your quantity to boost his commission!',
    bingle: 'you looked like you needed two.',
  },
  {
    id: 'candle_sub',
    type: 'sub',
    replacedWith: '🕯️ Half-Melted Candle',
    condition: 'Replaced with Half-Melted Candle',
    toast: 'Swapped for a Half-Melted Candle 🕯️',
    bingle: 'pre-lit for your convenience.',
  },
  {
    id: 'lucky_normal',
    type: 'clean',
    toast: 'Added cleanly! Bingle blinked and missed it.',
    bingle: 'wait how did that go through untouched??',
  },
];

const INITIAL_STOCK_TIMERS = {
  cookies: { stock: 3, seconds: 45, refilling: false, reserveClicks: 0 },
  gingerbread: { stock: 3, seconds: 40, refilling: false, reserveClicks: 0 },
  mini_tree: { stock: 2, seconds: 35, refilling: false, reserveClicks: 0 },
  backup_gift: { stock: 2, seconds: 50, refilling: false, reserveClicks: 0 },
};

function createInitialState(
  hasCompletedOnce,
  hasRetriedAfterAuction,
  bingleKillUnlocked,
  currentRun,
  isMuted,
  ignorePersist = false
) {
  const isMobile = detectMobileViewport();
  const saved = ignorePersist ? null : loadPersistedStore();

  return {
    stage: 'STOREFRONT',
    activeTab: 'STORE',
    auctionUnlocked: false,
    cluePromptVisible: false,
    hasRetriedAfterAuction,
    bingleKillUnlocked,
    finalClueFound: bingleKillUnlocked,
    santaDropCount: 0,
    santaClickCount: 0,
    santaGlitchBroken: false,
    bingleTapCount: 0,
    checkoutRetryCount: 0,
    showRedVignette: false,
    isMobile,
    mobileIntroDone: !isMobile,
    achievements: [],
    orderId: '#SD-1225',
    orderStatus: 'Browsing Store',
    etaMinutes: 2,
    etaChanges: 0,
    deliveryProgress: 15,
    driverPos: { x: 62, y: 48, stopId: 'home', label: 'Near Your Home' },
    routeHistory: ['Christmas Warehouse', 'Main Road'],
    deliveryAttempts: 0,
    rageClicks: 0,
    patienceScore: 100,
    bingleMood: saved?.bingleMood || 'Innocent',
    cart: saved?.cart || [],
    bingleInventory: saved?.bingleInventory || [],
    extraFees: saved?.extraFees || [],
    minOrderThreshold: saved?.minOrderThreshold ?? 799,
    thresholdEscalations: saved?.thresholdEscalations ?? 0,
    thresholdFrozen: saved?.thresholdFrozen ?? false,
    calculatorLoopholeUsed: saved?.calculatorLoopholeUsed ?? false,
    stockTimers: saved?.stockTimers || INITIAL_STOCK_TIMERS,
    refillRequests: saved?.refillRequests || [],
    refillQueuePos: saved?.refillQueuePos ?? 1,
    storeEvents: saved?.storeEvents || [],
    storeStats: saved?.storeStats || {
      reserveAttempts: 0,
      refillRequests: 0,
      feeChallenges: 0,
      calculatorUses: 0,
      sabotageCounts: {},
      productAddCounts: {},
    },
    fakeDiscountApplied: false,
    cartLocked: false,
    protectionSigned: false,
    complaintsFiled: saved?.complaintsFiled || [],
    callCount: 0,
    callStatus: 'idle',
    reminderCount: 0,
    scooterTapCount: 0,
    avatarClicks: 0,
    logoClicks: 0,
    showBurnerModal: false,
    showInventoryModal: false,
    inventoryUnlocked: false,
    deliveryPref: 'Leave at door',
    tipAmount: 0,
    appliedCoupons: [],
    insuranceTier: 'none',
    visitedLocations: [],
    discoveredClues: [],
    discoveredSecrets: [],
    notifications: [],
    notificationHistory: [],
    supportTicket: {
      id: '#TKT-404',
      queuePos: 2,
      assignedTo: 'ClausGPT Bot',
      resolutionMins: 3,
      escalations: 0,
      isCeoRevealed: false,
      messages: [
        {
          id: 'sup-init',
          sender: 'support',
          text: 'Welcome to SleighDash Support. Describe why you are being dramatic today:',
          timestamp: formatTimeNow(),
        },
      ],
    },
    auction: {
      active: false,
      currentBid: 1,
      highestBidder: 'Grinch_69',
      convenienceFees: 0,
      altExposed: false,
      evidenceChallenged: false,
      bidHistory: [{ id: 'init', bidder: 'Grinch_69', amount: 1 }],
    },
    messages: [],
    isBingleTyping: false,
    startTime: null,
    endTime: null,
    hasCompletedOnce,
    currentRun,
    isMuted,
  };
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_STAGE':
      return { ...state, stage: action.stage };
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.tab };
    case 'UNLOCK_AUCTION':
      return { ...state, auctionUnlocked: true };
    case 'SHOW_CLUE_PROMPT':
      return { ...state, cluePromptVisible: true };
    case 'SET_RETRY_UNLOCKED':
      return { ...state, hasRetriedAfterAuction: true };
    case 'UNLOCK_BINGLE_KILL':
      return { ...state, bingleKillUnlocked: true, finalClueFound: true };
    case 'INC_SANTA_DROP':
      return { ...state, santaDropCount: state.santaDropCount + 1 };
    case 'INC_SANTA_CLICK':
      return {
        ...state,
        santaClickCount: state.santaClickCount + 1,
        santaGlitchBroken: state.santaClickCount >= 1 ? true : state.santaGlitchBroken,
      };
    case 'INC_BINGLE_TAP':
      return { ...state, bingleTapCount: state.bingleTapCount + 1 };
    case 'SET_RED_VIGNETTE':
      return { ...state, showRedVignette: action.show };
    case 'SET_IS_MOBILE':
      return { ...state, isMobile: action.isMobile };
    case 'COMPLETE_MOBILE_INTRO':
      return { ...state, mobileIntroDone: true };
    case 'UNLOCK_ACHIEVEMENT': {
      if (state.achievements.some((a) => a.id === action.achievement.id)) return state;
      return { ...state, achievements: [...state.achievements, action.achievement] };
    }
    case 'LOG_STORE_EVENT':
      return {
        ...state,
        storeEvents: [action.event, ...state.storeEvents].slice(0, 40),
      };
    case 'CHANGE_BINGLE_MOOD':
      return { ...state, bingleMood: action.mood };
    case 'ADD_TO_CART': {
      const key = action.variantId ? `${action.product.id}:${action.variantId}` : action.product.id;
      const existing = state.cart.find((i) => i.cartKey === key);
      const prevCounts = state.storeStats.productAddCounts || {};
      const nextAddCounts = {
        ...prevCounts,
        [action.product.id]: (prevCounts[action.product.id] || 0) + 1,
      };
      const nextStats = { ...state.storeStats, productAddCounts: nextAddCounts };
      if (existing) {
        return {
          ...state,
          storeStats: nextStats,
          cart: state.cart.map((i) =>
            i.cartKey === key ? { ...i, qty: i.qty + 1 } : i
          ),
        };
      }
      return {
        ...state,
        storeStats: nextStats,
        cart: [
          ...state.cart,
          {
            cartKey: key,
            productId: action.product.id,
            name: action.product.name,
            variantLabel: action.variantLabel || null,
            originalVariantLabel: action.variantLabel || null,
            price: action.price ?? action.product.price,
            qty: 1,
            emoji: action.product.emoji,
            itemState: action.itemState || 'Normal', // Normal | Reserved | Being processed | Stolen | Eaten | Substituted | Out of stock | Recovered
            condition: 'Mint Condition',
            replacedWith: null,
            sabotageNote: null,
            mysteryClaimed: false,
          },
        ],
      };
    }
    case 'UPDATE_CART_QTY':
      return {
        ...state,
        cart: state.cart
          .map((i) =>
            i.cartKey === action.cartKey || i.productId === action.productId
              ? { ...i, qty: action.qty }
              : i
          )
          .filter((i) => i.qty > 0),
      };
    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(
          (i) => i.cartKey !== action.cartKey && i.productId !== action.productId
        ),
      };
    case 'CLEAR_CART_THRESHOLD_FAIL':
      return {
        ...state,
        cart: [],
        extraFees: [],
        fakeDiscountApplied: false,
        bingleMood: 'Annoyed',
        checkoutRetryCount: state.checkoutRetryCount + 1,
      };
    case 'LOCK_CART':
      return { ...state, cartLocked: !state.cartLocked };
    case 'SABOTAGE_CART_ITEM': {
      const nextCounts = { ...state.storeStats.sabotageCounts };
      if (action.productId) {
        nextCounts[action.productId] = (nextCounts[action.productId] || 0) + 1;
      }
      return {
        ...state,
        storeStats: { ...state.storeStats, sabotageCounts: nextCounts },
        cart: state.cart.map((i) =>
          i.cartKey === action.cartKey || i.productId === action.productId
            ? {
                ...i,
                itemState: action.itemState ?? i.itemState,
                condition: action.condition ?? i.condition,
                replacedWith: action.replacedWith ?? i.replacedWith,
                variantLabel: action.variantLabel ?? i.variantLabel,
                sabotageNote: action.sabotageNote ?? i.sabotageNote,
                qty: action.qty !== undefined ? action.qty : i.qty,
              }
            : i
        ),
      };
    }
    case 'REJECT_REPLACEMENT':
      return {
        ...state,
        cart: state.cart.map((i) =>
          i.cartKey === action.cartKey || i.productId === action.productId
            ? {
                ...i,
                replacedWith: null,
                variantLabel: i.originalVariantLabel,
                itemState: 'Recovered',
                condition: 'Replacement Rejected — Restored',
              }
            : i
        ),
      };
    case 'CLAIM_MYSTERY_ITEM':
      return {
        ...state,
        cart: state.cart.map((i) =>
          i.productId === action.productId
            ? { ...i, mysteryClaimed: true, condition: 'Mystery Claimed (1x Free Coupon)' }
            : i
        ),
      };
    case 'RECOVER_CART_ITEM':
      return {
        ...state,
        cart: state.cart.map((i) =>
          i.cartKey === action.cartKey || i.productId === action.productId
            ? {
                ...i,
                itemState: 'Recovered',
                replacedWith: null,
                condition: action.condition || 'Recovered & Restored!',
                sabotageNote: action.sabotageNote || 'Retrieved from warehouse.',
              }
            : i
        ),
        bingleInventory: state.bingleInventory.filter((b) => b.id !== action.productId),
      };
    case 'ADD_BINGLE_INVENTORY': {
      const existing = state.bingleInventory.find((i) => i.id === action.item.id);
      if (existing) {
        return {
          ...state,
          bingleInventory: state.bingleInventory.map((i) =>
            i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i
          ),
        };
      }
      return {
        ...state,
        bingleInventory: [...state.bingleInventory, { ...action.item, qty: 1 }],
      };
    }
    case 'SET_THRESHOLD':
      return {
        ...state,
        minOrderThreshold: Math.max(399, action.threshold),
        thresholdEscalations: action.incrementEscalation
          ? state.thresholdEscalations + 1
          : state.thresholdEscalations,
      };
    case 'FREEZE_THRESHOLD':
      return { ...state, thresholdFrozen: true };
    case 'USE_CALC_LOOPHOLE':
      return {
        ...state,
        calculatorLoopholeUsed: true,
        minOrderThreshold: Math.max(399, state.minOrderThreshold - 300),
      };
    case 'INC_STORE_STAT':
      return {
        ...state,
        storeStats: {
          ...state.storeStats,
          [action.key]: (state.storeStats[action.key] || 0) + 1,
        },
      };
    case 'TICK_STOCK_TIMERS': {
      const updated = {};
      for (const [pid, info] of Object.entries(state.stockTimers)) {
        if (info.seconds <= 1) {
          // Refill happens cleanly
          updated[pid] = {
            ...info,
            stock: info.stock === 0 ? 3 : info.stock + 1,
            seconds: 45,
            refilling: false,
          };
        } else {
          updated[pid] = { ...info, seconds: info.seconds - 1 };
        }
      }
      return { ...state, stockTimers: updated };
    }
    case 'UPDATE_STOCK_TIMER':
      return {
        ...state,
        stockTimers: {
          ...state.stockTimers,
          [action.productId]: {
            ...state.stockTimers[action.productId],
            ...action.patch,
          },
        },
      };
    case 'ADD_REFILL_REQUEST':
      return {
        ...state,
        refillRequests: [action.request, ...state.refillRequests].slice(0, 6),
        refillQueuePos: action.queuePos ?? state.refillQueuePos,
      };
    case 'UPDATE_REFILL_REQUEST':
      return {
        ...state,
        refillRequests: state.refillRequests.map((r) =>
          r.id === action.id ? { ...r, status: action.status } : r
        ),
      };
    case 'CANCEL_REFILL_REQUEST':
      return {
        ...state,
        refillRequests: state.refillRequests.filter((r) => r.id !== action.id),
      };
    case 'ADD_EXTRA_FEE': {
      if (state.extraFees.some((f) => f.id === action.fee.id)) return state;
      return { ...state, extraFees: [...state.extraFees, action.fee] };
    }
    case 'CHALLENGE_FEE':
      return {
        ...state,
        extraFees: state.extraFees.map((f) =>
          f.id === action.id ? { ...f, challenged: true } : f
        ),
      };
    case 'APPLY_FAKE_DISCOUNT':
      return { ...state, fakeDiscountApplied: true };
    case 'SIGN_PROTECTION':
      return { ...state, protectionSigned: true, insuranceTier: 'premium' };
    case 'FILE_COMPLAINT':
      return {
        ...state,
        complaintsFiled: [...state.complaintsFiled, action.complaint],
      };
    case 'UNLOCK_INVENTORY':
      return { ...state, inventoryUnlocked: true };
    case 'SET_INVENTORY_MODAL':
      return { ...state, showInventoryModal: action.open };
    case 'START_ORDER':
      return {
        ...state,
        orderStatus: 'Picked up by Bingle',
        deliveryProgress: 65,
        startTime: state.startTime || Date.now(),
        endTime: null,
        driverPos: { x: 64, y: 48, stopId: 'home', label: 'Approaching Your Home' },
      };
    case 'UPDATE_ORDER_STATUS':
      return { ...state, orderStatus: action.status };
    case 'SET_PROGRESS':
      return { ...state, deliveryProgress: Math.max(0, Math.min(100, action.progress)) };
    case 'INCREASE_ETA':
      return {
        ...state,
        etaMinutes: Math.max(1, state.etaMinutes + action.minutes),
        etaChanges: state.etaChanges + 1,
        patienceScore: Math.max(0, state.patienceScore - 4),
      };
    case 'MOVE_DRIVER': {
      const nextHistory =
        action.stopLabel && state.routeHistory[state.routeHistory.length - 1] !== action.stopLabel
          ? [...state.routeHistory, action.stopLabel]
          : state.routeHistory;
      return {
        ...state,
        driverPos: {
          x: action.x,
          y: action.y,
          stopId: action.stopId || state.driverPos.stopId,
          label: action.label || state.driverPos.label,
        },
        routeHistory: nextHistory,
      };
    }
    case 'RECORD_RAGE_CLICK':
      return {
        ...state,
        rageClicks: state.rageClicks + (action.amount || 1),
        patienceScore: Math.max(0, state.patienceScore - 2),
      };
    case 'SET_CALL_STATUS':
      return {
        ...state,
        callStatus: action.status,
        callCount: action.increment ? state.callCount + 1 : state.callCount,
      };
    case 'INCREMENT_REMINDER':
      return { ...state, reminderCount: state.reminderCount + 1 };
    case 'INCREMENT_DELIVERY_FAILURE':
      return {
        ...state,
        deliveryAttempts: state.deliveryAttempts + 1,
        orderStatus: action.status || 'DELIVERY FAILED',
        patienceScore: Math.max(0, state.patienceScore - 8),
      };
    case 'INCREMENT_SCOOTER_TAP':
      return { ...state, scooterTapCount: state.scooterTapCount + 1 };
    case 'INCREMENT_AVATAR_CLICK':
      return { ...state, avatarClicks: state.avatarClicks + 1 };
    case 'INCREMENT_LOGO_CLICK':
      return {
        ...state,
        logoClicks: state.logoClicks + 1,
        showBurnerModal: state.logoClicks + 1 >= 5 ? true : state.showBurnerModal,
      };
    case 'CLOSE_BURNER_MODAL':
      return { ...state, showBurnerModal: false };
    case 'SET_DELIVERY_PREF':
      return { ...state, deliveryPref: action.pref };
    case 'SET_TIP_AMOUNT':
      return { ...state, tipAmount: action.amount };
    case 'APPLY_COUPON':
      return {
        ...state,
        appliedCoupons: state.appliedCoupons.includes(action.code)
          ? state.appliedCoupons
          : [...state.appliedCoupons, action.code],
      };
    case 'SET_INSURANCE':
      return { ...state, insuranceTier: action.tier };
    case 'VISIT_LOCATION':
      return {
        ...state,
        visitedLocations: state.visitedLocations.includes(action.id)
          ? state.visitedLocations
          : [...state.visitedLocations, action.id],
      };
    case 'DISCOVER_CLUE':
      return {
        ...state,
        discoveredClues: state.discoveredClues.includes(action.clue)
          ? state.discoveredClues
          : [...state.discoveredClues, action.clue],
      };
    case 'DISCOVER_SECRET':
      return {
        ...state,
        discoveredSecrets: state.discoveredSecrets.includes(action.secret)
          ? state.discoveredSecrets
          : [...state.discoveredSecrets, action.secret],
      };
    case 'ADD_CHAT_MESSAGE':
      return { ...state, messages: [...state.messages, action.message] };
    case 'SET_BINGLE_TYPING':
      return { ...state, isBingleTyping: action.isTyping };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications.slice(-2), action.notification],
        notificationHistory: [action.notification, ...state.notificationHistory].slice(0, 25),
      };
    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.id),
      };
    case 'ADD_SUPPORT_MESSAGE':
      return {
        ...state,
        supportTicket: {
          ...state.supportTicket,
          messages: [...state.supportTicket.messages, action.message],
        },
      };
    case 'ESCALATE_SUPPORT':
      return {
        ...state,
        supportTicket: {
          ...state.supportTicket,
          queuePos: action.queuePos,
          assignedTo: action.assignedTo,
          resolutionMins: action.resolutionMins,
          escalations: state.supportTicket.escalations + 1,
          isCeoRevealed: action.isCeoRevealed ?? state.supportTicket.isCeoRevealed,
        },
      };
    case 'UPDATE_AUCTION':
      return { ...state, auction: { ...state.auction, ...action.patch } };
    case 'PUSH_AUCTION_BID':
      return {
        ...state,
        auction: {
          ...state.auction,
          currentBid: action.amount,
          highestBidder: action.bidder,
          bidHistory: [
            { id: `${Date.now()}-${Math.random()}`, bidder: action.bidder, amount: action.amount },
            ...state.auction.bidHistory,
          ].slice(0, 12),
        },
      };
    case 'COMPLETE_RUN':
      return {
        ...state,
        endTime: state.endTime || Date.now(),
        hasCompletedOnce: true,
        orderStatus: 'Delivered (Against Bingle’s Will)',
      };
    case 'RESET_RUN':
      return createInitialState(
        state.hasCompletedOnce,
        action.retryUnlocked ?? state.hasRetriedAfterAuction,
        action.keepKillUnlocked ?? state.bingleKillUnlocked,
        state.hasCompletedOnce ? 2 : state.currentRun,
        state.isMuted,
        true
      );
    case 'TOGGLE_MUTE':
      return { ...state, isMuted: !state.isMuted };
    default:
      return state;
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(
    gameReducer,
    null,
    () =>
      createInitialState(
        getInitialBool(COMPLETED_STORAGE_KEY),
        getInitialBool(RETRY_UNLOCKED_KEY),
        getInitialBool(KILL_UNLOCKED_KEY),
        1,
        false,
        false
      )
  );

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Keep store state in memory for the current session so reloading starts fresh.

  // Central stock countdown ticker (1s)
  useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: 'TICK_STOCK_TIMERS' });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const timersRef = useRef([]);
  const lastTrollByProductRef = useRef({});

  const scheduleTimer = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  useEffect(() => {
    const handleResize = () => {
      dispatch({ type: 'SET_IS_MOBILE', isMobile: detectMobileViewport() });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setSoundMuted(state.isMuted);
  }, [state.isMuted]);

  useEffect(() => {
    if (state.stage === 'SECRET_TRAP' || state.stage === 'OUTRO') {
      stopRingtone();
    }
  }, [state.stage]);

  useEffect(() => {
    const handleVisibility = () => {
      const s = stateRef.current.stage;
      const isActive = s !== 'STOREFRONT' && s !== 'OUTRO';
      document.title = document.hidden && isActive ? AWAY_TITLE : DEFAULT_TITLE;
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.title = DEFAULT_TITLE;
    };
  }, [state.stage]);

  const showToast = useCallback(
    (text, tone = 'warning') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      dispatch({
        type: 'ADD_NOTIFICATION',
        notification: { id, text, tone, time: formatTimeNow() },
      });
      scheduleTimer(() => {
        dispatch({ type: 'DISMISS_NOTIFICATION', id });
      }, 3400);
    },
    [scheduleTimer]
  );

  useEffect(() => {
    if (!state.isMobile && state.mobileIntroDone) {
      const t1 = scheduleTimer(() => {
        showToast('Finally. Someone with a proper screen.', 'info');
        dispatch({
          type: 'UNLOCK_ACHIEVEMENT',
          achievement: {
            id: 'desktop_supremacy',
            title: 'Desktop Supremacy',
            desc: 'Opened SleighDash on a functioning laptop.',
          },
        });
      }, 900);
      const t2 = scheduleTimer(() => {
        showToast("Welcome to SleighDash. We still won't help you.", 'warning');
      }, 3200);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, []);

  const logStoreEvent = useCallback((type, productId, action, details = '') => {
    dispatch({
      type: 'LOG_STORE_EVENT',
      event: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatTimeNow(),
        type,
        productId,
        action,
        details,
      },
    });
  }, []);

  const unlockAchievement = useCallback(
    (id, title, desc) => {
      if (stateRef.current.achievements.some((a) => a.id === id)) return;
      dispatch({ type: 'UNLOCK_ACHIEVEMENT', achievement: { id, title, desc } });
      playDing();
      showToast(`🏆 Achievement Unlocked: ${title}`, 'info');
    },
    [showToast]
  );

  const sendBingleMessage = useCallback(
    (text, delayMs = 600) => {
      dispatch({ type: 'SET_BINGLE_TYPING', isTyping: true });
      return new Promise((resolve) => {
        scheduleTimer(() => {
          dispatch({ type: 'SET_BINGLE_TYPING', isTyping: false });
          const msg = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            sender: 'bingle',
            text,
            timestamp: formatTimeNow(),
          };
          dispatch({ type: 'ADD_CHAT_MESSAGE', message: msg });
          playDing();
          resolve(msg);
        }, delayMs);
      });
    },
    [scheduleTimer]
  );

  const addUserChatMessage = useCallback((text) => {
    const msg = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender: 'user',
      text,
      timestamp: formatTimeNow(),
    };
    dispatch({ type: 'ADD_CHAT_MESSAGE', message: msg });
    return msg;
  }, []);

  const recordRageClick = useCallback(
    (amount = 1) => {
      dispatch({ type: 'RECORD_RAGE_CLICK', amount });
      const next = stateRef.current.rageClicks + amount;
      if (next === 5) showToast('Are you okay?', 'warning');
      if (next === 10) showToast('Bro, it is not going to change.', 'warning');
      if (next === 20) {
        showToast('BINGLE HAS NOTICED YOU.', 'danger');
        unlockAchievement(
          'certified_rage_clicker',
          'Certified Rage Clicker',
          'Clicked 20+ times in rage.'
        );
      }
    },
    [showToast, unlockAchievement]
  );

  const increaseETA = useCallback((minutes) => {
    dispatch({ type: 'INCREASE_ETA', minutes });
  }, []);

  const moveDriver = useCallback((x, y, stopId, label, stopLabel) => {
    dispatch({ type: 'MOVE_DRIVER', x, y, stopId, label, stopLabel });
  }, []);

  const updateOrderStatus = useCallback((status) => {
    dispatch({ type: 'UPDATE_ORDER_STATUS', status });
  }, []);

  const advanceStage = useCallback((stage) => {
    dispatch({ type: 'SET_STAGE', stage });
  }, []);

  const setActiveTab = useCallback(
    (tab) => {
      dispatch({ type: 'SET_ACTIVE_TAB', tab });
      if (stateRef.current.isMobile) {
        if (tab === 'CHAT') showToast('Chat on a phone? Bro, get a bigger screen.', 'info');
        if (tab === 'AUCTION') {
          showToast(
            "You're bidding on a phone? Financial decisions are already questionable.",
            'warning'
          );
        }
        if (tab === 'SETTINGS') {
          showToast('Settings are easier to find on a real computer.', 'info');
        }
      }
      if (tab === 'AUCTION') {
        unlockAchievement(
          'auction_addict',
          'Auction Addict',
          'Entered CEO Bingle’s Live Ransom Auction.'
        );
      }
    },
    [showToast, unlockAchievement]
  );

  const discoverClue = useCallback((clue) => {
    dispatch({ type: 'DISCOVER_CLUE', clue });
  }, []);

  const discoverSecret = useCallback(
    (secret, label) => {
      if (!stateRef.current.discoveredSecrets.includes(secret)) {
        dispatch({ type: 'DISCOVER_SECRET', secret });
        if (label) {
          showToast(`🔓 Secret Discovered: ${label}`, 'info');
        }
      }
    },
    [showToast]
  );

  // Check & escalate Minimum Order Threshold deterministically
  const checkThresholdEscalation = useCallback(
    (nextSubtotal) => {
      const s = stateRef.current;
      if (s.thresholdFrozen || s.thresholdEscalations >= 2) return;
      if (nextSubtotal >= s.minOrderThreshold - 150 && s.thresholdEscalations === 0) {
        dispatch({ type: 'SET_THRESHOLD', threshold: 999, incrementEscalation: true });
        logStoreEvent(
          'THRESHOLD_INCREASED',
          null,
          'Minimum order escalated to ₹999',
          'Inflation. Even Christmas has expenses.'
        );
        showToast('Congratulations! Your minimum order requirement is now ₹999.', 'warning');
        sendBingleMessage('Inflation. Even Christmas has expenses.', 450);
      } else if (nextSubtotal >= s.minOrderThreshold && s.thresholdEscalations === 1) {
        dispatch({ type: 'SET_THRESHOLD', threshold: 1199, incrementEscalation: true });
        logStoreEvent(
          'THRESHOLD_INCREASED',
          null,
          'Minimum order escalated to ₹1,199',
          'Seasonal elf surcharge.'
        );
        showToast('Minimum order updated to ₹1,199 due to holiday demand.', 'warning');
      }
    },
    [logStoreEvent, sendBingleMessage, showToast]
  );

  const reserveBeforeRefill = useCallback(
    (product) => {
      recordRageClick(1);
      dispatch({ type: 'INC_STORE_STAT', key: 'reserveAttempts' });
      const info = stateRef.current.stockTimers[product.id];
      if (!info) return;

      const clicks = info.reserveClicks + 1;
      if (clicks === 1) {
        playError();
        dispatch({
          type: 'UPDATE_STOCK_TIMER',
          productId: product.id,
          patch: { seconds: info.seconds + 10, reserveClicks: clicks },
        });
        logStoreEvent('STOCK_RESERVED', product.id, 'Reserve attempted (+10s)');
        showToast('OH? YOU WANT IT BEFORE EVERYONE ELSE? (+10s)', 'warning');
        sendBingleMessage('OH? YOU WANT IT BEFORE EVERYONE ELSE?', 400);
      } else if (clicks === 2) {
        playError();
        dispatch({
          type: 'UPDATE_STOCK_TIMER',
          productId: product.id,
          patch: { seconds: info.seconds + 10, reserveClicks: clicks },
        });
        showToast('Stop touching the stock counter. (+10s)', 'danger');
        sendBingleMessage('Stop touching the stock counter.', 400);
      } else {
        // Fairness rule: on 3rd click, grant immediate refill!
        playDing();
        dispatch({
          type: 'UPDATE_STOCK_TIMER',
          productId: product.id,
          patch: { stock: 3, seconds: 45, reserveClicks: 0 },
        });
        logStoreEvent('STOCK_REFILLED', product.id, 'Stock refilled after persistence');
        showToast(`${product.name} restocked! (3 available)`, 'info');
      }
    },
    [logStoreEvent, recordRageClick, sendBingleMessage, showToast]
  );

  const requestQuickRefill = useCallback(
    (product) => {
      recordRageClick(1);
      dispatch({ type: 'INC_STORE_STAT', key: 'refillRequests' });
      const count = stateRef.current.storeStats.refillRequests + 1;
      const queuePos = count > 2 ? 47 : count;
      const reqId = `req-${Date.now()}`;

      dispatch({
        type: 'ADD_REFILL_REQUEST',
        request: {
          id: reqId,
          productId: product.id,
          productName: product.name,
          status: 'Request received',
        },
        queuePos,
      });
      logStoreEvent('REFILL_REQUESTED', product.id, `Refill requested (Queue #${queuePos})`);

      if (count > 2) {
        playError();
        showToast(`Queue moved backwards! You are now #47 in the refill queue.`, 'danger');
        sendBingleMessage('Bro, I am literally standing in the warehouse.', 400);
      } else {
        playDing();
        showToast('Refill request sent to warehouse.', 'info');
      }

      scheduleTimer(() => {
        dispatch({ type: 'UPDATE_REFILL_REQUEST', id: reqId, status: 'Bingle has opened your request' });
      }, 1200);
      scheduleTimer(() => {
        dispatch({
          type: 'UPDATE_REFILL_REQUEST',
          id: reqId,
          status: 'Being emotionally processed',
        });
      }, 2400);
    },
    [logStoreEvent, recordRageClick, scheduleTimer, sendBingleMessage, showToast]
  );

  const cancelRefillSkipQueue = useCallback(
    (req) => {
      playDing();
      dispatch({ type: 'CANCEL_REFILL_REQUEST', id: req.id });
      dispatch({
        type: 'UPDATE_STOCK_TIMER',
        productId: req.productId,
        patch: { stock: 4, seconds: 45 },
      });
      discoverSecret('refill_skip_loophole', 'Refill Queue Skip Loophole');
      logStoreEvent('STOCK_REFILLED', req.productId, 'Skipped queue via cancel loophole');
      showToast('Loophole! Canceling skipped the queue and restocked the item!', 'info');
    },
    [discoverSecret, logStoreEvent, showToast]
  );

  // Connected Cart Sabotage Engine
  const addToCartWithSabotage = useCallback(
    (product, selectedVariant = null) => {
      playDing();
      const chosenPrice = selectedVariant ? selectedVariant.price : product.price;
      const chosenLabel = selectedVariant ? selectedVariant.label : null;

      const prevProductAdds = stateRef.current.storeStats.productAddCounts?.[product.id] || 0;
      const addNum = prevProductAdds + 1;

      dispatch({
        type: 'ADD_TO_CART',
        product,
        variantId: selectedVariant?.id,
        variantLabel: chosenLabel,
        price: chosenPrice,
      });
      logStoreEvent('PRODUCT_ADDED', product.id, `Added ${product.name}`, chosenLabel || '');

      if (stateRef.current.cartLocked && product.sabotageType !== 'none') {
        showToast(`Added ${product.name} (protected by Cart Lock 🔒)`, 'info');
        return;
      }

      const behaviour = PRODUCT_BEHAVIOURS[product.id];

      // On repeat clicks of an already-added product (after its signature first/second event),
      // pick a randomized, non-repeating troll so every click feels alive & unpredictable!
      const shouldRandomizeRepeat =
        addNum >= 2 &&
        product.id !== 'greeting' &&
        !(behaviour?.kind === 'progressive_eat' && addNum <= 3);

      if (shouldRandomizeRepeat) {
        const lastId = lastTrollByProductRef.current[product.id];
        const candidates = EXTRA_RANDOM_TROLLS.filter((t) => t.id !== lastId);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        lastTrollByProductRef.current[product.id] = pick.id;

        showToast(`Added ${product.name}...`, 'info');
        scheduleTimer(() => {
          if (pick.type === 'sub') {
            playError();
            dispatch({
              type: 'SABOTAGE_CART_ITEM',
              productId: product.id,
              itemState: 'Substituted',
              replacedWith: pick.replacedWith,
              condition: pick.condition,
              sabotageNote: 'Randomized Bingle substitution — reject in Cart!',
            });
            logStoreEvent('PRODUCT_SUBSTITUTED', product.id, pick.condition);
            showToast(pick.toast, 'warning');
          } else if (pick.type === 'fee') {
            playError();
            dispatch({
              type: 'ADD_EXTRA_FEE',
              fee: {
                id: `${pick.fee.id}_${Date.now()}`,
                label: pick.fee.label,
                amount: pick.fee.amount,
                challenged: false,
              },
            });
            logStoreEvent('FEE_ADDED', product.id, pick.fee.label);
            showToast(pick.toast, 'danger');
          } else if (pick.type === 'steal') {
            playError();
            dispatch({
              type: 'SABOTAGE_CART_ITEM',
              productId: product.id,
              itemState: 'Stolen',
              condition: 'Confiscated by Bingle on repeat click',
              sabotageNote: 'Check Bingle’s Private Storage!',
            });
            dispatch({
              type: 'ADD_BINGLE_INVENTORY',
              item: {
                id: `${product.id}_${Date.now()}`,
                name: product.name,
                price: chosenPrice,
                emoji: product.emoji,
                reason: pick.reason,
              },
            });
            logStoreEvent('PRODUCT_STOLEN', product.id, pick.reason);
            showToast(pick.toast, 'danger');
          } else if (pick.type === 'qty_double') {
            playError();
            dispatch({
              type: 'SABOTAGE_CART_ITEM',
              productId: product.id,
              itemState: 'Being processed',
              qty: addNum + 1,
              condition: pick.condition,
              sabotageNote: 'Quantity boosted without permission.',
            });
            showToast(pick.toast, 'warning');
          } else {
            showToast(pick.toast, 'info');
          }
          sendBingleMessage(pick.bingle, 400);
        }, 700);
        return;
      }

      if (!behaviour || behaviour.kind === 'normal') {
        showToast(behaviour?.firstMessage || `Added ${product.name} successfully!`, 'info');
        return;
      }

      if (behaviour.kind === 'progressive_eat') {
        const stageIdx = Math.min(addNum - 1, behaviour.stages.length - 1);
        const s = behaviour.stages[stageIdx];
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: s.mood });
        if (!s.itemState) {
          showToast(s.toast, stageIdx === 0 ? 'info' : 'warning');
          sendBingleMessage(s.bingleLine, 450);
          return;
        }
        scheduleTimer(() => {
          playError();
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: s.itemState,
            condition: s.condition,
            sabotageNote: s.sabotageNote,
          });
          dispatch({
            type: 'ADD_BINGLE_INVENTORY',
            item: {
              id: `${product.id}_slice`,
              name: product.name,
              price: chosenPrice,
              emoji: product.emoji,
              reason: s.inventoryReason,
            },
          });
          logStoreEvent(s.eventType, product.id, `Bingle tasted ${product.name}`);
          showToast(s.toast, 'warning');
          sendBingleMessage(s.bingleLine, 450);
        }, s.delayMs);
        return;
      }

      showToast(`Added ${product.name} successfully!`, 'info');

      if (behaviour.kind === 'steal_to_inventory') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          playError();
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          dispatch({
            type: 'ADD_BINGLE_INVENTORY',
            item: {
              id: product.id,
              name: product.name,
              price: chosenPrice,
              emoji: product.emoji,
              reason: behaviour.inventoryReason,
            },
          });
          logStoreEvent(behaviour.eventType, product.id, `Bingle stole ${product.name}`);
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'clue_reveal') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          discoverClue(behaviour.clueId);
          discoverSecret(behaviour.secretId, behaviour.secretTitle);
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'limited_refill' || behaviour.kind === 'mystery_unopened') {
        scheduleTimer(() => {
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'qty_tamper') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          playError();
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            qty: behaviour.newQty,
            replacedWith: behaviour.replacedWith,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          logStoreEvent(behaviour.eventType, product.id, 'Hot Chocolate qty tampered');
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'substitute_inferior') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            replacedWith: behaviour.replacedWith,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          logStoreEvent(behaviour.eventType, product.id, `Substituted ${product.name}`);
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'reserve_self') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          playError();
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          dispatch({
            type: 'ADD_BINGLE_INVENTORY',
            item: {
              id: product.id,
              name: product.name,
              price: chosenPrice,
              emoji: product.emoji,
              reason: behaviour.inventoryReason,
            },
          });
          logStoreEvent(behaviour.eventType, product.id, `${product.name} reserved for Bingle`);
          showToast(behaviour.toast, 'danger');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'santa_reclaim') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'individual_piece_fee') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          playError();
          dispatch({
            type: 'ADD_EXTRA_FEE',
            fee: { ...behaviour.fee, challenged: false },
          });
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          logStoreEvent(behaviour.eventType, product.id, 'Individual candy cane fee added');
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'matcha_detour') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          increaseETA(behaviour.etaAdd);
          moveDriver(16, 74, 'matcha', 'Detouring for Matcha', 'North Pole Matcha Shop');
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 400);
        }, behaviour.delayMs);
      } else if (behaviour.kind === 'inspect_damage') {
        dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: behaviour.mood });
        scheduleTimer(() => {
          dispatch({
            type: 'SABOTAGE_CART_ITEM',
            productId: product.id,
            itemState: behaviour.itemState,
            condition: behaviour.condition,
            sabotageNote: behaviour.sabotageNote,
          });
          showToast(behaviour.toast, 'warning');
          sendBingleMessage(behaviour.bingleLine, 450);
        }, behaviour.delayMs);
      }
    },
    [
      discoverClue,
      discoverSecret,
      increaseETA,
      logStoreEvent,
      moveDriver,
      scheduleTimer,
      sendBingleMessage,
      showToast,
    ]
  );

  const reportCartItem = useCallback(
    (itemName) => {
      recordRageClick(1);
      playError();
      dispatch({ type: 'CHANGE_BINGLE_MOOD', mood: 'Extremely Angry' });
      dispatch({ type: 'FREEZE_THRESHOLD' });
      const reply = 'Your complaint has been forwarded to the person who ate it.';
      dispatch({
        type: 'FILE_COMPLAINT',
        complaint: { id: Date.now(), item: itemName, reply },
      });
      logStoreEvent('CART_COMPLAINT', null, `Complained about ${itemName}`);
      showToast(`${reply} (Min order threshold frozen!)`, 'warning');
      sendBingleMessage('That sounds like a serious issue. Anyway, delicious.', 450);
    },
    [logStoreEvent, recordRageClick, sendBingleMessage, showToast]
  );

  const startOrder = useCallback(() => {
    if (stateRef.current.cart.length === 0) {
      const greeting = PRODUCTS.find((p) => p.id === 'greeting');
      if (greeting) dispatch({ type: 'ADD_TO_CART', product: greeting });
    }
    dispatch({ type: 'START_ORDER' });
    dispatch({ type: 'SET_ACTIVE_TAB', tab: 'DELIVERY' });
    sendBingleMessage('picked up your order. heading to u now 🛵', 650);
  }, [sendBingleMessage]);

  const triggerDeliveryFailure = useCallback((reasonStatus = 'DELIVERY FAILED') => {
    playError();
    dispatch({ type: 'INCREMENT_DELIVERY_FAILURE', status: reasonStatus });
  }, []);

  const completeRun = useCallback(() => {
    dispatch({ type: 'COMPLETE_RUN' });
    try {
      localStorage.setItem(COMPLETED_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const resetRun = useCallback(() => {
    clearAllTimers();
    stopRingtone();
    resetBingleBrain();
    try {
      localStorage.removeItem(STORE_PERSIST_KEY);
    } catch {
      // Ignore
    }
    dispatch({ type: 'RESET_RUN' });
  }, [clearAllTimers]);

  const retryFromAuctionLoss = useCallback(() => {
    clearAllTimers();
    stopRingtone();
    resetBingleBrain();
    try {
      localStorage.removeItem(STORE_PERSIST_KEY);
      localStorage.setItem(RETRY_UNLOCKED_KEY, 'true');
    } catch {
      // Ignore
    }
    dispatch({ type: 'SET_RETRY_UNLOCKED' });
    dispatch({ type: 'RESET_RUN', retryUnlocked: true });
    showToast('Returned to Store! Keep an eye on Santa’s sleigh now...', 'info');
  }, [clearAllTimers, showToast]);

  const armBingleKillSwitch = useCallback(() => {
    try {
      localStorage.setItem(KILL_UNLOCKED_KEY, 'true');
    } catch {
      // Ignore
    }
    dispatch({ type: 'UNLOCK_BINGLE_KILL' });
  }, []);

  const handleBingleKillTap = useCallback(() => {
    if (!stateRef.current.bingleKillUnlocked) {
      // Not clickable on first-time opener!
      return false;
    }
    const nextTap = stateRef.current.bingleTapCount + 1;
    dispatch({ type: 'INC_BINGLE_TAP' });

    if (nextTap === 1) {
      playError();
      sendBingleMessage('...', 300);
      showToast('Bingle flinched... (1/3)', 'warning');
    } else if (nextTap === 2) {
      playError();
      dispatch({ type: 'SET_RED_VIGNETTE', show: true });
      sendBingleMessage('wait... stop clicking me.', 300);
      showToast('One more tap to finish Bingle... (2/3)', 'danger');
    } else if (nextTap >= 3) {
      dispatch({ type: 'SET_RED_VIGNETTE', show: false });
      dispatch({ type: 'SET_STAGE', stage: 'SECRET_TRAP' });
    }
    return true;
  }, [sendBingleMessage, showToast]);

  const toggleRealMute = useCallback(() => {
    dispatch({ type: 'TOGGLE_MUTE' });
  }, []);

  const value = {
    state,
    stateRef,
    dispatch,
    mapLocations: MAP_LOCATIONS,
    showToast,
    logStoreEvent,
    sendBingleMessage,
    addUserChatMessage,
    recordRageClick,
    unlockAchievement,
    setActiveTab,
    increaseETA,
    moveDriver,
    updateOrderStatus,
    advanceStage,
    discoverClue,
    discoverSecret,
    checkThresholdEscalation,
    reserveBeforeRefill,
    requestQuickRefill,
    cancelRefillSkipQueue,
    addToCartWithSabotage,
    reportCartItem,
    startOrder,
    triggerDeliveryFailure,
    completeRun,
    resetRun,
    retryFromAuctionLoss,
    armBingleKillSwitch,
    handleBingleKillTap,
    toggleRealMute,
    scheduleTimer,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within a GameProvider');
  return ctx;
}
