// Scene painting for The Midnight Signal Box.
// One painter per scene draws BOTH panels: side 'A' is the scene as it was,
// side 'B' the same scene minutes later. Where a catalogued difference
// lives, the painter checks `changed(id)` and draws the altered detail, so
// the two pictures can never drift apart anywhere else. All art is canvas
// shapes — no images, no fonts, no network.

import { PANEL } from './config.js';

const INK = '#141a33';
const CREAM = '#f6ead2';
const GOLD = '#f2b544';
const RED = '#d94f3d';
const TEAL = '#2e7f86';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function fill(c, color) { c.fillStyle = color; c.fill(); }
function circ(c, x, y, r, color) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); fill(c, color);
}
function line(c, x1, y1, x2, y2, color, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function text(c, str, x, y, size, color, align = 'center', weight = '700', maxWidth) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  if (maxWidth) c.fillText(str, x, y, maxWidth);
  else c.fillText(str, x, y);
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
// Deterministic starfield: same sky in both panels, every frame.
function stars(c, w, h, n, seed) {
  for (let i = 0; i < n; i++) {
    const x = ((i * 137 + seed * 61) % 997) / 997 * w;
    const y = ((i * 89 + seed * 37) % 613) / 613 * h;
    const r = 0.8 + ((i * 7) % 3) * 0.7;
    circ(c, x, y, r, i % 5 === 0 ? '#ffe9b8' : 'rgba(230,238,255,0.85)');
  }
}
function cat(c, x, y, s, color, pawUp) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2); fill(c, color); // body
  circ(c, 24, -13, 12, color); // head
  c.beginPath(); // ears
  c.moveTo(15, -22); c.lineTo(18, -33); c.lineTo(24, -23);
  c.moveTo(26, -24); c.lineTo(33, -32); c.lineTo(34, -20);
  fill(c, color);
  c.beginPath(); // tail curled up
  c.arc(-28, -8, 13, Math.PI * 0.4, Math.PI * 1.7);
  c.strokeStyle = color; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
  if (pawUp) line(c, 16, 6, 34, -16, color, 7); // raised paw
  circ(c, 28, -15, 2.2, '#ffe9a8'); // eye glint
  c.restore();
}
function person(c, x, y, s, coat, hat) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); // long coat
  c.moveTo(-13, 52); c.lineTo(-9, -8); c.quadraticCurveTo(0, -16, 9, -8);
  c.lineTo(13, 52); c.closePath(); fill(c, coat);
  circ(c, 0, -24, 10, '#e8b98d'); // head
  rr(c, -13, -36, 26, 6, 3); fill(c, hat); // brim
  rr(c, -9, -48, 18, 14, 3); fill(c, hat); // crown
  line(c, -8, 2, -20, 30, coat, 8); // arms
  line(c, 8, 2, 20, 28, coat, 8);
  c.restore();
}
function hangingBulbs(c, x1, x2, y, sag, n, palette) {
  c.beginPath();
  c.moveTo(x1, y);
  c.quadraticCurveTo((x1 + x2) / 2, y + sag * 2, x2, y);
  c.strokeStyle = 'rgba(10,12,28,0.8)'; c.lineWidth = 2; c.stroke();
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
    const col = palette ? palette[(i - 1) % palette.length] : '#ffd98a';
    glow(c, x, yy + 9, 26, palette ? 'rgba(255,220,170,0.22)' : 'rgba(242,181,68,0.35)');
    circ(c, x, yy + 9, palette ? 6.5 : 4.5, col);
    if (palette) { // pale core so each coloured bulb still reads as lit
      circ(c, x, yy + 9, 2, 'rgba(255,247,230,0.9)');
    }
  }
}

/* ---------------- Scene 1 · Platform Three at Dusk ---------------- */

function drawPlatform(c, changed) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#131c46'); sky.addColorStop(0.55, '#3a3a72');
  sky.addColorStop(0.85, '#b45a4a'); sky.addColorStop(1, '#e08a4e');
  c.fillStyle = sky; c.fillRect(0, 0, PANEL.w, 340);
  stars(c, PANEL.w, 190, 70, 3);
  glow(c, 528, 58, 62, 'rgba(246,234,210,0.4)');
  circ(c, 528, 58, 24, CREAM); circ(c, 519, 50, 5, '#e2d3ae'); circ(c, 537, 66, 4, '#e2d3ae');
  // distant hills + water tower silhouette
  c.beginPath();
  c.moveTo(0, 320); c.quadraticCurveTo(120, 258, 260, 306);
  c.quadraticCurveTo(420, 252, PANEL.w, 312); c.lineTo(PANEL.w, 345); c.lineTo(0, 345);
  fill(c, '#232a52');
  rr(c, 438, 196, 44, 30, 4); fill(c, '#1b2145');
  line(c, 446, 226, 440, 300, '#1b2145', 5); line(c, 474, 226, 480, 300, '#1b2145', 5);

  // station building (left)
  rr(c, 6, 168, 204, 196, 4); fill(c, '#5d3b3a');
  c.beginPath(); // roof
  c.moveTo(-4, 172); c.lineTo(108, 118); c.lineTo(220, 172); c.closePath(); fill(c, '#2c2340');
  rr(c, 96, 128, 24, 26, 3); fill(c, '#4a2f2e'); // chimney
  for (let i = 0; i < 4; i++) { // brick courses
    line(c, 8, 196 + i * 42, 208, 196 + i * 42, 'rgba(0,0,0,0.18)', 2);
  }
  rr(c, 24, 282, 46, 82, 20); fill(c, '#33243a'); // arched door
  circ(c, 61, 326, 3.5, GOLD);
  rr(c, 84, 284, 44, 54, 4); fill(c, '#ffd98a'); // lit window
  line(c, 106, 284, 106, 338, '#5d3b3a', 4); line(c, 84, 311, 128, 311, '#5d3b3a', 4);
  glow(c, 106, 311, 52, 'rgba(255,205,110,0.28)');
  rr(c, 26, 242, 164, 28, 4); fill(c, '#1f2a4a'); // name board under the clock
  text(c, 'MIDNIGHT HALT', 108, 257, 18, CREAM);
  hangingBulbs(c, 8, 212, 166, 10, 7);

  // station clock — difference: the hands
  glow(c, 105, 205, 52, 'rgba(255,220,150,0.25)');
  circ(c, 105, 205, 36, '#1f2a4a'); circ(c, 105, 205, 31, CREAM);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    circ(c, 105 + Math.sin(a) * 25, 205 - Math.cos(a) * 25, i % 3 === 0 ? 2.6 : 1.4, INK);
  }
  const mins = changed('clock') ? 7 : 58;
  const hrs = changed('clock') ? 0.12 : 11.97;
  const ma = mins / 60 * Math.PI * 2, ha = hrs / 12 * Math.PI * 2;
  line(c, 105, 205, 105 + Math.sin(ha) * 16, 205 - Math.cos(ha) * 16, INK, 5);
  line(c, 105, 205, 105 + Math.sin(ma) * 24, 205 - Math.cos(ma) * 24, RED, 3.5);
  circ(c, 105, 205, 3.5, INK);

  // refreshment poster — difference: tea becomes pie
  rr(c, 140, 280, 68, 74, 3); fill(c, CREAM);
  rr(c, 140, 280, 68, 74, 3); c.strokeStyle = '#8a6a3b'; c.lineWidth = 3; c.stroke();
  text(c, changed('poster') ? 'HOT PIE' : 'HOT TEA', 174, 298, 14, RED, 'center', '700', 58);
  if (changed('poster')) { // pie slice
    c.beginPath(); c.moveTo(155, 334); c.lineTo(193, 334); c.lineTo(174, 312); c.closePath(); fill(c, '#e0a458');
    c.beginPath(); c.arc(174, 334, 19, Math.PI, 0); fill(c, '#b96f35');
  } else { // teacup with steam
    rr(c, 157, 318, 32, 16, 4); fill(c, TEAL);
    c.beginPath(); c.arc(193, 326, 6, -1.2, 1.2); c.strokeStyle = TEAL; c.lineWidth = 4; c.stroke();
    line(c, 165, 310, 169, 302, 'rgba(90,90,120,0.7)', 3);
    line(c, 178, 310, 182, 302, 'rgba(90,90,120,0.7)', 3);
  }
  text(c, '2d', 174, 346, 12, INK);

  // signal gantry — difference: green drops to red
  line(c, 258, 356, 258, 118, '#20263f', 8);
  line(c, 238, 356, 258, 300, '#20263f', 4); line(c, 278, 356, 258, 300, '#20263f', 4);
  rr(c, 240, 112, 36, 74, 8); fill(c, '#141a33');
  const sigRed = changed('signal');
  glow(c, 258, sigRed ? 168 : 130, 34, sigRed ? 'rgba(217,79,61,0.55)' : 'rgba(80,220,140,0.5)');
  circ(c, 258, 130, 11, sigRed ? '#3a2a30' : '#4ade80');
  circ(c, 258, 168, 11, sigRed ? RED : '#3a2a30');
  line(c, 258, 186, 258, 206, '#20263f', 5);
  rr(c, 232, 204, 52, 20, 3); fill(c, CREAM);
  text(c, 'PLAT 3', 258, 215, 13, INK);

  // the night express (right)
  for (let i = 0; i < 5; i++) { // steam puffs drifting from the chimney
    circ(c, 366 + i * 25, 148 - i * 13, 14 + i * 5, 'rgba(240,240,248,0.5)');
  }
  rr(c, 306, 238, 196, 74, 34); fill(c, '#274156'); // boiler
  rr(c, 306, 238, 196, 20, 10); fill(c, '#35607e');
  rr(c, 486, 196, 96, 150, 6); fill(c, '#1d3247'); // cab
  rr(c, 500, 214, 52, 52, 4); fill(c, '#ffd98a');
  person(c, 526, 252, 0.62, '#1d3247', '#141a33'); // driver silhouette in cab window
  rr(c, 478, 182, 112, 16, 6); fill(c, '#141f30'); // cab roof
  rr(c, 340, 186, 28, 58, 4); fill(c, '#141f30'); // chimney
  rr(c, 331, 174, 46, 16, 6); fill(c, '#141f30');
  c.beginPath(); c.arc(432, 240, 19, Math.PI, 0); fill(c, GOLD); // steam dome
  rr(c, 306, 292, 196, 9, 4); fill(c, GOLD); // boiler band stripe
  rr(c, 292, 314, 34, 14, 3); fill(c, RED); // buffer beam under the headlamp
  circ(c, 300, 321, 5, '#c8ccd8'); circ(c, 318, 321, 5, '#c8ccd8');
  circ(c, 312, 276, 15, '#ffd98a'); glow(c, 312, 276, 52, 'rgba(255,217,138,0.45)'); // headlamp
  rr(c, 372, 262, 58, 30, 4); fill(c, RED); text(c, '47', 401, 278, 22, CREAM); // number plate
  rr(c, 296, 312, 292, 18, 4); fill(c, '#141f30'); // running board
  for (const [wx, wr] of [[352, 34], [436, 34], [528, 26]]) { // wheels
    circ(c, wx, 366, wr, '#10182b'); circ(c, wx, 366, wr - 8, '#3d5a74');
    for (let s = 0; s < 3; s++) {
      const a = s * Math.PI / 3 + 0.4;
      line(c, wx - Math.cos(a) * (wr - 9), 366 - Math.sin(a) * (wr - 9),
        wx + Math.cos(a) * (wr - 9), 366 + Math.sin(a) * (wr - 9), '#10182b', 5);
    }
    circ(c, wx, 366, 6, GOLD);
  }
  line(c, 352, 366, 436, 366, '#c8ccd8', 5); // coupling rod
  // bunting over the train — difference: the bulb colour order rotates
  const buntingA = ['#d94f3d', '#f2b544', '#2e7f86', '#f2b544', '#d94f3d', '#f2b544', '#2e7f86'];
  const buntingB = ['#2e7f86', '#d94f3d', '#f2b544', '#2e7f86', '#f2b544', '#d94f3d', '#f2b544'];
  hangingBulbs(c, 300, 590, 150, 16, 8, changed('bunting') ? buntingB : buntingA);

  // platform foreground: planks, puddles, crates, bench, trolley, porter
  c.fillStyle = '#3a2f45'; c.fillRect(0, 398, PANEL.w, PANEL.h - 398);
  c.fillStyle = '#4a3a52'; c.fillRect(0, 398, PANEL.w, 10);
  for (let i = 0; i < 9; i++) line(c, 0, 420 + i * 13, PANEL.w, 420 + i * 13, 'rgba(0,0,0,0.22)', 2);
  for (let i = 0; i < 12; i++) line(c, i * 54 + 10, 408, i * 54 - 14, 520, 'rgba(0,0,0,0.14)', 2);
  c.beginPath(); c.ellipse(430, 482, 86, 13, 0, 0, Math.PI * 2); fill(c, 'rgba(120,150,220,0.35)');
  c.beginPath(); c.ellipse(120, 498, 64, 10, 0, 0, Math.PI * 2); fill(c, 'rgba(255,190,110,0.3)');
  for (let i = 0; i < 7; i++) circ(c, 372 + i * 19, 480 + (i % 2) * 4, 2.6, 'rgba(255,217,138,0.8)');
  rr(c, 486, 428, 52, 44, 3); fill(c, '#7a5636'); // crates
  rr(c, 500, 392, 42, 38, 3); fill(c, '#8a653f');
  line(c, 486, 428, 538, 472, 'rgba(0,0,0,0.3)', 3); line(c, 538, 428, 486, 472, 'rgba(0,0,0,0.3)', 3);
  text(c, 'FRAGILE', 512, 452, 11, CREAM);
  // bench + cat — difference: Marmalade vanishes
  rr(c, 36, 416, 168, 10, 4); fill(c, '#6b4630');
  rr(c, 36, 434, 168, 10, 4); fill(c, '#7a5138');
  line(c, 48, 444, 48, 478, '#2c2340', 7); line(c, 192, 444, 192, 478, '#2c2340', 7);
  rr(c, 52, 392, 44, 24, 3); fill(c, TEAL); text(c, 'TIMES', 74, 405, 11, CREAM); // newspaper left behind
  if (!changed('cat')) cat(c, 146, 404, 1.05, '#e08a3c', false);
  else { // paw prints where she sat
    for (const [px, py] of [[128, 410], [148, 414], [168, 410]]) circ(c, px, py, 4, 'rgba(246,234,210,0.55)');
  }
  // luggage trolley with its red case (the same in both panels)
  line(c, 214, 486, 302, 486, '#20263f', 7);
  circ(c, 228, 500, 11, '#141a33'); circ(c, 290, 500, 11, '#141a33');
  line(c, 302, 486, 322, 442, '#20263f', 6);
  rr(c, 218, 448, 76, 38, 6); fill(c, '#8a653f'); // brown case
  line(c, 218, 467, 294, 467, 'rgba(0,0,0,0.35)', 4);
  rr(c, 246, 448, 10, 38, 2); fill(c, '#5d3b3a');
  rr(c, 226, 410, 62, 38, 6); fill(c, RED); // red case on top
  line(c, 226, 429, 288, 429, 'rgba(0,0,0,0.3)', 4);
  rr(c, 248, 402, 20, 10, 4); c.strokeStyle = '#7a2a20'; c.lineWidth = 4; c.stroke();
  circ(c, 240, 420, 6, CREAM); text(c, 'PARIS', 272, 438, 9, CREAM);
  person(c, 368, 430, 1.18, '#2c3a6e', '#4a5178'); // porter watching the train
  rr(c, 338, 468, 32, 24, 3); fill(c, '#5d3b3a'); // his satchel
  circ(c, 368, 384, 4.5, GOLD); // porter's cap badge
}

/* ---------------- Scene 2 · Inside the Signal Box ---------------- */

function drawSignalBox(c, changed) {
  c.fillStyle = '#4a3628'; c.fillRect(0, 0, PANEL.w, PANEL.h);
  for (let i = 0; i < 10; i++) line(c, i * 62, 0, i * 62, PANEL.h, 'rgba(0,0,0,0.16)', 3);
  c.fillStyle = '#33241a'; c.fillRect(0, 462, PANEL.w, 58); // floor
  for (let i = 0; i < 8; i++) line(c, 0, 470 + i * 7, PANEL.w, 470 + i * 7, 'rgba(255,220,170,0.07)', 2);

  // big window with the line outside
  rr(c, 176, 34, 248, 196, 6); fill(c, '#1a2350');
  c.save(); rr(c, 176, 34, 248, 196, 6); c.clip();
  const wg = c.createLinearGradient(0, 34, 0, 230);
  wg.addColorStop(0, '#141d4a'); wg.addColorStop(1, '#7a4a52');
  c.fillStyle = wg; c.fillRect(176, 34, 248, 196);
  stars(c, PANEL.w, 150, 34, 9);
  circ(c, 392, 66, 15, CREAM);
  c.beginPath(); c.moveTo(176, 196); c.quadraticCurveTo(300, 160, 424, 192);
  c.lineTo(424, 230); c.lineTo(176, 230); fill(c, '#232a52');
  line(c, 176, 216, 424, 206, '#c8ccd8', 3); line(c, 176, 226, 424, 216, '#8a90a8', 3);
  // the train outside — difference: one lit carriage window goes dark
  rr(c, 238, 148, 150, 44, 10); fill(c, '#35607e');
  rr(c, 238, 148, 150, 12, 6); fill(c, '#4a7d9e');
  for (let i = 0; i < 4; i++) {
    const dark = i === 2 && changed('windowTrain');
    rr(c, 252 + i * 34, 158, 24, 20, 3); fill(c, dark ? '#1a2350' : '#ffd98a');
    if (dark) { // a blind pulled down, not just an empty pane
      line(c, 252 + i * 34, 164, 276 + i * 34, 164, 'rgba(246,234,210,0.55)', 2.5);
    }
  }
  circ(c, 262, 198, 11, '#10182b'); circ(c, 356, 198, 11, '#10182b');
  circ(c, 240, 172, 7, '#ffd98a'); glow(c, 240, 172, 30, 'rgba(255,217,138,0.5)');
  for (let i = 0; i < 3; i++) circ(c, 368 + i * 18, 136 - i * 11, 9 + i * 4, 'rgba(240,240,248,0.45)');
  c.restore();
  rr(c, 176, 34, 248, 196, 6); c.strokeStyle = '#2c1c10'; c.lineWidth = 8; c.stroke();
  line(c, 300, 34, 300, 230, '#2c1c10', 6); line(c, 176, 132, 424, 132, '#2c1c10', 6);

  // track diagram board — difference: one light goes dark
  rr(c, 22, 66, 138, 210, 6); fill(c, '#1f2a4a');
  rr(c, 22, 66, 138, 210, 6); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke();
  text(c, 'TRACK DIAGRAM', 91, 86, 12, CREAM);
  line(c, 36, 150, 146, 150, '#c8ccd8', 4);
  line(c, 36, 210, 146, 210, '#c8ccd8', 4);
  line(c, 70, 150, 110, 210, '#c8ccd8', 4);
  const lamps = [[48, 150], [108, 182], [136, 150], [52, 210], [132, 210], [91, 244]];
  lamps.forEach(([lx, ly], i) => {
    const dark = i === 1 && changed('diagramLight');
    if (!dark) glow(c, lx, ly, 20, 'rgba(120,230,160,0.4)');
    circ(c, lx, ly, 8, dark ? '#2a3049' : '#4ade80');
    circ(c, lx, ly, 8, 'rgba(0,0,0,0)'); c.strokeStyle = CREAM; c.lineWidth = 2; c.stroke();
  });
  text(c, 'MIDNIGHT HALT', 91, 266, 11, 'rgba(246,234,210,0.8)');

  // calendar — difference: the page turns
  rr(c, 466, 92, 74, 96, 4); fill(c, CREAM);
  rr(c, 466, 92, 74, 26, 4); fill(c, RED);
  text(c, 'DEC', 503, 106, 15, CREAM);
  text(c, changed('calendar') ? '17' : '16', 503, 150, 44, INK);
  text(c, changed('calendar') ? 'THURSDAY' : 'WEDNESDAY', 503, 179, 9.5, '#6b5a3b', 'center', '700', 64);
  line(c, 482, 92, 482, 82, '#c8ccd8', 4); line(c, 524, 92, 524, 82, '#c8ccd8', 4);

  // hanging lamp + wall clock small
  line(c, 300, 0, 300, 16, '#141a33', 4);
  glow(c, 300, 30, 74, 'rgba(255,205,110,0.3)');
  c.beginPath(); c.moveTo(276, 34); c.lineTo(324, 34); c.lineTo(310, 14); c.lineTo(290, 14); c.closePath(); fill(c, TEAL);
  circ(c, 300, 38, 7, '#ffd98a');
  circ(c, 84, 330, 30, '#1f2a4a'); circ(c, 84, 330, 25, CREAM);
  line(c, 84, 330, 84, 312, INK, 4); line(c, 84, 330, 96, 338, RED, 3);
  text(c, 'RULE BOOK', 84, 378, 11, 'rgba(246,234,210,0.85)');
  rr(c, 44, 388, 80, 52, 4); fill(c, '#274156'); text(c, '§ 47', 84, 415, 18, GOLD);

  // desk right: telephone, kettle, mugs — differences: receiver, second mug
  rr(c, 356, 372, 224, 16, 4); fill(c, '#6b4630');
  line(c, 372, 388, 372, 462, '#4a2f1e', 9); line(c, 562, 388, 562, 462, '#4a2f1e', 9);
  rr(c, 434, 326, 76, 46, 8); fill(c, '#2c3a5e'); // telephone body
  rr(c, 434, 326, 76, 46, 8); c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke();
  circ(c, 472, 350, 14, CREAM); circ(c, 472, 350, 5, '#20263f');
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    circ(c, 472 + Math.cos(a) * 9.5, 350 + Math.sin(a) * 9.5, 2.2, '#20263f');
  }
  if (changed('telephone')) {
    line(c, 502, 334, 532, 386, '#141a33', 11); // receiver dangling by its cord
    circ(c, 504, 332, 12, '#141a33'); circ(c, 534, 390, 12, '#141a33');
    circ(c, 504, 332, 5, GOLD); circ(c, 534, 390, 5, GOLD);
    c.beginPath(); c.moveTo(502, 346); c.quadraticCurveTo(528, 364, 520, 384);
    c.strokeStyle = CREAM; c.lineWidth = 3; c.stroke();
  } else {
    rr(c, 436, 310, 72, 17, 8); fill(c, '#141a33'); // receiver resting on top
    circ(c, 441, 319, 11, '#141a33'); circ(c, 503, 319, 11, '#141a33');
    circ(c, 441, 319, 4.5, GOLD); circ(c, 503, 319, 4.5, GOLD);
  }
  // kettle on a small stove
  rr(c, 356, 344, 44, 28, 4); fill(c, '#2c2340');
  glow(c, 378, 360, 26, 'rgba(255,140,70,0.4)');
  c.beginPath(); // kettle body, spout and handle
  c.moveTo(360, 346); c.lineTo(366, 322); c.lineTo(392, 322); c.lineTo(398, 346);
  c.closePath(); fill(c, '#aab2c8');
  c.beginPath(); c.moveTo(364, 330); c.lineTo(346, 314); c.lineTo(356, 312); c.lineTo(368, 324);
  c.closePath(); fill(c, '#8a90a8');
  c.beginPath(); c.arc(379, 320, 12, Math.PI, 0); c.strokeStyle = '#5a6078'; c.lineWidth = 4.5; c.stroke();
  circ(c, 379, 320, 4, '#5a6078');
  line(c, 372, 312, 376, 300, 'rgba(240,240,248,0.75)', 3.5);
  line(c, 384, 312, 388, 298, 'rgba(240,240,248,0.6)', 3.5);
  // mugs
  const mug = (mx, col) => {
    rr(c, mx, 348, 24, 24, 4); fill(c, col);
    c.beginPath(); c.arc(mx + 27, 360, 7, -1.2, 1.2); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
  };
  mug(404, TEAL);
  // side table by the rule book — difference: the mug changes colour
  rr(c, 118, 372, 64, 10, 4); fill(c, '#6b4630');
  line(c, 128, 382, 128, 440, '#4a2f1e', 7); line(c, 172, 382, 172, 440, '#4a2f1e', 7);
  rr(c, 122, 358, 36, 14, 2); fill(c, '#274156'); // log book beside the mug
  text(c, 'LOG', 140, 366, 8, CREAM);
  mug(150, changed('mug') ? RED : TEAL);
  // log book open on desk
  rr(c, 516, 350, 58, 22, 3); fill(c, CREAM);
  line(c, 545, 350, 545, 372, '#c9b98f', 3);
  line(c, 522, 358, 540, 358, 'rgba(20,26,51,0.6)', 2); line(c, 550, 358, 568, 358, 'rgba(20,26,51,0.6)', 2);

  // lever frame — difference: lever 3 pulled
  rr(c, 128, 452, 300, 34, 6); fill(c, '#2c1c10');
  const leverCols = ['#d94f3d', '#f2b544', '#4ade80', '#3d7bd9', '#f6ead2', '#d94f3d', '#2e7f86', '#f2b544'];
  for (let i = 0; i < 8; i++) {
    const lx = 156 + i * 36;
    const pulled = i === 2 && changed('lever');
    const tilt = pulled ? 26 : -8;
    line(c, lx, 458, lx + tilt, 392, '#c8ccd8', 7);
    circ(c, lx + tilt, 388, 11, leverCols[i]);
    circ(c, lx + tilt, 388, 11, 'rgba(0,0,0,0)'); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.stroke();
    text(c, String(i + 1), lx, 472, 13, CREAM);
  }
  text(c, 'LEVER FRAME', 278, 509, 12, 'rgba(246,234,210,0.75)');

  // signalman's chair + cat — difference: paw raised
  rr(c, 486, 420, 66, 12, 4); fill(c, '#6b4630');
  line(c, 496, 432, 496, 478, '#4a2f1e', 7); line(c, 542, 432, 542, 478, '#4a2f1e', 7);
  rr(c, 540, 372, 12, 52, 4); fill(c, '#6b4630');
  cat(c, 514, 408, 0.95, '#7a7fa8', changed('boxCat'));
  // coat and cap on wall hooks, boots below
  c.beginPath();
  c.moveTo(34, 492); c.lineTo(40, 442); c.quadraticCurveTo(52, 434, 64, 442);
  c.lineTo(70, 492); c.closePath(); fill(c, '#274156');
  line(c, 52, 442, 52, 492, 'rgba(0,0,0,0.3)', 3);
  circ(c, 52, 462, 3, GOLD); circ(c, 52, 478, 3, GOLD);
  rr(c, 38, 424, 28, 7, 3); fill(c, '#141a33'); rr(c, 43, 412, 18, 13, 3); fill(c, '#141a33');
  rr(c, 96, 486, 30, 14, 4); fill(c, '#141a33'); rr(c, 132, 486, 30, 14, 4); fill(c, '#141a33');
}

/* ---------------- Scene 3 · The Night Express Carriage ---------------- */

function drawCarriage(c, changed) {
  c.fillStyle = '#3d2b3f'; c.fillRect(0, 0, PANEL.w, PANEL.h);
  c.fillStyle = '#2c1f30'; c.fillRect(0, 0, PANEL.w, 44); // ceiling
  for (let i = 0; i < 6; i++) line(c, i * 110, 44, i * 110 + 40, 0, 'rgba(246,234,210,0.1)', 5);
  c.fillStyle = '#241a2c'; c.fillRect(0, 472, PANEL.w, 48); // floor
  for (let i = 0; i < 10; i++) line(c, i * 64, 472, i * 64 - 22, 520, 'rgba(246,234,210,0.08)', 3);
  // wall panelling
  for (let i = 0; i < 5; i++) {
    rr(c, 14 + i * 118, 238, 104, 150, 6);
    c.strokeStyle = 'rgba(242,181,68,0.35)'; c.lineWidth = 3; c.stroke();
  }

  // luggage rack — difference: the green case turns burgundy
  line(c, 30, 118, 566, 118, '#c8a86a', 5);
  for (let i = 0; i < 12; i++) line(c, 44 + i * 46, 118, 44 + i * 46, 104, '#c8a86a', 3);
  rr(c, 60, 66, 92, 40, 7); fill(c, '#8a653f');
  line(c, 60, 86, 152, 86, 'rgba(0,0,0,0.3)', 4);
  rr(c, 272, 58, 96, 48, 7); fill(c, changed('rackCase') ? '#7a2436' : '#2e7d4f');
  line(c, 272, 82, 368, 82, 'rgba(0,0,0,0.3)', 4);
  rr(c, 306, 58, 12, 48, 2); fill(c, '#4a2f1e');
  circ(c, 292, 72, 7, CREAM); text(c, 'OSLO', 340, 94, 10, CREAM);
  rr(c, 430, 72, 76, 36, 16); fill(c, '#5d4a7a'); // hat box
  circ(c, 468, 90, 10, GOLD);

  // windows — difference: the moon wanes
  for (let i = 0; i < 3; i++) {
    const wx = 52 + i * 186;
    rr(c, wx, 132, 132, 118, 10); fill(c, '#141d4a');
    c.save(); rr(c, wx, 132, 132, 118, 10); c.clip();
    stars(c, PANEL.w, 230, 22, 20 + i);
    c.beginPath(); c.moveTo(wx, 238); c.quadraticCurveTo(wx + 66, 206, wx + 132, 234);
    c.lineTo(wx + 132, 250); c.lineTo(wx, 250); fill(c, '#232a52');
    for (let t = 0; t < 4; t++) { // passing telegraph poles
      line(c, wx + 18 + t * 34, 250, wx + 18 + t * 34, 196, 'rgba(10,12,28,0.85)', 4);
      line(c, wx + 8 + t * 34, 204, wx + 28 + t * 34, 204, 'rgba(10,12,28,0.85)', 3);
    }
    if (i === 0) {
      glow(c, wx + 66, 168, 44, 'rgba(246,234,210,0.4)');
      circ(c, wx + 66, 168, 21, CREAM);
      if (changed('moon')) circ(c, wx + 79, 160, 18, '#141d4a'); // bite taken out
      else { circ(c, wx + 59, 161, 4, '#e2d3ae'); circ(c, wx + 73, 176, 3.4, '#e2d3ae'); }
    }
    if (i === 2) { // distant lit farmhouse
      rr(c, wx + 74, 214, 34, 22, 2); fill(c, '#2c2340');
      rr(c, wx + 84, 220, 10, 10, 1); fill(c, '#ffd98a');
    }
    c.restore();
    rr(c, wx, 132, 132, 118, 10); c.strokeStyle = '#c8a86a'; c.lineWidth = 5; c.stroke();
    line(c, wx + 66, 132, wx + 66, 250, '#c8a86a', 4);
  }

  // hanging straps — difference: the middle loop turns crimson
  const strapX = [392, 452, 512];
  strapX.forEach((sx, i) => {
    const crimson = i === 1 && changed('strap');
    line(c, sx, 118, sx, 158, crimson ? '#7a2436' : '#8a653f', 6);
    c.beginPath(); c.arc(sx, 176, 17, 0, Math.PI * 2);
    c.strokeStyle = crimson ? '#c23b54' : '#a87c4f'; c.lineWidth = 7; c.stroke();
  });
  // carriage lamps
  for (const lx of [210, 404]) {
    glow(c, lx, 66, 52, 'rgba(255,205,110,0.35)');
    circ(c, lx, 66, 13, '#ffd98a');
    c.beginPath(); c.arc(lx, 66, 17, Math.PI, 0); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
  }

  // seats (deep red plush) + passengers
  const seat = (x) => {
    rr(c, x, 330, 150, 118, 16); fill(c, '#7a2436');
    rr(c, x, 330, 150, 30, 14); fill(c, '#8f2f42');
    for (let b = 0; b < 4; b++) circ(c, x + 24 + b * 34, 392, 4, 'rgba(0,0,0,0.35)');
    rr(c, x - 6, 430, 162, 26, 10); fill(c, '#5d1a29');
  };
  seat(28); seat(224); seat(420);
  // passenger 1: reading the paper — difference: headline changes
  person(c, 76, 356, 0.92, '#274156', '#141a33');
  rr(c, 118, 302, 104, 62, 3); fill(c, CREAM);
  rr(c, 118, 302, 104, 62, 3); c.strokeStyle = '#b8a888'; c.lineWidth = 2; c.stroke();
  text(c, 'THE NIGHT MAIL', 170, 315, 9.5, INK, 'center', '700', 92);
  text(c, changed('headline') ? 'CAT DRIVES' : 'TRAIN LATE', 170, 334, 13.5, RED, 'center', '700', 92);
  text(c, changed('headline') ? 'THE EXPRESS!' : 'BY NINE MINS', 170, 351, 10.5, INK, 'center', '700', 92);
  // passenger 2: sleeping lady
  person(c, 300, 360, 0.92, '#5d4a7a', '#3d2b4f');
  circ(c, 300, 316, 17, '#e8b98d');
  c.beginPath(); c.ellipse(300, 302, 30, 9, -0.12, 0, Math.PI * 2); fill(c, '#3d2b4f');
  // hat feather — difference: teal becomes magenta
  c.beginPath();
  c.moveTo(320, 300); c.quadraticCurveTo(344, 274, 340, 254);
  c.quadraticCurveTo(330, 276, 316, 294); c.closePath();
  fill(c, changed('feather') ? '#e87aa8' : TEAL);
  line(c, 320, 300, 338, 260, 'rgba(20,26,51,0.5)', 2.5);
  text(c, 'z', 336, 300, 20, 'rgba(246,234,210,0.85)');
  text(c, 'z', 350, 284, 14, 'rgba(246,234,210,0.6)');
  // table between seats 2 and 3 — differences: second teacup, flower opens
  rr(c, 372, 404, 96, 12, 4); fill(c, '#6b4630');
  line(c, 420, 416, 420, 468, '#4a2f1e', 8);
  const cup = (cx, col) => {
    rr(c, cx, 382, 28, 20, 4); fill(c, col);
    c.beginPath(); c.arc(cx + 32, 392, 7, -1.2, 1.2); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    line(c, cx + 8, 376, cx + 12, 366, 'rgba(240,240,248,0.7)', 3);
  };
  cup(384, CREAM);
  if (changed('teacup')) cup(416, RED);
  // flower vase
  c.beginPath(); c.moveTo(504, 404); c.lineTo(510, 376); c.lineTo(522, 376); c.lineTo(528, 404);
  c.closePath(); fill(c, TEAL);
  line(c, 516, 376, 516, 356, '#2e7d4f', 4);
  if (changed('flower')) {
    for (let p = 0; p < 6; p++) {
      const a = p / 6 * Math.PI * 2;
      circ(c, 516 + Math.cos(a) * 11, 346 + Math.sin(a) * 11, 8, '#e87aa8');
    }
    circ(c, 516, 346, 7, GOLD);
  } else {
    c.beginPath(); c.ellipse(516, 348, 8, 13, 0, 0, Math.PI * 2); fill(c, '#b84a78');
    line(c, 516, 360, 506, 368, '#2e7d4f', 4);
  }
  // conductor standing right — difference: ticket gets punched
  person(c, 534, 424, 1.14, '#1f2a4a', '#141a33');
  circ(c, 534, 372, 4, GOLD); circ(c, 534, 392, 4, GOLD); circ(c, 534, 412, 4, GOLD);
  rr(c, 550, 430, 38, 26, 3); fill(c, CREAM);
  text(c, 'TICKET', 569, 439, 9, INK);
  if (changed('ticket')) circ(c, 569, 449, 5.5, '#3d2b3f'); // punched hole
  else text(c, '· · ·', 569, 449, 11, '#8a7a5a');
  // under-seat stowaway — difference: eyes open in the dark
  c.beginPath(); c.ellipse(96, 470, 62, 20, 0, 0, Math.PI * 2); fill(c, 'rgba(8,6,16,0.75)');
  if (changed('underCat')) {
    glow(c, 96, 464, 34, 'rgba(255,220,140,0.25)');
    circ(c, 82, 464, 6, '#ffd98a'); circ(c, 110, 464, 6, '#ffd98a');
    circ(c, 82, 464, 2.4, INK); circ(c, 110, 464, 2.4, INK);
    line(c, 60, 458, 44, 452, 'rgba(246,234,210,0.7)', 2);
    line(c, 132, 458, 148, 452, 'rgba(246,234,210,0.7)', 2);
  } else {
    rr(c, 62, 452, 68, 26, 5); fill(c, '#5d3b3a'); // only a forgotten case
    line(c, 62, 465, 130, 465, 'rgba(0,0,0,0.35)', 3);
  }
  // spilled playing cards + a dropped glove on the floor
  for (const [cx, cy, rot] of [[250, 492, 0.3], [282, 500, -0.2], [316, 490, 0.55]]) {
    c.save(); c.translate(cx, cy); c.rotate(rot);
    rr(c, -13, -18, 26, 36, 3); fill(c, CREAM);
    text(c, 'A', 0, 0, 15, RED);
    c.restore();
  }
  c.beginPath(); c.ellipse(452, 496, 20, 9, 0.4, 0, Math.PI * 2); fill(c, '#e8dcc0');
}

const PAINTERS = { platform: drawPlatform, signalbox: drawSignalBox, carriage: drawCarriage };

/** Paint one panel of a scene. side 'A' = before, side 'B' = after. */
export function paintScene(c, scene, side) {
  c.save();
  rr(c, 0, 0, PANEL.w, PANEL.h, 14); c.clip();
  PAINTERS[scene.id](c, (id) => side === 'B');
  // gentle vignette so both panels feel like framed prints
  const v = c.createRadialGradient(PANEL.w / 2, PANEL.h / 2, PANEL.h * 0.42, PANEL.w / 2, PANEL.h / 2, PANEL.h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,6,20,0.34)');
  c.fillStyle = v; c.fillRect(0, 0, PANEL.w, PANEL.h);
  c.restore();
  rr(c, 1, 1, PANEL.w - 2, PANEL.h - 2, 14);
  c.strokeStyle = 'rgba(242,181,68,0.75)'; c.lineWidth = 2.5; c.stroke();
}

export { rr, circ, line, text, glow, INK, CREAM, GOLD, RED, TEAL };
