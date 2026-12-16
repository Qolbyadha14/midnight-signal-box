// The Midnight Signal Box — game state, input and frame painting.
// A spot-the-difference mystery in three railway scenes (5, 7 and 9
// differences). Click either panel — or steer the brass cursor with the
// arrow keys and press Enter — to ring what changed between "as it was"
// and "as it is now". H spends a hint, N moves on, R restarts the scene.

import { LAYOUT, PANEL, SCENES, SCORE } from './config.js';
import { paintScene, rr, circ, line, text, glow, CREAM, GOLD, RED, INK } from './render.js';
import { applyShotStage } from './shots.js';
import { playFind, playMiss, playHint, playSceneClear } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = LAYOUT.width;
canvas.height = LAYOUT.height;
const statusEl = document.getElementById('status');

const state = {
  sceneIdx: 0,
  found: new Set(),
  foundAt: {},
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: SCORE.hintsPerScene,
  hintsUsed: 0,
  timeLeft: SCENES[0].seconds,
  phase: 'playing', // playing | complete | timeup | ledger
  message: SCENES[0].intro,
  hintId: null,
  hintUntil: 0,
  cursor: { x: PANEL.w / 2, y: PANEL.h / 2 },
  cursorOn: false,
  missMarks: [],
  shakeUntil: 0,
  staged: false,
  sceneScores: [],
};

const scene = () => SCENES[state.sceneIdx];
const remaining = () => scene().differences.length - state.found.size;

function announce(msg) {
  state.message = msg;
  if (statusEl) statusEl.textContent = msg;
}

function startScene(idx, keepScore) {
  state.sceneIdx = idx;
  state.found = new Set();
  state.foundAt = {};
  state.combo = 0;
  state.hintsLeft = SCORE.hintsPerScene;
  state.timeLeft = SCENES[idx].seconds;
  state.phase = 'playing';
  state.hintId = null;
  state.missMarks = [];
  if (!keepScore) { state.score = 0; state.sceneScores = []; state.mistakes = 0; state.hintsUsed = 0; }
  announce(SCENES[idx].intro);
}

function attemptAt(px, py, now) {
  if (state.phase !== 'playing') return;
  const hit = scene().differences.find(
    (d) => !state.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r,
  );
  if (hit) {
    state.found.add(hit.id);
    state.foundAt[hit.id] = now;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = SCORE.findBase + (state.combo - 1) * SCORE.comboStep;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    playFind(state.combo);
    if (remaining() === 0) {
      const bonus = Math.round(state.timeLeft) * 2;
      state.score += bonus;
      state.sceneScores[state.sceneIdx] = state.score;
      state.phase = state.sceneIdx === SCENES.length - 1 ? 'ledger' : 'complete';
      playSceneClear();
      announce(`${hit.label} Scene clear — time bonus +${bonus}.`);
    } else {
      announce(`+${gained} · ${hit.label} ${remaining()} left.`);
    }
  } else {
    const already = scene().differences.some(
      (d) => state.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r,
    );
    if (already) { announce('Already ringed — the trail moves elsewhere.'); return; }
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - SCORE.wrongPenaltySeconds);
    state.missMarks.push({ x: px, y: py, at: now });
    state.shakeUntil = now + 220;
    playMiss();
    announce(`Nothing changed there. −${SCORE.wrongPenaltySeconds}s on the clock.`);
  }
}

function useHint(now) {
  if (state.phase !== 'playing') return;
  if (state.hintsLeft <= 0) { announce('No hints left in this scene — trust your eyes.'); return; }
  const target = scene().differences.find((d) => !state.found.has(d.id));
  if (!target) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  state.hintId = target.id;
  state.hintUntil = now + 2600;
  playHint();
  announce(`Hint (−${SCORE.hintCost}): follow the pulsing brass ring.`);
}

function nextScene() {
  if (state.phase === 'complete') startScene(state.sceneIdx + 1, true);
  else if (state.phase === 'ledger') startScene(0, false);
  else if (state.phase === 'timeup') startScene(state.sceneIdx, true);
}

/* ---------------- painting ---------------- */

function drawBackdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, LAYOUT.height);
  g.addColorStop(0, '#0d1330'); g.addColorStop(0.6, '#141b40'); g.addColorStop(1, '#1d1838');
  c.fillStyle = g; c.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173) % 1277) + 2, y = ((i * 61) % 700) + 4;
    circ(c, x, y, i % 7 === 0 ? 1.8 : 1, 'rgba(220,230,255,0.35)');
  }
}

function drawHud(c, now) {
  text(c, 'THE MIDNIGHT SIGNAL BOX', 24, 30, 27, CREAM, 'left');
  text(c, scene().name, 24, 60, 17, GOLD, 'left');
  // counter pill — the number the whole game hangs on
  const left = remaining();
  rr(c, 512, 12, 256, 62, 31); c.fillStyle = left === 0 ? '#2e7d4f' : '#7a2436'; c.fill();
  rr(c, 512, 12, 256, 62, 31); c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke();
  text(c, left === 0 ? 'ALL FOUND ✓' : `${left} LEFT TO FIND`, 640, 36, 27, '#fff7e6');
  scene().differences.forEach((d, i) => {
    const total = scene().differences.length;
    const x = 640 + (i - (total - 1) / 2) * 22;
    circ(c, x, 62, 6, state.found.has(d.id) ? GOLD : 'rgba(255,247,230,0.3)');
  });
  // score / combo / clock / hints
  text(c, `SCORE ${state.score}`, 1256, 28, 22, CREAM, 'right');
  const comboTxt = state.combo >= 2 ? `COMBO ×${state.combo}  ·  ` : '';
  text(c, `${comboTxt}HINTS ${'●'.repeat(state.hintsLeft)}${'○'.repeat(SCORE.hintsPerScene - state.hintsLeft)}`,
    1256, 54, 15, GOLD, 'right');
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const urgent = state.phase === 'playing' && state.timeLeft <= 20;
  text(c, `⏱ ${clock}`, 880, 34, 24, urgent && Math.floor(now / 400) % 2 ? RED : CREAM, 'left');
  rr(c, 880, 54, 150, 9, 4); c.fillStyle = 'rgba(255,247,230,0.18)'; c.fill();
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene().seconds));
  rr(c, 880, 54, 150 * frac, 9, 4); c.fillStyle = urgent ? RED : GOLD; c.fill();
  // panel captions
  text(c, `A · ${scene().before}`, LAYOUT.panelAX + PANEL.w / 2, 102, 16, 'rgba(246,234,210,0.92)');
  text(c, `B · ${scene().after}`, LAYOUT.panelBX + PANEL.w / 2, 102, 16, 'rgba(246,234,210,0.92)');
}

function drawMarkers(c, originX, now) {
  for (const d of scene().differences) {
    if (!state.found.has(d.id)) continue;
    const age = now - (state.foundAt[d.id] ?? -10000);
    const pop = age < 320 ? 1 + 0.45 * (1 - age / 320) : 1;
    const r = (d.r - 6) * pop;
    glow(c, originX + d.x, LAYOUT.panelY + d.y, r + 12, 'rgba(242,181,68,0.18)');
    c.beginPath(); c.arc(originX + d.x, LAYOUT.panelY + d.y, r, 0, Math.PI * 2);
    c.strokeStyle = GOLD; c.lineWidth = 3.5; c.stroke();
    c.beginPath(); c.arc(originX + d.x, LAYOUT.panelY + d.y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,247,230,0.9)'; c.lineWidth = 1.6; c.stroke();
    const bx = originX + d.x + r * 0.72, by = LAYOUT.panelY + d.y - r * 0.72;
    circ(c, bx, by, 11, '#2e7d4f');
    line(c, bx - 5, by, bx - 1.5, by + 4.5, '#fff7e6', 3);
    line(c, bx - 1.5, by + 4.5, bx + 5.5, by - 4.5, '#fff7e6', 3);
  }
  if (state.hintId && now < state.hintUntil) {
    const d = scene().differences.find((x) => x.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const pulse = d.r + 14 + Math.sin(now / 160) * 7;
      c.save();
      c.setLineDash([10, 8]);
      c.beginPath(); c.arc(originX + d.x, LAYOUT.panelY + d.y, pulse, 0, Math.PI * 2);
      c.strokeStyle = '#ffe9a8'; c.lineWidth = 4; c.stroke();
      c.restore();
    }
  }
  for (const m of state.missMarks) {
    const age = now - m.at;
    if (age > 700) continue;
    const a = 1 - age / 700;
    line(c, originX + m.x - 10, LAYOUT.panelY + m.y - 10, originX + m.x + 10, LAYOUT.panelY + m.y + 10, `rgba(217,79,61,${a})`, 4.5);
    line(c, originX + m.x + 10, LAYOUT.panelY + m.y - 10, originX + m.x - 10, LAYOUT.panelY + m.y + 10, `rgba(217,79,61,${a})`, 4.5);
  }
  if (state.cursorOn && state.phase === 'playing') {
    const cx = originX + state.cursor.x, cy = LAYOUT.panelY + state.cursor.y;
    c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2);
    c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke();
    line(c, cx - 25, cy, cx - 10, cy, GOLD, 3); line(c, cx + 10, cy, cx + 25, cy, GOLD, 3);
    line(c, cx, cy - 25, cx, cy - 10, GOLD, 3); line(c, cx, cy + 10, cx, cy + 25, GOLD, 3);
    circ(c, cx, cy, 2.6, GOLD);
  }
}

const BUTTONS = [
  { id: 'hint', label: '💡 Hint (H)', x: 24, w: 150 },
  { id: 'restart', label: '↺ Restart (R)', x: 186, w: 168 },
  { id: 'next', label: 'Next scene ▸ (N)', x: 926, w: 200 },
];

function drawFooter(c) {
  text(c, state.message, 640, LAYOUT.footerY + 22, 18, '#fff7e6', 'center', '700', 552);
  text(c, 'Click either picture, or arrow keys + Enter · wrong guesses cost 5 seconds',
    640, LAYOUT.footerY + 52, 14.5, 'rgba(246,234,210,0.72)');
  for (const b of BUTTONS) {
    const enabled = b.id !== 'next' || state.phase !== 'playing';
    rr(c, b.x, LAYOUT.footerY + 8, b.w, 40, 20);
    c.fillStyle = enabled ? 'rgba(242,181,68,0.16)' : 'rgba(255,247,230,0.05)'; c.fill();
    rr(c, b.x, LAYOUT.footerY + 8, b.w, 40, 20);
    c.strokeStyle = enabled ? GOLD : 'rgba(246,234,210,0.25)'; c.lineWidth = 2; c.stroke();
    text(c, b.label, b.x + b.w / 2, LAYOUT.footerY + 29, 16, enabled ? CREAM : 'rgba(246,234,210,0.4)');
  }
  text(c, `Scene ${state.sceneIdx + 1} of 3`, 1176, LAYOUT.footerY + 29, 15, GOLD, 'left');
}

function drawCard(c, title, lines, stamp) {
  c.fillStyle = 'rgba(8,10,28,0.55)';
  c.fillRect(0, LAYOUT.panelY, LAYOUT.width, PANEL.h);
  const x = 370, y = 196, w = 540, h = 330;
  rr(c, x, y, w, h, 16); c.fillStyle = '#f6ead2'; c.fill();
  rr(c, x, y, w, h, 16); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
  text(c, title, 640, y + 52, 31, INK, 'center', '700', w - 48);
  lines.forEach((ln, i) => text(c, ln, 640, y + 112 + i * 36, 20, '#3a3350'));
  c.save();
  c.translate(640, y + h - 58); c.rotate(-0.06);
  rr(c, -190, -26, 380, 52, 8);
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 4; c.stroke();
  text(c, stamp, 0, 1, 26, '#2e7d4f');
  c.restore();
}

function drawOverlay(c) {
  if (state.phase === 'complete') {
    drawCard(c, 'Scene clear!', [
      scene().name.replace(/^Scene \d+ · /, ''),
      `Score so far: ${state.score} · best combo ×${state.bestCombo}`,
      'Press N or the Next button for the next scene.',
    ], '✓ ALL DIFFERENCES FOUND');
  } else if (state.phase === 'timeup') {
    drawCard(c, 'The train left without you', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in this scene.`,
      `Score so far: ${state.score}`,
      'Press N to try this scene again.',
    ], '✗ TIME EXPIRED');
  } else if (state.phase === 'ledger') {
    const stars = state.mistakes <= 2 && state.hintsUsed <= 2 ? '★★★'
      : state.mistakes <= 6 ? '★★☆' : '★☆☆';
    drawCard(c, 'Case closed — the ledger', [
      `Final score: ${state.score} · best combo ×${state.bestCombo}`,
      `Wrong guesses: ${state.mistakes} · hints used: ${state.hintsUsed} · ${stars}`,
      'Marmalade rode the night express. Press N to play again.',
    ], '✓ ALL SIGNALS CLEAR');
  }
}

function paint(now) {
  const c = ctx;
  drawBackdrop(c);
  drawHud(c, now);
  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 4 : 0;
  for (const [side, ox] of [['A', LAYOUT.panelAX], ['B', LAYOUT.panelBX]]) {
    c.save();
    c.translate(ox + shake, LAYOUT.panelY);
    paintScene(c, scene(), side);
    c.restore();
    drawMarkers(c, ox + shake, now);
  }
  drawFooter(c);
  drawOverlay(c);
}

/* ---------------- input ---------------- */

function toGameCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * LAYOUT.width,
    y: (ev.clientY - rect.top) / rect.height * LAYOUT.height,
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  const p = toGameCoords(ev);
  const now = performance.now();
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= LAYOUT.footerY + 8 && p.y <= LAYOUT.footerY + 48) {
      if (b.id === 'hint') useHint(now);
      else if (b.id === 'restart') startScene(state.sceneIdx, true);
      else if (b.id === 'next' && state.phase !== 'playing') nextScene();
      return;
    }
  }
  if (state.phase !== 'playing') return;
  for (const ox of [LAYOUT.panelAX, LAYOUT.panelBX]) {
    const px = p.x - ox, py = p.y - LAYOUT.panelY;
    if (px >= 0 && px <= PANEL.w && py >= 0 && py <= PANEL.h) {
      state.cursor = { x: px, y: py };
      attemptAt(px, py, now);
      return;
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const step = ev.shiftKey ? 4 : 16;
  const k = ev.key.toLowerCase();
  if (k.startsWith('arrow')) {
    state.cursorOn = true;
    if (k === 'arrowleft') state.cursor.x -= step;
    if (k === 'arrowright') state.cursor.x += step;
    if (k === 'arrowup') state.cursor.y -= step;
    if (k === 'arrowdown') state.cursor.y += step;
    state.cursor.x = Math.max(8, Math.min(PANEL.w - 8, state.cursor.x));
    state.cursor.y = Math.max(8, Math.min(PANEL.h - 8, state.cursor.y));
    ev.preventDefault();
  } else if (k === 'enter' || k === ' ') {
    if (state.phase === 'playing') attemptAt(state.cursor.x, state.cursor.y, now);
    else nextScene();
    ev.preventDefault();
  } else if (k === 'h') useHint(now);
  else if (k === 'r') startScene(state.sceneIdx, true);
  else if (k === 'n' && state.phase !== 'playing') nextScene();
  else if (['1', '2', '3'].includes(k)) startScene(Number(k) - 1, true);
});

/* ---------------- loop ---------------- */

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotStage(state, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.phase === 'playing' && !state.staged) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'timeup';
      announce('Time expired — the night express has gone.');
    }
  }
  state.missMarks = state.missMarks.filter((m) => now - m.at < 800);
  paint(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
