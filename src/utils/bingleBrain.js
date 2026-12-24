// Non-repeating, context-aware Bingle Ragebait Engine (with optional Gemini API support if VITE_GEMINI_API_KEY is set).

const usedReplySet = new Set();

function pickFresh(pool) {
  const unused = pool.filter((line) => !usedReplySet.has(line));
  const source = unused.length > 0 ? unused : pool;
  const choice = source[Math.floor(Math.random() * source.length)];
  usedReplySet.add(choice);
  return choice;
}

export function resetBingleBrain() {
  usedReplySet.clear();
}

export function generateLocalBingleReply(userText, state) {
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
      `I read your report. Gave myself a raise instead (+₹50).`,
      'Your complaint has been printed and folded into a paper airplane.',
      'Reported to North Pole Management. Management says: skill issue.',
      `You've raged ${rage} times and still think reporting works? 💀`,
      'Ooh scary!! Let me wipe my tears with your free greeting.',
      'Just forwarded your report to Santa’s Naughty List department.',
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
    ]);
  }

  if (lower.includes('manager') || lower.includes('ceo') || lower.includes('boss')) {
    return pickFresh([
      'Plot twist: you are speaking to the CEO.',
      'I fired the old manager and promoted myself. Next question.',
      'Hold on let me put on my tiny CEO crown 👑... okay what do you want?',
      'Manager is currently sipping matcha and ignoring you.',
      'Speak to the manager? Bro I own the sleigh, the app, and your patience.',
    ]);
  }

  if (lower.includes('cancel')) {
    return pickFresh([
      'Cancellation fee is ₹499 for wasting my emotional bandwidth.',
      'You can’t cancel me, I’m already outside eating.',
      'Cancel button is decorative, just like your ETA.',
      'Canceling will automatically donate your greeting to Grinch_69.',
      'Nice try. No escapes until Bingle feels respected.',
    ]);
  }

  if (lower.includes('price') || lower.includes('fee') || lower.includes('expensive') || lower.includes('money')) {
    return pickFresh([
      `Market conditions bro. (${state.extraFees?.length || 1} fees and counting)`,
      'Inflation hit the North Pole hard this morning.',
      'Every time you sigh, another ₹25 handling fee spawns.',
      'If you think the fees are crazy, wait till you see the Live Auction.',
      'Bingle’s mood is currently ' + mood + ', which adds a 15% vibe tax.',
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
    ]);
  }

  // Dynamic personalized roast for arbitrary typed messages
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
  ]);
}

export function getDynamicCallLine(callCount) {
  const pool = [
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
  ];

  const unused = pool.filter((line) => !usedReplySet.has(line));
  if (unused.length > 0) {
    const choice = unused[Math.floor(Math.random() * unused.length)];
    usedReplySet.add(choice);
    return choice;
  }

  // After all 26 unique lines are exhausted, generate guaranteed-fresh dynamic responses
  const dynamicTail = [
    `call #${callCount} declined at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} 💀`,
    `attempt #${callCount}: still busy taking the scenic route past Elf Parking.`,
    `bro hit redial for the ${callCount}th time and got the same silence 😭`,
    `call log #${callCount}: Bingle put his phone inside the glovebox.`,
  ];
  return dynamicTail[callCount % dynamicTail.length];
}

export function getDynamicReminderLine(reminderCount) {
  const pool = [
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
  ];
  const unused = pool.filter((line) => !usedReplySet.has(line));
  if (unused.length > 0) {
    const choice = unused[Math.floor(Math.random() * unused.length)];
    usedReplySet.add(choice);
    return choice;
  }
  return `Reminder #${reminderCount} logged — adding another +4 mins just for fun.`;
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
