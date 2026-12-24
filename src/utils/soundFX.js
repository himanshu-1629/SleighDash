// Procedural Web Audio API sound engine for SleighDash (zero external audio files).

let audioCtx = null;
let muted = false;
let ringtoneTimer = null;
let introMusicTimer = null;
const lastPlayed = {};

function getContext() {
  if (muted || typeof window === 'undefined') return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function canPlay(key, minGapMs = 50) {
  const now = performance.now();
  if (lastPlayed[key] && now - lastPlayed[key] < minGapMs) {
    return false;
  }
  lastPlayed[key] = now;
  return true;
}

export function setSoundMuted(nextMuted) {
  muted = Boolean(nextMuted);
  if (muted) {
    stopRingtone();
    stopIntroMusic();
  }
}

export function getSoundMuted() {
  return muted;
}

export function playDing() {
  if (!canPlay('ding', 60)) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1320, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // Ignore audio errors
  }
}

export function playError() {
  if (!canPlay('error', 80)) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.21);
  } catch {
    // Ignore audio errors
  }
}

function playRingBurst() {
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(440, now);
    osc2.frequency.setValueAtTime(480, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
    gain.gain.setValueAtTime(0.08, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.45);
    osc2.stop(now + 0.45);
  } catch {
    // Ignore audio errors
  }
}

export function stopRingtone() {
  if (ringtoneTimer) {
    clearInterval(ringtoneTimer);
    ringtoneTimer = null;
  }
}

export function playRingtone() {
  stopRingtone();
  if (muted) return;
  playRingBurst();
  ringtoneTimer = setInterval(() => {
    if (muted) {
      stopRingtone();
      return;
    }
    playRingBurst();
  }, 1100);
}

export function playVineBoom() {
  if (!canPlay('boom', 150)) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.55);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.45, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.62);
  } catch {
    // Ignore audio errors
  }
}

export function playGlassShatter() {
  if (!canPlay('shatter', 200)) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 180ms filtered white-noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.28, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    whiteNoise.start(now);

    // 7 high-frequency shard pings between 2.2kHz and 6.5kHz
    const pingFreqs = [2250, 2890, 3420, 4150, 4980, 5620, 6400];
    pingFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startOffset = now + idx * 0.022;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startOffset);

      gain.gain.setValueAtTime(0.001, startOffset);
      gain.gain.exponentialRampToValueAtTime(0.11, startOffset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, startOffset + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startOffset);
      osc.stop(startOffset + 0.15);
    });
  } catch {
    // Ignore audio errors
  }
}

export function playHeartbeat() {
  if (!canPlay('heartbeat', 250)) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const thumpTimes = [now, now + 0.22];

    thumpTimes.forEach((t, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.14);

      const peak = idx === 0 ? 0.38 : 0.28;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.18);
    });
  } catch {
    // Ignore audio errors
  }
}

// Cozy festive music-box melody for the 25s cinematic intro
const INTRO_NOTES = [
  659.25, 659.25, 659.25, 0, // E5 E5 E5
  659.25, 659.25, 659.25, 0, // E5 E5 E5
  659.25, 783.99, 523.25, 587.33, 659.25, 0, // E5 G5 C5 D5 E5
  698.46, 698.46, 698.46, 698.46, 698.46, 659.25, 659.25, 659.25,
  659.25, 587.33, 587.33, 659.25, 587.33, 783.99,
];

export function stopIntroMusic() {
  if (introMusicTimer) {
    clearInterval(introMusicTimer);
    introMusicTimer = null;
  }
}

export function isIntroAudioRunning() {
  return Boolean(audioCtx && audioCtx.state === 'running' && !muted);
}

export function startIntroMusic(onStateChange) {
  stopIntroMusic();
  if (muted) {
    onStateChange?.(false);
    return false;
  }
  const ctx = getContext();
  if (!ctx) {
    onStateChange?.(false);
    return false;
  }

  let step = 0;
  const playStep = () => {
    if (muted) {
      stopIntroMusic();
      onStateChange?.(false);
      return;
    }
    const c = getContext();
    if (!c) return;
    if (c.state !== 'running') {
      c.resume()
        .then(() => {
          if (c.state === 'running') onStateChange?.(true);
        })
        .catch(() => {});
      return;
    }
    onStateChange?.(true);

    const freq = INTRO_NOTES[step % INTRO_NOTES.length];
    step += 1;
    if (!freq) return;

    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const overtone = c.createOscillator();
      const gain = c.createGain();
      const overtoneGain = c.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overtoneGain.gain.setValueAtTime(0.001, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.035, now + 0.015);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(c.destination);
      overtone.connect(overtoneGain);
      overtoneGain.connect(c.destination);

      osc.start(now);
      osc.stop(now + 0.36);
      overtone.start(now);
      overtone.stop(now + 0.24);
    } catch {
      // Ignore
    }
  };

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running' && !muted) {
          onStateChange?.(true);
          playStep();
        }
      })
      .catch(() => {});
  } else if (ctx.state === 'running') {
    onStateChange?.(true);
    playStep();
  }

  introMusicTimer = setInterval(playStep, 340);
  return ctx.state === 'running';
}
