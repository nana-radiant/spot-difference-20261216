// Game state, scoring, combo timer, hints, and safe localStorage persistence.

import { LEVELS, getLevel } from './differences.js';

const STORAGE_KEY = 'lantern_ledger_night_train_v1';
export const COMBO_WINDOW_SEC = 6.0;
export const WRONG_PENALTY_SEC = 5;
export const HINT_COST = 50;
export const HINTS_PER_LEVEL = 3;
export const HINT_DURATION_SEC = 2.6;

export function loadProgress() {
  const fallback = {
    unlockedCount: 1,
    stars: new Array(LEVELS.length).fill(0),
    bestScores: new Array(LEVELS.length).fill(0),
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const unlockedCount = Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedCount) || 1));
    const stars = LEVELS.map((_, i) => Math.max(0, Math.min(3, Number(parsed.stars?.[i]) || 0)));
    const bestScores = LEVELS.map((_, i) => Math.max(0, Number(parsed.bestScores?.[i]) || 0));
    return { unlockedCount, stars, bestScores };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedCount: progress.unlockedCount,
      stars: progress.stars,
      bestScores: progress.bestScores,
    }));
  } catch {
    // Ignore storage quota / privacy mode failures cleanly.
  }
}

export function createInitialState(seedOverride = null, shotMode = null) {
  return {
    screen: 'title', // 'title' | 'play'
    shotMode,
    seedOverride,
    frozen: Boolean(shotMode),
    progress: loadProgress(),
    levelIndex: 0,
    level: getLevel(0),
    seed: getLevel(0).defaultSeed,
    foundIds: new Set(),
    foundMarks: [], // { id, x, y, age, pop }
    score: 0,
    findsScore: 0,
    timeBonus: 0,
    hintPenalty: 0,
    combo: 1,
    comboTimer: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    wrongClicks: 0,
    totalClicks: 0,
    timeRemaining: getLevel(0).timeLimit,
    timeLimit: getLevel(0).timeLimit,
    paused: false,
    status: 'idle', // 'idle' | 'playing' | 'paused' | 'complete' | 'gameover'
    starsEarned: 0,
    accuracy: 100,
    activeHint: null, // { diffId, cx, cy, r, remaining, duration }
    ripples: [], // { panel, x, y, age, duration }
    particles: [], // { panel, x, y, vx, vy, color, size, age, life }
    floaters: [], // { panel, x, y, text, color, age, duration }
    shakePanel: null, // 'left' | 'right' | null
    shakeTimer: 0,
    activePanel: 'left',
    reticle: { x: 320, y: 280, visible: false },
    pointer: { panel: null, x: 320, y: 280, inside: false },
    lens: { active: false, heldKey: false, heldMouse: false, toggled: false, panel: 'right', x: 320, y: 280 },
    muted: false,
  };
}

export function startLevelState(state, levelIndex) {
  const level = getLevel(levelIndex);
  state.screen = 'play';
  state.levelIndex = level.index;
  state.level = level;
  state.seed = state.seedOverride !== null ? state.seedOverride * 31 + level.index * 17 : level.defaultSeed;
  state.foundIds = new Set();
  state.foundMarks = [];
  state.score = 0;
  state.findsScore = 0;
  state.timeBonus = 0;
  state.hintPenalty = 0;
  state.combo = 1;
  state.comboTimer = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.wrongClicks = 0;
  state.totalClicks = 0;
  state.timeLimit = level.timeLimit;
  state.timeRemaining = level.timeLimit;
  state.paused = false;
  state.status = 'playing';
  state.starsEarned = 0;
  state.accuracy = 100;
  state.activeHint = null;
  state.ripples = [];
  state.particles = [];
  state.floaters = [];
  state.shakePanel = null;
  state.shakeTimer = 0;
  state.activePanel = 'left';
  state.reticle = { x: 320, y: 280, visible: false };
  state.lens.active = false;
  state.lens.heldKey = false;
  state.lens.heldMouse = false;
  state.lens.toggled = false;
}

export function registerCorrectFind(state, diff, panel) {
  if (state.foundIds.has(diff.id)) return null;
  state.totalClicks += 1;

  if (state.comboTimer > 0) {
    state.combo = Math.min(4, state.combo + 1);
  } else {
    state.combo = 1;
  }
  state.comboTimer = COMBO_WINDOW_SEC;

  const points = 100 * state.combo;
  state.findsScore += points;
  state.score += points;

  state.foundIds.add(diff.id);
  state.foundMarks.push({ id: diff.id, x: diff.x, y: diff.y, age: 0, pop: 1 });

  if (state.activeHint && state.activeHint.diffId === diff.id) {
    state.activeHint = null;
  }

  // Spawn sparkle particles on both panels
  const colors = ['#e6be63', '#f5ecd7', '#d95448', '#7ea38a'];
  for (const side of ['left', 'right']) {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + (i % 2) * 0.18;
      const speed = 42 + (i % 4) * 24;
      state.particles.push({
        panel: side,
        x: diff.x,
        y: diff.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        color: colors[i % colors.length],
        size: 2.6 + (i % 3) * 1.1,
        age: 0,
        life: 0.65 + (i % 3) * 0.14,
      });
    }
    state.floaters.push({
      panel: side,
      x: diff.x,
      y: diff.y - 18,
      text: state.combo > 1 ? `+${points} (x${state.combo})` : `+${points}`,
      color: '#faf5e8',
      accent: '#c99b3b',
      age: 0,
      duration: 1.15,
    });
  }

  // Check level completion
  const completed = state.foundIds.size >= state.level.differences.length;
  if (completed) {
    completeLevelState(state);
  }
  return { points, combo: state.combo, completed };
}

export function registerWrongClick(state, panel, x, y) {
  state.totalClicks += 1;
  state.wrongClicks += 1;
  state.combo = 1;
  state.comboTimer = 0;
  state.timeRemaining = Math.max(0, state.timeRemaining - WRONG_PENALTY_SEC);
  state.shakePanel = panel;
  state.shakeTimer = 0.34;
  state.ripples.push({ panel, x, y, age: 0, duration: 0.65 });
  state.floaters.push({
    panel,
    x,
    y: y - 14,
    text: `-${WRONG_PENALTY_SEC}s`,
    color: '#faf5e8',
    accent: '#d95448',
    age: 0,
    duration: 0.95,
  });

  if (state.timeRemaining <= 0) {
    state.status = 'gameover';
  }
}

export function triggerHintState(state) {
  if (state.status !== 'playing' || state.hintsLeft <= 0) return null;
  const unfound = state.level.differences.filter((d) => !state.foundIds.has(d.id));
  if (unfound.length === 0) return null;

  const target = unfound[0];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintPenalty += HINT_COST;
  state.score = Math.max(0, state.score - HINT_COST);

  // Offset circle center deterministically so it highlights the REGION, not exact pinpoint
  const angle = ((target.x * 13 + target.y * 7 + state.seed) % 360) * (Math.PI / 180);
  const offset = 16;
  const cx = Math.max(76, Math.min(564, target.x + Math.cos(angle) * offset));
  const cy = Math.max(76, Math.min(484, target.y + Math.sin(angle) * offset));

  state.activeHint = {
    diffId: target.id,
    cx,
    cy,
    r: 68,
    remaining: HINT_DURATION_SEC,
    duration: HINT_DURATION_SEC,
  };
  return state.activeHint;
}

export function completeLevelState(state, persist = true) {
  state.status = 'complete';
  const totalFinds = state.level.differences.length;
  const clicks = Math.max(totalFinds, state.totalClicks);
  state.accuracy = Math.round((totalFinds / clicks) * 100);
  state.timeBonus = Math.round(state.timeRemaining * 5);
  state.score = Math.max(0, state.findsScore - state.hintPenalty) + state.timeBonus;

  let stars = 1;
  if (state.accuracy >= 82 && state.timeRemaining >= 40 && state.hintsUsed <= 1) {
    stars = 3;
  } else if (state.accuracy >= 65 || state.timeRemaining >= 20) {
    stars = 2;
  }
  state.starsEarned = stars;

  if (persist && !state.shotMode) {
    const idx = state.levelIndex;
    state.progress.stars[idx] = Math.max(state.progress.stars[idx], stars);
    state.progress.bestScores[idx] = Math.max(state.progress.bestScores[idx], state.score);
    if (idx + 1 < LEVELS.length) {
      state.progress.unlockedCount = Math.max(state.progress.unlockedCount, idx + 2);
    }
    saveProgress(state.progress);
  }
}

export function tickState(state, dt) {
  if (state.frozen) return;

  // Update visual animations even if just completed
  for (const mark of state.foundMarks) {
    mark.age += dt;
  }
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    state.ripples[i].age += dt;
    if (state.ripples[i].age >= state.ripples[i].duration) state.ripples.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    if (p.age >= p.life) state.particles.splice(i, 1);
  }
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    const f = state.floaters[i];
    f.age += dt;
    f.y -= 28 * dt;
    if (f.age >= f.duration) state.floaters.splice(i, 1);
  }

  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.shakeTimer === 0) state.shakePanel = null;
  }

  if (state.status !== 'playing') return;

  // Countdown timer
  state.timeRemaining = Math.max(0, state.timeRemaining - dt);
  if (state.timeRemaining <= 0) {
    state.status = 'gameover';
    return;
  }

  // Combo decay window
  if (state.comboTimer > 0) {
    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer === 0) {
      state.combo = 1;
    }
  }

  // Active hint countdown
  if (state.activeHint) {
    state.activeHint.remaining -= dt;
    if (state.activeHint.remaining <= 0) {
      state.activeHint = null;
    }
  }
}

export function formatClock(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
