// Non-repeating, context-aware Bingle Ragebait Engine (with optional Gemini API support if VITE_GEMINI_API_KEY is set).

const usedReplySet = new Set();

function pickFresh(pool, fallbackFactory) {
  const unused = pool.filter((line) => !usedReplySet.has(line));
  if (unused.length > 0) {
    const choice = unused[Math.floor(Math.random() * unused.length)];
    usedReplySet.add(choice);
    return choice;
  }
  if (fallbackFactory) {
    return fallbackFactory();
  }
  const choice = pool[Math.floor(Math.random() * pool.length)];
  return choice;
}

export function resetBingleBrain() {
  usedReplySet.clear();
}

const REACTION_POOLS = {
  justFinished: ({ name = 'that item' }) => [
    'just finished 1 sec ago lol hehe 😂',
    `ooh too slow bro, Bingle literally just ate the last ${name}.`,
    'sold out right as your cursor touched it 💀 skill issue.',
    `sorry buddy, ${name} just got promoted to "Bingle’s lunch".`,
    'hehehe you missed it by 0.2 seconds 😂 cry about it.',
    'warehouse check: yep, finished! (I checked by eating it)',
    'available 2 seconds ago -> emotionally unavailable now 😭',
    'bro thought he could out-click an elf in holiday mode 💀',
    `last ${name} mysteriously walked into my backpack lol.`,
    'stock status updated: 0 left, 100% gone, lol hehe.',
    'Santa reserved it, then I stole it from Santa. unlucky!',
    'clicking faster won’t un-eat it bro 😂',
    'out of stock just for you specifically.',
    'error 404: your willpower found, product missing.',
  ],
  cartLimit: ({ name = 'item', qty = 5 }) => [
    'Bro, sharing is caring.',
    `trying to hoard ${qty} of ${name}?? greedy much 💀`,
    'Bingle Anti-Scalping Act triggered: quantity locked to 1.',
    'leave some Christmas for the rest of the North Pole bro.',
    'max 1 per impatient customer. house rules 💅',
    'you don’t need that many, you’re barely getting 1 delivered.',
    'qty capped at 1 because my scooter basket is tiny.',
    'nice try building an army of items. back to 1 you go!',
    'elf union policy: 1 item max before Bingle gets annoyed.',
    'quantity nerfed by holiday balance patch.',
  ],
  feeChallenge: ({ label = 'Fee', amount = 29 }) => [
    'Fine. Denied anyway, and adding another tax for arguing.',
    `you challenged "${label}" (₹${amount})? brave. still rejected.`,
    'legal team (also Bingle) reviewed your dispute and laughed.',
    'dispute filed in the fireplace 🔥 fee stays.',
    'oh you don’t like fees? wait till I add a Breathing Air Surcharge.',
    'every time you click Challenge, an accountant elf giggles.',
    `challenging ₹${amount} on Christmas Eve is crazy behavior 💀`,
    'fee upheld under Section 12.25: "Bingle wants iced matcha".',
    'bold move disputing a charge with the guy holding your snacks.',
    'your dispute has been upgraded to an Emotional Damage Tax.',
    'denied!! next click doubles the packaging fee.',
    'bro really brought lawyer energy to a ₹0 greeting app 😭',
  ],
  promo: () => [
    'enjoy your 90% off bro, delivery just got 90% more expensive 💀',
    'congrats on the huge discount!! (check the shipping fees lol)',
    'promo accepted! subtracting from subtotal, adding to my pocket.',
    '90% OFF applied!! math is Bingle’s passion 🧮',
    'discount worked! unfortunately North Pole toll taxes surged 900%.',
    'bro thought he hacked capitalism with a coupon code 😭',
    'savings unlocked: ₹100. convenience tax unlocked: ₹199.',
    'Santa’s accountant is crying tears of joy at that math.',
  ],
  cakeReplace: () => [
    'fine, here is a fresh cake. stop crying.',
    'swapped your half-eaten cake for a 90%-intact cake 💅',
    'replaced! I promise I only sniffed this one.',
    'fresh slice deployed. keep blinking and I’ll bite it again.',
    'okay okay I glued the frosting back on, happy now?',
    'replaced with a brand-new cake (minus one sneaky quality bite).',
    'fine!! take another cake. my tummy hurts anyway.',
    'replacement issued. emotional attachment to the old cake: unresolved.',
  ],
  complain: ({ name = 'item' }) => [
    'That sounds like a serious issue. Anyway, delicious.',
    `complaint noted about ${name}. filed under "not my problem" 🗑️`,
    'oh no! anyway, what were we talking about?',
    'your complaint scored 2/10 for originality.',
    'thank you for the feedback, Bingle gives zero refunds.',
    `complaining about ${name} added +2 mins to your delivery karma.`,
    'I forwarded your complaint to my lunchbox.',
    'bro really hit Complain like customer care isn’t also me 💀',
    'noted with tears of laughter 😂',
    'keep complaining, it fuels my scooter.',
  ],
  checkoutThresholdFail: ({ needed = 100 }) => [
    'minimum threshold not fulfilled bro 💀 wiping your cart so you can think about your life choices',
    `only ₹${needed} short and you STILL hit Place Order?? cart deleted.`,
    'checkout failed! emptying your whole basket out of pure pettiness 😭',
    'did you think I wouldn’t notice the missing rupees?? try again!',
    'BOOM cart reset!! rule #1: always read the moving minimum.',
    'insufficient holiday spirit detected. cart cleared for your own good.',
    'math ain’t mathing bro. starting over from zero 💀',
    'oops, slippery fingers! dropped your entire cart down the chimney.',
  ],
  checkoutSpamFail: () => [
    'bro really spammed 1 item to cheat the threshold 💀 explore more items!',
    'nice try buying duplicates to skip browsing!! cart wiped 😂',
    'variety is the spice of Christmas, stop spamming one card!',
    'anti-cheese detector caught you duplicating items 😭 start over!',
    'you thought spamming 1 product would fool CEO Bingle? lol.',
    '3 different items minimum bro, this isn’t a wholesale warehouse.',
  ],
  checkoutScrollFail: () => [
    'scroll down lazy!! pick at least 1 item from the bottom of the page 😭',
    'my designer placed items at the bottom for a reason!! cart wiped 💀',
    'bro stopped scrolling after row 1 😂 go check the bottom shelf!',
    'top-of-page shopper detected. go look down too!',
    'scroll wheel broken or just lazy? grab a bottom-row item first!',
    'justice for the bottom 3 products!! cart cleared until you scroll down.',
  ],
  checkoutEscalation: ({ nextMin = 999 }) => [
    `Wait. We forgot the Christmas handling requirement. New minimum: ₹${nextMin}.`,
    `plot twist: inflation just jumped at checkout! new minimum ₹${nextMin} 💸`,
    `almost had it!! unfortunately Bingle needs ₹${nextMin} worth of vibes now.`,
    `minimum threshold evolved into ₹${nextMin}! keep shopping buddy 😂`,
    `so close!! new North Pole minimum is ₹${nextMin} starting 1 second ago.`,
  ],
  tipZero: () => [
    '₹0 tip?? yeah your order is going in the trunk.',
    'zero rupees tip... cool cool, dropping your parcel from the sleigh.',
    'no tip? okay, delivering at 0.5 km/h.',
    '₹0 tip locked in! shaking your snow globe extra hard now.',
    'tip = ₹0. effort = ₹0. math checks out 💀',
    'not even ₹10?? bro is stingier than Scrooge.',
    'bold move tipping ₹0 to the guy holding your Christmas hostage.',
    '₹0 tip noted. parking near a muddy puddle now.',
  ],
  tipPaid: ({ amount = 10 }) => [
    `thanks for the ₹${amount} tip! still delaying by 1 min though 💀`,
    `ooh ₹${amount}!! buying 1/4th of an iced matcha with this.`,
    `received ₹${amount}! Bingle’s respect rose 0.01% (still late).`,
    `bro actually tipped ₹${amount} 😭 thank u, taking a 1 min victory nap.`,
    `₹${amount} received! converting into extra scooter drift.`,
    `generous king 👑 (still delaying +1 min because I can).`,
  ],
  termsReject: () => [
    'you rejected the Terms?? +5 mins delay for legal paperwork.',
    'cannot reject Bingle’s Terms, I literally wrote them in crayon.',
    'declining Terms automatically adds +5 mins of reading detention.',
    'bold move clicking Disagree. +5 mins while I fax Santa.',
    'rejection denied! legal elves are adding +5 mins right now.',
  ],
  settingsAdmin: () => [
    'nice try. I am the admin.',
    'error 403: Bingle has root access to your browser.',
    'bro tried to turn off the main character 😭',
    'Permission Denied: Bingle disabled your Disable button.',
    'haha cute toggle. it does literally nothing.',
    'you think a little switch can fire the CEO? 💀',
    'admin override active: Bingle permanently pinned ON.',
    'Santa tried turning me off in 2022, didn’t work then either.',
  ],
  settingsChristmas: () => [
    'Cannot disable Christmas. Santa has already been alerted.',
    'bro tried to cancel Christmas in Settings 💀',
    'nice try Grinch, Christmas toggle is superglued ON.',
    'holiday cheer is mandatory until December 26.',
  ],
  settingsRage: ({ nextOn = true }) => [
    nextOn ? 'Rage Mode ON 🔥 doubling Bingle’s sarcasm.' : 'turning Rage Mode off won’t calm Bingle down lol.',
    'toggling Rage Mode just makes me funnier and more annoying.',
    'Rage Mode calibrated to MAXIMUM PETTINESS.',
  ],
  exploreWorkplace: () => [
    'bro why are you investigating my workplace 😭',
    'stop snooping around the warehouse!! mind your business!',
    'do you have a warrant for this North Pole audit??',
    'every clue you inspect makes me nervous... stop clicking buildings.',
    'hey!! visitors aren’t allowed past the matcha machine.',
  ],
  privateStorage: () => [
    'WAIT DO NOT OPEN MY PRIVATE STORAGE!!',
    'HEY THAT IS MY PERSONAL STASH OF STOLEN SNACKS 😭',
    'WHO GAVE YOU THE KEY TO PRIVATE STORAGE?!',
    'close that door immediately, those cookies are for "tax purposes"!',
  ],
  stockTouch: () => [
    'Stop touching the stock counter.',
    'hands off the timer bro, pressing it adds +10s 💀',
    'every poke stresses out the warehouse elves (+10s).',
    'stop poking the clock, I’m drinking my matcha!',
    'keep tapping that timer and I’ll reset it to 99 minutes.',
  ],
  stockReserve: () => [
    'OH? YOU WANT IT BEFORE EVERYONE ELSE? (+10s)',
    'nice try sniping the last one!! timer extended 😂',
    'wait your turn buddy, Bingle gets first dibs.',
    'trying to reserve limited stock just gave me +10s more snack time.',
  ],
  warehouseRefill: () => [
    'Bro, I am literally standing in the warehouse.',
    'refill request received! pushed you back to #47 in line lol.',
    'someone with SleighDash Gold cut in front of you 😭',
    'your refill ticket is currently behind 46 reindeer.',
  ],
  auctionSpam: ({ count = 5 }) => [
    'bro is spamming bids on his own ₹0 greeting 😭',
    `${count} clicks already?? relax, it’s two words on a card 💀`,
    'your wallet is screaming right now, keep clicking!!',
    'CEO Bingle loves watching desperate bidding wars 👑',
    'faster!! Grinch_69 is getting scared (not really).',
  ],
  auctionNeg: () => [
    'bro tried to bid negative rupees 💀',
    'nice math hack attempt!! fined ₹50 for vibes crime.',
    'did you just try to make ME pay YOU at my own auction??',
    'negative bid blocked by North Pole Central Bank.',
  ],
  auctionZero: () => [
    '₹0 bid rejected: this is a premium hostage situation.',
    'trying to bid ₹0 in an auction?? go bid ₹0 on Blinkit 😂',
    'zero rupees doesn’t even buy Bingle a straw for his matcha.',
  ],
  auctionAllIn: () => [
    'bro tried to go ALL IN with ₹0 in his account 💀',
    'ALL IN on a free greeting?? historic level of desperation.',
    'checking your balance... ₹0.02 and pure audacity 😭',
  ],
  auctionGrinch: () => [
    'LMAOOO bro almost gave his Christmas to Grinch_69 💀',
    'WAIT DID YOU ACTUALLY CLICK GIVE TO GRINCH?!',
    'Grinch_69 says thanks for the free holiday cheer 😂',
    'why would you press the giant red self-sabotage button 😭',
  ],
  auctionHostReply: () => [
    'noted and ignored. keep bidding.',
    'message read at 11:59 PM. no mercy.',
    'stop sliding into the auctioneer’s DMs and raise your bid 👑',
    'complaining to the host? adding a ₹15 Chatting Fee.',
    'cry louder, the other bots love it.',
  ],
  auctionCallDecline: () => [
    'oh so we declining the CEO now?? +5s.',
    'declined my call?! adding 5 more seconds of pain.',
    'rude!! hanging up on CEO Bingle extends the auction.',
  ],
  auctionCallIgnore: () => [
    'ignored my call = +₹30 disrespect fee.',
    'ghosted the CEO mid-auction?? that costs ₹30 buddy.',
    'no answer?! enjoy the ₹30 Ignore Surcharge.',
  ],
  auctionCallAccept: () => [
    'good talk. back to the auction.',
    'thanks for picking up! (I only called to waste 3 seconds of your time)',
    'appreciate the voice chat, now go outbid Grinch_69.',
  ],
  chatSmug: () => [
    'aww thank you!! screenshot taken 📸',
    'finally someone appreciates my comedy and work ethic 😌',
    'facts. adding that to my CEO bio.',
    'printing this compliment and framing it next to my matcha.',
    'say it louder so Santa in the back can hear!! 👑',
    'valid opinion. still delaying your order by 2 mins though.',
    'love the energy! maybe I’ll deliver half a cookie.',
    '10/10 customer review. sending to HR (also me).',
  ],
  chatScold: () => [
    'why u trying bro?? u have sample questions right there 😭',
    'bro still typing custom paragraphs when the sample buttons are right above 💀',
    'I literally gave u sample questions, stop freelancing in my chat.',
    'free-text typing disabled in Bingle’s heart. click a chip buddy.',
    'typed all that from scratch just to get roasted anyway.',
    'why use your keyboard when I already put buttons for you?',
    'novel detected, attention span = 0. use the suggested prompts!',
    'stop freestyling complaints!! pick one of my pre-approved cries.',
  ],
  refundReject: () => [
    'Refund denied: ₹0 divided by Bingle’s patience = still ₹0.',
    'you really asked for a refund on a free Christmas greeting??',
    'Refund Department closed for matcha break until Jan 2027.',
    'approved in my dreams, rejected in reality 💀',
  ],
  complaintFiled: ({ count = 1 }) => [
    `Complaint #${count} printed directly into the North Pole shredder.`,
    `ooh complaint #${count}! putting it in my Hall of Shame trophy case.`,
    `complaint #${count} reviewed by Bingle: "L + ratio + no gift."`,
    `filed complaint #${count}! it automatically turns into a compliment on my screen.`,
  ],
};

export function getBingleReaction(type, ctx = {}) {
  const factory = REACTION_POOLS[type];
  if (!factory) {
    return generateLocalBingleReply(ctx.text || '', ctx.state || {});
  }
  const pool = factory(ctx);
  return pickFresh(pool);
}

export function generateLocalBingleReply(userText, state = {}) {
  const lower = (userText || '').toLowerCase();
  const stolen = state.bingleInventory?.[0];
  const cartItem = state.cart?.[0];
  const rage = state.rageClicks || 0;
  const eta = state.etaMinutes || 2;
  const mood = state.bingleMood || 'Unbothered';

  if (lower.includes('report')) {
    return pickFresh([
      'Report filed directly into my recycle bin 🗑️',
      'Congrats, HR is literally me. Case dismissed.',
      'I read your report. Gave myself a raise instead (+₹50).',
      'Your complaint has been printed and folded into a paper airplane.',
      'Reported to North Pole Management. Management says: skill issue.',
      `You've raged ${rage} times and still think reporting works? 💀`,
      'Ooh scary!! Let me wipe my tears with your free greeting.',
      'Just forwarded your report to Santa’s Naughty List department.',
      'Reporting the only driver in the North Pole is a bold strategy.',
      'Report received! Rewarding myself with 10 mins of extra stalling.',
      'Congratulations, your report earned you a permanent 1-star customer badge.',
    ]);
  }

  if (lower.includes('refund')) {
    return pickFresh([
      'Refund approved! ...Wait, approved by whom? Not me.',
      'Refunding 100% of ₹0 right now. Check your bank in 45 business years.',
      'You want a refund on a ₹0 greeting?? Bold.',
      'Refund request denied: Bingle already spent your vibes on iced matcha.',
      'Sure, just pay the ₹199 Refund Processing Fee first.',
      'Refund policy says no crying before Christmas.',
      'Your refund is currently stuck at 99%. Be grateful.',
      'Error 402: Cannot refund negative patience.',
      'Sent your ₹0 refund via walking turtle. ETA: July.',
      'Refund rejected because Bingle already ate the receipt.',
    ]);
  }

  if (lower.includes('food') || lower.includes('eating') || lower.includes('stolen') || lower.includes('cake') || lower.includes('cookie')) {
    return pickFresh([
      stolen
        ? `I am quality assurance. And yes, your ${stolen.name} was 10/10.`
        : 'I am legally required to taste-test for poison. You’re welcome.',
      'Bro I skipped lunch to deliver your vibes, let me live.',
      stolen
        ? `Your ${stolen.name} is safe in my stomach. Very secure.`
        : 'If you didn’t want me eating it, why did it smell so good?',
      'Calories don’t count if it’s customer property.',
      'Technically that bite was a 5% elf handling tax.',
      'Check the Live Auction if you miss your snacks that badly 💀',
      'I didn’t eat it, gravity pushed it straight into my mouth.',
      'Frosting was looking suspicious so I neutralized the threat.',
      'Consider it a mandatory donation to the North Pole Elf Relief Fund.',
    ]);
  }

  if (lower.includes('manager') || lower.includes('ceo') || lower.includes('boss')) {
    return pickFresh([
      'Plot twist: you are speaking to the CEO.',
      'I fired the old manager and promoted myself. Next question.',
      'Hold on let me put on my tiny CEO crown 👑... okay what do you want?',
      'Manager is currently sipping matcha and ignoring you.',
      'Speak to the manager? Bro I own the sleigh, the app, and your patience.',
      'Transferring you to Management... *spins around in chair* Hello, Bingle speaking.',
      'Management is unanimously in favor of annoying you further.',
      'The boss saw your chat and told me to raise your fees by ₹20.',
    ]);
  }

  if (lower.includes('cancel')) {
    return pickFresh([
      'Cancellation fee is ₹499 for wasting my emotional bandwidth.',
      'You can’t cancel me, I’m already outside eating.',
      'Cancel button is decorative, just like your ETA.',
      'Canceling will automatically donate your greeting to Grinch_69.',
      'Nice try. No escapes until Bingle feels respected.',
      'Order cancellation requires 3 handwritten apologies to Bingle.',
      'Cancel request denied — we already wrapped the air inside your box.',
    ]);
  }

  if (lower.includes('price') || lower.includes('fee') || lower.includes('expensive') || lower.includes('money')) {
    return pickFresh([
      `Market conditions bro. (${state.extraFees?.length || 1} fees and counting)`,
      'Inflation hit the North Pole hard this morning.',
      'Every time you sigh, another ₹25 handling fee spawns.',
      'If you think the fees are crazy, wait till you see the Live Auction.',
      `Bingle’s mood is currently ${mood}, which adds a 15% vibe tax.`,
      'Dynamic surge pricing: triggered because you blinked angrily.',
      'Those aren’t hidden fees, they’re surprise Christmas gifts for me 💸',
      'Price went up because the scooter needed emotional premium fuel.',
    ]);
  }

  if (lower.includes('where') || lower.includes('eta') || lower.includes('fast') || lower.includes('hurry') || lower.includes('order')) {
    return pickFresh([
      `Relax, ETA is only ${eta} mins (give or take 4 hours).`,
      'Have you tried believing in Christmas harder?',
      cartItem
        ? `Your ${cartItem.name} is currently taking a scenic detour.`
        : 'I am 2 minutes away... from starting the scooter.',
      'GPS told me to turn left so I took a nap instead.',
      'The reindeer are unionising. Delivery delayed.',
      'Every time you ask "where", I add 3 more minutes.',
      'Somewhere between the Matcha Shop and your driveway (mostly Matcha Shop).',
      'Right outside!! Wait no, that’s a pigeon.',
      'ETA is a social construct, bro.',
    ]);
  }

  return pickFresh([
    `"${userText.slice(0, 28)}"?? bro typed a whole essay for a ₹0 order 💀`,
    `Mood: ${mood}. Effort to deliver your order: 0%.`,
    `${rage} rage clicks already?? Santa is laughing from the sleigh.`,
    'k.',
    'read at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ✓✓',
    'bro is arguing with an elf on Christmas 😭',
    'typed all that just for Bingle to ignore it.',
    'interesting point. counterargument: no.',
    'your patience score is screaming right now.',
    'adding +5 mins to ETA just for that tone.',
    'seen. laughed. ignored.',
    'imagine beefing with an underpaid North Pole intern 💀',
  ]);
}

export function getDynamicCallLine(callCount) {
  return pickFresh(
    [
      "bro I'm literally driving, what do you want 😭",
      `you called ${callCount} times?? stop blowing up my scooter phone.`,
      'declined. I don’t take calls from people who tip ₹0.',
      'hello?? sorry I’m going through a tunnel of iced matcha.',
      'stop calling or I’m throwing your gift into a snowbank.',
      'new phone, who dis? definitely not your delivery driver.',
      'I let it ring just to watch my battery drop faster than your patience.',
      'your call has been transferred to Santa’s voicemail (which is full).',
      `call #${callCount}? bro even my ex wasn't this clingy 💀`,
      'sorry can’t talk, both hands are busy eating cookies.',
      'ringtone goes hard ngl, keeping you on hold just to vibe to it.',
      'if you call one more time I’m marking your house as "emotionally unreachable".',
      'declined by North Pole DND Policy (Section 0: leave me alone).',
      'bro thinks calling makes a reindeer scooter go faster 😭',
      'I picked up, sighed loudly, and hung up. did you hear that?',
      'blocking your number until Christmas 2027.',
      `call attempt #${callCount}: still not coming any faster buddy.`,
      'sorry my bluetooth connected to a passing polar bear.',
      'customer call quota exceeded. pay ₹99 to unlock audio privileges.',
      'I’m literally 2 houses away... wait no, wrong street again.',
      'shhh I’m hiding from Santa right now, stop making my pocket vibrate.',
      'every missed call adds +2 minutes of matcha meditation.',
      'forwarded your call directly to Grinch_69.',
      'cannot hear you over the sound of me ignoring you.',
      'hello, you’ve reached Bingle’s Rejection Hotline. press 1 to cry.',
      `bro really hit Call ${callCount} times expecting CEO behavior 👑`,
    ],
    () => {
      const dynamicTail = [
        `call #${callCount} declined at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} 💀`,
        `attempt #${callCount}: still busy taking the scenic route past Elf Parking.`,
        `bro hit redial for the ${callCount}th time and got the same silence 😭`,
        `call log #${callCount}: Bingle put his phone inside the glovebox.`,
      ];
      return dynamicTail[callCount % dynamicTail.length];
    }
  );
}

export function getDynamicReminderLine(reminderCount) {
  return pickFresh(
    [
      'Thanks for reminding me. I was going too fast.',
      `Reminder #${reminderCount} received. Slowing down out of pure spite.`,
      'oh we sending reminders now? +4 mins just for the attitude.',
      'bro really nudged me like I’m a microwave.',
      'noted. taking the scenic route past Elf Parking now.',
      'reminder ignored respectfully 💅',
      'just turned the scooter around because you poked me again.',
      'your urgency has been converted into a 4-minute snack break.',
      `reminder #${reminderCount}: now stopping for extra whipped cream.`,
      'nudge me again and I’m giving your parcel to a snowman.',
      'poke noted. riding backwards for 200 meters.',
      'reminder cleared... and ETA increased out of pettiness.',
    ],
    () => `Reminder #${reminderCount} logged — adding another +4 mins just for fun.`
  );
}

export async function getBingleReply(userText, state) {
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return generateLocalBingleReply(userText, state);
  }

  try {
    const prompt = `You are Bingle, a sarcastic, lazy, unhinged Gen-Z delivery elf & corrupt CEO of SleighDash (a Christmas ragebait delivery app).
Reply to the customer's message in 1 short, hilarious, savage sentence (max 18 words, lowercase/slang/emojis ok). NEVER repeat generic customer service lines.
Live context: Bingle mood=${state.bingleMood}, rageClicks=${state.rageClicks}, ETA=${state.etaMinutes}m, stolenItems=${state.bingleInventory?.map((i) => i.name).join(', ') || 'none'}.
Customer said: "${userText}"`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 1.1, maxOutputTokens: 60 },
        }),
      }
    );

    if (!res.ok) throw new Error('Gemini request failed');
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (text && !usedReplySet.has(text)) {
      usedReplySet.add(text);
      return text;
    }
  } catch {
    // Seamless fallback to local non-repeating brain
  }

  return generateLocalBingleReply(userText, state);
}
