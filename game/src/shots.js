// Staged states for the maker's screenshots (?shot=cover|hint|carriage|ledger).
// Each stage is a real moment of play reached through the game's own state:
// some differences already ringed, several still hiding, the counter honest.
// The cover is playable on purpose — two found, three left, and an invitation.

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
  // Cover: Scene 1 mid-hunt. Clock + signal ringed; cat, suitcase, poster hide.
  cover: (s) => stage(s, 0, ['clock', 'signal'], {
    score: 225, combo: 2, hintsLeft: 3, timeLeft: 118,
    message: 'Two found — three still hiding. The cat was on that bench… can you spot them all?',
    cursor: { x: 152, y: 402 }, cursorOn: false,
  }),
  // Scene 2 with a live hint ring around the pulled lever.
  hint: (s) => stage(s, 1, ['windowTrain', 'calendar', 'telephone'], {
    score: 640, combo: 3, hintsLeft: 2, timeLeft: 96,
    message: 'Hint: something in the lever frame was touched. Follow the brass ring.',
    hintId: 'lever',
  }),
  // Scene 3 deep in the hunt: six ringed, three to go, combo running.
  carriage: (s) => stage(s, 2, ['moon', 'rackCase', 'headline', 'feather', 'flower', 'underCat'], {
    score: 1480, combo: 4, hintsLeft: 1, timeLeft: 74,
    message: 'Six uncovered in the sleeping carriage — a strap, a teacup and a ticket remain.',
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
