// Staged states for the maker's screenshots (?shot=cover|hint|carriage|ledger).
// Each stage is a real moment of play reached through the game's own state,
// and the counter is honest. The staging is deliberately quiet — at most
// two find-rings in any shot — so the differences themselves, not the
// markers, are what a viewer studies first.

import { SCENES } from './config.js';

function stage(state, sceneIdx, foundIds, extra) {
  state.sceneIdx = sceneIdx;
  state.found = new Set(foundIds);
  state.foundAt = {};
  for (const id of foundIds) state.foundAt[id] = -10000; // rings settled, not mid-pop
  state.score = extra.score;
  state.combo = extra.combo;
  state.bestCombo = extra.combo;
  state.mistakes = extra.mistakes ?? 1;
  state.hintsUsed = extra.hintsUsed ?? 0;
  state.hintsLeft = extra.hintsLeft;
  state.timeLeft = extra.timeLeft;
  state.message = extra.message;
  state.phase = extra.phase || 'playing';
  state.hintId = extra.hintId || null;
  state.hintUntil = extra.hintId ? Number.MAX_SAFE_INTEGER : 0;
  state.cursor = extra.cursor || { x: 300, y: 260 };
  state.cursorOn = Boolean(extra.cursorOn);
  return state;
}

export const SHOT_STAGES = {
  // Cover: Scene 1, one find ringed (the signal); the other four differences
  // — clock, cat, bunting, poster — sit in plain sight, unmarked.
  cover: (s) => stage(s, 0, ['signal'], {
    score: 100, combo: 1, hintsLeft: 3, timeLeft: 132,
    message: 'One found — four still hiding. Marmalade was on that bench…',
    cursor: { x: 152, y: 402 }, cursorOn: false,
  }),
  // Scene 2 pristine apart from a live hint ring around the pulled lever:
  // no ticks yet, score carried over from the platform.
  hint: (s) => stage(s, 1, [], {
    score: 425, combo: 0, hintsLeft: 2, hintsUsed: 1, mistakes: 0, timeLeft: 161,
    message: 'Hint: something in the lever frame was touched. Follow the brass ring.',
    hintId: 'lever',
  }),
  // Scene 3 early in the hunt: two ringed, seven to go, combo running.
  carriage: (s) => stage(s, 2, ['feather', 'flower'], {
    score: 1125, combo: 2, hintsLeft: 2, hintsUsed: 1, mistakes: 1, timeLeft: 168,
    message: 'Two uncovered — seven still hiding in the sleeping carriage.',
  }),
  // Finale: every difference in Scene 3 ringed, ledger card stamped.
  ledger: (s) => stage(s, 2, SCENES[2].differences.map((d) => d.id), {
    score: 2310, combo: 9, hintsLeft: 1, timeLeft: 58, mistakes: 2, hintsUsed: 2,
    message: 'Case closed. Marmalade rode the night express after all.',
    phase: 'ledger',
  }),
};

export function applyShotStage(state, name) {
  const fn = SHOT_STAGES[name];
  if (!fn) return false;
  fn(state);
  state.staged = true;
  return true;
}
