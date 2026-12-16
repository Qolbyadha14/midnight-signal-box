// Tiny WebAudio voice for the signal box (all synthesised, no audio files):
// a brass bell for a find, a low
// clunk for a miss, a three-note chime when a scene clears. Everything is
// synthesised in the browser; no audio files, no network. The context is
// created lazily on the first user gesture so autoplay rules stay happy.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, start, dur, type, gainPeak) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.35, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.12);
}

export function playMiss() {
  tone(140, 0, 0.22, 'triangle', 0.14);
  tone(98, 0.05, 0.3, 'triangle', 0.1);
}

export function playHint() {
  tone(880, 0, 0.18, 'sine', 0.08);
  tone(1174, 0.12, 0.24, 'sine', 0.08);
}

export function playSceneClear() {
  tone(523, 0, 0.4, 'sine', 0.14);
  tone(659, 0.14, 0.4, 'sine', 0.14);
  tone(784, 0.28, 0.65, 'sine', 0.16);
  tone(1046, 0.44, 0.8, 'sine', 0.1);
}
