'use client';

// UNSC Audio Engine — Web Audio API procedural sounds, no external files

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function beep(freq: number, duration: number, vol: number, type: OscillatorType = 'sine') {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  } catch { /* ignore */ }
}

export function playMissionStart() {
  beep(880, 0.08, 0.3, 'square');
  setTimeout(() => beep(1100, 0.08, 0.3, 'square'), 90);
  setTimeout(() => beep(1320, 0.12, 0.4, 'square'), 180);
}

export function playTTFT() {
  beep(660, 0.06, 0.25, 'sine');
  setTimeout(() => beep(880, 0.08, 0.3, 'sine'), 70);
}

export function playNeutralized() {
  beep(440, 0.05, 0.2, 'sawtooth');
  setTimeout(() => beep(330, 0.05, 0.2, 'sawtooth'), 60);
  setTimeout(() => beep(220, 0.15, 0.3, 'sawtooth'), 120);
}

export function playHallucination() {
  beep(200, 0.3, 0.4, 'sawtooth');
  setTimeout(() => beep(180, 0.3, 0.35, 'sawtooth'), 150);
  setTimeout(() => beep(160, 0.4, 0.3, 'sawtooth'), 300);
}

export function playMissionComplete() {
  [0, 100, 200, 350].forEach((delay, i) => {
    const freqs = [523, 659, 784, 1047];
    setTimeout(() => beep(freqs[i], 0.18, 0.35, 'sine'), delay);
  });
}

export function playCortanaActivate() {
  beep(1200, 0.04, 0.2, 'sine');
  setTimeout(() => beep(1400, 0.04, 0.2, 'sine'), 50);
  setTimeout(() => beep(1600, 0.08, 0.25, 'sine'), 100);
  setTimeout(() => beep(1200, 0.12, 0.2, 'sine'), 180);
}
