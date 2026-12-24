export const PRODUCT_CATEGORIES = [
  'All',
  'Christmas Food',
  'Gifts',
  'Decorations',
  'Santa Specials',
  'Mystery Boxes',
  'Premium Christmas Collection',
  "Bingle's Personal Recommendations",
];

export const BASE_PRODUCTS = [
  {
    id: 'greeting',
    name: 'Genuine Christmas Greeting',
    category: 'Santa Specials',
    price: 0,
    rating: 4.9,
    emoji: '🎄',
    badge: 'Bestseller',
    stock: 99,
    description: 'Your original order. Two heartfelt words delivered with festive cheer.',
    warning: null,
    sabotageType: 'none',
    interactiveAction: 'Inspect Greeting Draft',
    interactiveResult: 'Draft says: "Merry Christmas!" — Bingle scribbled "k" in the margin.',
    reviews: ['5★ "Took 45 mins for 2 words." — Grinch_69'],
  },
  {
    id: 'cake',
    name: 'Christmas Chocolate Cake',
    category: 'Christmas Food',
    price: 249,
    rating: 4.8,
    emoji: '🍰',
    badge: 'Freshly Baked',
    stock: 5,
    description: 'Triple-layer dark chocolate fudge cake with festive holly frosting.',
    warning: "No guarantee Bingle won't eat the frosting.",
    sabotageType: 'eat_slice',
    variants: [
      { id: 'normal', label: 'Normal Cake', price: 249 },
      { id: 'extra_choco', label: 'Extra Chocolate', price: 289 },
      { id: 'santa_approved', label: 'Santa-Approved Cake', price: 329 },
      { id: 'bingle_pick', label: "Bingle's Personal Selection", price: 369 },
    ],
    interactiveAction: 'Inspect Frosting',
    interactiveResult: 'There is a suspicious elf-sized finger scoop missing from the corner.',
    reviews: ['4★ "Arrived with 1 slice missing. Bingle blamed gravity."'],
  },
  {
    id: 'cookies',
    name: "Santa's Cookies",
    category: 'Christmas Food',
    price: 99,
    rating: 4.9,
    emoji: '🍪',
    badge: 'Limited Stock',
    stock: 3,
    hasStockCountdown: true,
    description: 'Handmade chocolate chip cookies baked in the North Pole ovens.',
    warning: 'Bingle has already inspected the quality.',
    sabotageType: 'quantity_misunderstanding',
    interactiveAction: 'Inspect Stock History',
    interactiveResult: 'Stock Log: -2 taken by Bingle for "quality testing", -1 by Santa.',
    reviews: ['1★ "1 cookie requested, 1 dozen emotional complications added."'],
  },
  {
    id: 'gingerbread',
    name: 'Gingerbread House',
    category: 'Christmas Food',
    price: 199,
    rating: 4.5,
    emoji: '🏠',
    badge: 'Overpriced',
    stock: 3,
    hasStockCountdown: true,
    description: 'Hand-assembled gingerbread cottage with peppermint roof tiles.',
    warning: 'Limited stock — Bingle has his eye on the last one.',
    sabotageType: 'eat_slice',
    interactiveAction: 'Inspect Roof',
    interactiveResult: 'Half the icing shingles are already missing.',
    reviews: ['3★ "Unfurnished. Missing roof."'],
  },
  {
    id: 'tree_decor',
    name: 'Christmas Tree Decoration Set',
    category: 'Decorations',
    price: 149,
    rating: 4.6,
    emoji: '🎀',
    badge: 'Festive',
    stock: 9,
    description: 'Hand-painted glass ornaments and golden tinsel stars.',
    warning: null,
    sabotageType: 'substitute_decor',
    interactiveAction: 'Check Box Weight',
    interactiveResult: 'Sounds intact. For now.',
    reviews: ['5★ "Surprisingly arrived unbroken."'],
  },
  {
    id: 'snow_globe',
    name: 'Premium Snow Globe',
    category: 'Decorations',
    price: 179,
    rating: 4.7,
    emoji: '🔮',
    badge: 'Fragile',
    stock: 5,
    description: 'A delicate winter wonderland sealed in hand-blown glass.',
    warning: "Bingle's throwing accuracy not covered.",
    sabotageType: 'substitute_globe',
    interactiveAction: 'Shake Snow Globe',
    interactiveResult: 'The glitter swirls beautifully... right before a hairline crack appears.',
    reviews: ['1★ "Delivered via overhand throw from the street."'],
  },
  {
    id: 'reindeer_plush',
    name: 'Reindeer Plushie',
    category: 'Gifts',
    price: 229,
    rating: 4.8,
    emoji: '🦌',
    badge: 'Cute',
    stock: 7,
    description: 'Ultra-soft plush reindeer wearing a tiny SleighDash vest.',
    warning: null,
    sabotageType: 'none',
    interactiveAction: 'Squeeze Plushie',
    interactiveResult: 'Squeaks: "Bingle took my carrot budget."',
    reviews: ['5★ "My only loyal friend at SleighDash."'],
  },
  {
    id: 'hot_chocolate',
    name: 'Hot Chocolate Kit',
    category: 'Christmas Food',
    price: 129,
    rating: 4.8,
    emoji: '☕',
    badge: 'Cozy',
    stock: 8,
    description: 'Belgian dark cocoa, toasted marshmallows, and peppermint stirrers.',
    warning: 'Limited stock. Emotionally unavailable.',
    sabotageType: 'disappear',
    interactiveAction: 'Check Marshmallow Seal',
    interactiveResult: 'Marshmallow bag has already been opened and taped shut.',
    reviews: ['2★ "Marshmallows vanished before delivery."'],
  },
  {
    id: 'gift_box',
    name: 'Christmas Gift Box',
    category: 'Gifts',
    price: 349,
    rating: 4.6,
    emoji: '🎁',
    badge: 'Popular',
    stock: 6,
    description: 'A beautifully wrapped mystery holiday gift.',
    warning: 'May arrive slightly different.',
    sabotageType: 'inspect_damage',
    interactiveAction: 'Peek Inside Box',
    interactiveResult: 'Packaging damaged during "quality inspection". Tape is crooked.',
    clue: 'gift_box_inspection',
    reviews: ['3★ "Box was opened and resealed with duct tape."'],
  },
  {
    id: 'santa_hat',
    name: 'Official Santa Hat',
    category: 'Decorations',
    price: 89,
    rating: 4.5,
    emoji: '🎅',
    badge: 'Classic',
    stock: 14,
    description: 'Velvet crimson Santa hat with extra-fluffy white pom-pom.',
    warning: null,
    sabotageType: 'none',
    interactiveAction: 'Check Tag',
    interactiveResult: 'Tag says: "Dry clean only. Do not lend to elves."',
    reviews: ['4★ "Smelled faintly of iced matcha."'],
  },
  {
    id: 'mystery_gift',
    name: 'Mystery Christmas Box',
    category: 'Mystery Boxes',
    price: 159,
    rating: 4.9,
    emoji: '❓',
    badge: 'Mystery',
    stock: 4,
    isSpecialMystery: true,
    description: 'Contains a surprise festive gift.',
    warning: 'Not even the warehouse knows what is inside.',
    sabotageType: 'mystery_right',
    interactiveAction: 'Shake Mystery Box',
    interactiveResult: 'Sounds suspiciously like a single printed coupon.',
    reviews: ['2★ "Bought the right to know what was inside."'],
  },
  {
    id: 'candy_cane',
    name: 'Candy Cane Bundle',
    category: 'Christmas Food',
    price: 69,
    rating: 4.4,
    emoji: '🍬',
    badge: 'Sweet',
    stock: 12,
    description: '12 classic peppermint candy canes tied with a satin ribbon.',
    warning: 'Count may vary after Bingle’s lunch break.',
    sabotageType: 'eat_slice',
    interactiveAction: 'Count Stripes',
    interactiveResult: 'Only 9 candy canes left in a bundle of 12.',
    reviews: ['3★ "3 were pre-licked."'],
  },
  {
    id: 'christmas_lights',
    name: 'Passive-Aggressive Christmas Lights',
    category: 'Decorations',
    price: 149,
    rating: 4.6,
    emoji: '💡',
    badge: 'Moody',
    stock: 9,
    description: 'Warm fairy lights that only blink when you are trying to sleep.',
    warning: 'One bulb is permanently dead.',
    sabotageType: 'inspect_damage',
    interactiveAction: 'Test Bulbs',
    interactiveResult: 'Blinks in Morse code: "N-O R-E-F-U-N-D-S".',
    reviews: ['4★ "Judges me from the wall."'],
  },
  {
    id: 'festive_mug',
    name: 'Festive Ceramic Mug',
    category: 'Decorations',
    price: 119,
    rating: 4.7,
    emoji: '🥛',
    badge: 'Giftable',
    stock: 10,
    description: 'Heavyweight ceramic mug reading "Santa’s Favorite".',
    warning: null,
    sabotageType: 'none',
    interactiveAction: 'Check Bottom',
    interactiveResult: 'Printed underneath: "Bingle’s Favorite Actually."',
    reviews: ['5★ "Great mug, questionable delivery."'],
  },
  {
    id: 'matcha',
    name: 'North Pole Matcha',
    category: "Bingle's Personal Recommendations",
    price: 149,
    rating: 5.0,
    emoji: '🧋',
    badge: "Bingle's Pick",
    stock: 11,
    description: 'North Pole ceremonial-grade iced oat matcha.',
    warning: 'One sip may cause a 40-minute driver break.',
    sabotageType: 'matcha_detour',
    interactiveAction: 'Inspect Cup',
    interactiveResult: 'Receipt taped to the cup: Paid with SleighDash Company Card.',
    clue: 'matcha_receipt',
    reviews: ['5★ "Bingle drank mine and left a 5-star review for himself."'],
  },
  {
    id: 'mini_tree',
    name: 'Mini Christmas Tree',
    category: 'Decorations',
    price: 279,
    rating: 4.8,
    emoji: '🌲',
    badge: 'Limited Stock',
    stock: 2,
    hasStockCountdown: true,
    description: 'Tabletop pine tree pre-dusted with North Pole snow.',
    warning: 'Bingle has expressed interest in this item.',
    sabotageType: 'none',
    interactiveAction: 'Inspect Stock History',
    interactiveResult: 'Warehouse log: Bingle tried to put this in his break room.',
    reviews: ['4★ "Smells like real pine and mild chaos."'],
  },
  {
    id: 'premium_hamper',
    name: 'Premium Gift Hamper',
    category: 'Premium Christmas Collection',
    price: 449,
    rating: 4.9,
    emoji: '🧺',
    badge: 'Luxury',
    stock: 4,
    description: 'Curated basket of truffles, cocoa, candles, and festive ribbon.',
    warning: 'High-value target for warehouse management.',
    sabotageType: 'replace_prank',
    interactiveAction: 'Verify Contents',
    interactiveResult: 'Suspiciously heavy—feels like 3 potatoes inside.',
    reviews: ['1★ "Hamper replaced with crackers."'],
  },
  {
    id: 'bingle_special_box',
    name: "Bingle's Special Box",
    category: "Bingle's Personal Recommendations",
    price: 399,
    rating: 5.0,
    emoji: '👑',
    badge: 'VIP Only',
    stock: 1,
    isSpecialBingleBox: true,
    description: 'Hand-picked luxury box personally curated by Bingle.',
    warning: 'Reserved for CEO Bingle.',
    sabotageType: 'reserve_for_self',
    interactiveAction: 'Check Ownership Tag',
    interactiveResult: 'Tag reads: "PROPERTY OF CEO BINGLE — DO NOT TOUCH."',
    clue: 'bingle_box_tag',
    reviews: ['5★ "I am keeping this." — Bingle'],
  },
  {
    id: 'cheap_surprise',
    name: 'Suspiciously Cheap Christmas Surprise',
    category: 'Mystery Boxes',
    price: 19,
    rating: 3.9,
    emoji: '🧻',
    badge: 'Why So Cheap?',
    stock: 20,
    description: 'A mystery festive item for ₹19. Definitely not a scam.',
    warning: 'No refunds. No questions.',
    sabotageType: 'replace_prank',
    interactiveAction: 'Scan Barcode',
    interactiveResult: 'Scans as: "1x Signed Apology Note".',
    reviews: ['2★ "Worth about ₹2."'],
  },
  {
    id: 'backup_gift',
    name: 'Emergency Christmas Backup Gift',
    category: 'Gifts',
    price: 299,
    rating: 4.8,
    emoji: '🎗️',
    badge: 'Only 2 Left',
    stock: 2,
    hasStockCountdown: true,
    description: 'For when your original gift mysteriously disappears.',
    warning: 'May also disappear.',
    sabotageType: 'reserve_for_self',
    interactiveAction: 'Inspect Stock History',
    interactiveResult: 'Reserved for internal use by Bingle 3 times today.',
    clue: 'backup_gift_tag',
    reviews: ['1★ "Reserved by the driver before I even paid."'],
  },
];

// Deterministic PRNG (Mulberry32) so catalogue is randomized per session, NOT per render
function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getSessionSeed() {
  if (typeof window === 'undefined') return 12252026;
  try {
    const existing = sessionStorage.getItem('sleighdash_catalog_seed');
    if (existing) return Number(existing);
    const created = Math.floor(Math.random() * 1000000) + 1;
    sessionStorage.setItem('sleighdash_catalog_seed', String(created));
    return created;
  } catch {
    return 12252026;
  }
}

export function getSeededProducts(seed = getSessionSeed()) {
  const rng = mulberry32(seed);
  const all = BASE_PRODUCTS.map((p) => {
    const item = { ...p };
    // Subtle random price jitter per session on normal priced items so every session feels alive
    if (item.price > 40 && !item.variants) {
      const jitter = Math.floor((rng() - 0.5) * 4) * 10;
      item.price = Math.max(29, item.price + jitter);
    }
    return item;
  });

  // Sort cards strictly Higher price -> Lower price (while shuffling equal-price items)
  all.sort((a, b) => {
    if (b.price !== a.price) return b.price - a.price;
    return rng() - 0.5;
  });

  // Never put justFinishedTrap on the bottom 3 items so users can always satisfy the "scroll down" checkout rule
  const bottomIds = new Set(all.slice(-3).map((p) => p.id));

  // Randomly pick 3 non-critical items that look addable but say "Just finished! lol hehe 😂" when clicked!
  const trapEligible = all.filter(
    (p) =>
      !bottomIds.has(p.id) &&
      !p.hasStockCountdown &&
      !['greeting', 'cake', 'cookies', 'snow_globe', 'mystery_gift', 'hot_chocolate', 'tree_decor', 'premium_hamper', 'reindeer_plush', 'candy_cane'].includes(p.id)
  );
  for (let i = trapEligible.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [trapEligible[i], trapEligible[j]] = [trapEligible[j], trapEligible[i]];
  }
  trapEligible.slice(0, 3).forEach((p) => {
    p.justFinishedTrap = true;
  });

  return all;
}

export const PRODUCTS = getSeededProducts();
