// Lantern & Ledger — the Night Train
// Entry point: boot, DOM bindings, mouse/keyboard input, deterministic shot hooks, and rAF loop.

import { LEVELS, SCENE_W, SCENE_H, findDifferenceAt, isAlreadyFoundAt } from './differences.js';
import {
  createInitialState,
  startLevelState,
  registerCorrectFind,
  registerWrongClick,
  triggerHintState,
  completeLevelState,
  tickState,
  formatClock,
} from './state.js';
import { SoundEngine } from './audio.js';
import { SceneRenderer, renderThumbnail } from './render.js';

// -------------------- Query Parsing --------------------

function parseQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const rawShot = (params.get('shot') || '').trim().toLowerCase();
  const validShots = new Set(['play', 'title', 'hint', 'complete']);
  const shot = validShots.has(rawShot) ? rawShot : null;
  const seedRaw = params.get('seed');
  const seedParsed = seedRaw !== null && seedRaw.trim() !== '' ? Number(seedRaw) : NaN;
  const seed = Number.isFinite(seedParsed) ? Math.trunc(seedParsed) : null;
  return { shot, seed };
}

// -------------------- DOM References --------------------

const dom = {
  titleScreen: document.getElementById('title-screen'),
  gameScreen: document.getElementById('game-screen'),
  levelGrid: document.getElementById('level-grid'),
  titleMuteBtn: document.getElementById('title-mute-btn'),

  hudCarriageNum: document.getElementById('hud-carriage-num'),
  hudLevelName: document.getElementById('hud-level-name'),
  hudFoundText: document.getElementById('hud-found-text'),
  hudPips: document.getElementById('hud-pips'),
  hudScore: document.getElementById('hud-score'),
  hudCombo: document.getElementById('hud-combo'),
  comboBox: document.getElementById('combo-box'),
  hudHintsCount: document.getElementById('hud-hints-count'),
  timerGroup: document.querySelector('.timer-group'),
  timerFill: document.getElementById('timer-fill'),
  hudTimer: document.getElementById('hud-timer'),

  btnHint: document.getElementById('btn-hint'),
  btnLens: document.getElementById('btn-lens'),
  btnMute: document.getElementById('btn-mute'),
  muteLabel: document.getElementById('mute-label'),
  btnPause: document.getElementById('btn-pause'),
  btnMenu: document.getElementById('btn-menu'),

  panelLeftWrap: document.getElementById('panel-left-wrap'),
  panelRightWrap: document.getElementById('panel-right-wrap'),
  canvasLeft: document.getElementById('canvas-left'),
  canvasRight: document.getElementById('canvas-right'),

  overlayComplete: document.getElementById('overlay-complete'),
  completeTitle: document.getElementById('complete-title'),
  completeSubtitle: document.getElementById('complete-subtitle'),
  completeStars: document.getElementById('complete-stars'),
  bdFinds: document.getElementById('bd-finds'),
  bdTime: document.getElementById('bd-time'),
  bdAccuracy: document.getElementById('bd-accuracy'),
  bdTotal: document.getElementById('bd-total'),
  btnNextLevel: document.getElementById('btn-next-level'),
  btnReplayComplete: document.getElementById('btn-replay-complete'),
  btnMenuComplete: document.getElementById('btn-menu-complete'),

  overlayPause: document.getElementById('overlay-pause'),
  btnResume: document.getElementById('btn-resume'),
  btnRestartPause: document.getElementById('btn-restart-pause'),
  btnMenuPause: document.getElementById('btn-menu-pause'),

  overlayGameover: document.getElementById('overlay-gameover'),
  gameoverSummary: document.getElementById('gameover-summary'),
  btnRetry: document.getElementById('btn-retry'),
  btnMenuGameover: document.getElementById('btn-menu-gameover'),
};

// -------------------- Application Boot --------------------

const query = parseQueryParams();
const state = createInitialState(query.seed, query.shot);
const sound = new SoundEngine();
const renderer = new SceneRenderer(dom.canvasLeft, dom.canvasRight);
const heldArrows = new Set();

function syncLensFlag() {
  state.lens.active = Boolean(state.lens.heldKey || state.lens.heldMouse || state.lens.toggled);
  dom.btnLens.classList.toggle('active', state.lens.active);
}

function updateMuteUI() {
  dom.muteLabel.textContent = state.muted ? 'Muted' : 'Sound';
  dom.btnMute.classList.toggle('active', state.muted);
  dom.titleMuteBtn.textContent = state.muted ? 'Sound: Off' : 'Sound: On';
}

function buildTitleCards() {
  dom.levelGrid.innerHTML = '';
  const { unlockedCount, stars } = state.progress;

  LEVELS.forEach((lvl, idx) => {
    const locked = idx >= unlockedCount;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card${locked ? ' locked' : ''}`;
    card.disabled = locked;
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label', `Carriage ${lvl.numeral}: ${lvl.name}, ${lvl.differences.length} differences${locked ? ', locked' : ''}`);

    const previewWrap = document.createElement('div');
    previewWrap.className = 'card-preview-wrap';

    const previewCanvas = document.createElement('canvas');
    previewCanvas.className = 'card-preview';
    const previewSeed = state.seedOverride !== null ? state.seedOverride * 31 + idx * 17 : lvl.defaultSeed;
    renderThumbnail(previewCanvas, idx, previewSeed);
    previewWrap.appendChild(previewCanvas);

    const numTag = document.createElement('span');
    numTag.className = 'card-carriage-tag';
    numTag.textContent = `Carriage ${lvl.numeral}`;
    previewWrap.appendChild(numTag);

    const diffTag = document.createElement('span');
    diffTag.className = 'card-diff-tag';
    diffTag.textContent = `${lvl.differences.length} diffs`;
    previewWrap.appendChild(diffTag);

    if (locked) {
      const veil = document.createElement('div');
      veil.className = 'card-lock-veil';
      const emblem = document.createElement('span');
      emblem.className = 'lock-emblem';
      emblem.textContent = '×';
      const txt = document.createElement('span');
      txt.textContent = 'Locked';
      veil.appendChild(emblem);
      veil.appendChild(txt);
      previewWrap.appendChild(veil);
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const info = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'card-title';
    title.textContent = lvl.name;
    const sub = document.createElement('div');
    sub.className = 'card-sub';
    sub.textContent = lvl.subtitle;
    info.appendChild(title);
    info.appendChild(sub);

    const starBox = document.createElement('div');
    starBox.className = 'card-stars';
    const earned = stars[idx] || 0;
    for (let s = 1; s <= 3; s++) {
      const pip = document.createElement('span');
      pip.className = `star-pip${s <= earned ? ' earned' : ''}`;
      pip.textContent = '★';
      starBox.appendChild(pip);
    }

    body.appendChild(info);
    body.appendChild(starBox);
    card.appendChild(previewWrap);
    card.appendChild(body);

    if (!locked) {
      card.addEventListener('click', () => {
        sound.ensureStarted();
        enterLevel(idx);
      });
    }

    dom.levelGrid.appendChild(card);
  });
}

function showTitleScreen() {
  state.screen = 'title';
  state.status = 'idle';
  state.paused = false;
  dom.gameScreen.classList.add('hidden');
  dom.titleScreen.classList.remove('hidden');
  hideAllOverlays();
  buildTitleCards();
}

function enterLevel(levelIndex) {
  startLevelState(state, levelIndex);
  dom.titleScreen.classList.add('hidden');
  dom.gameScreen.classList.remove('hidden');
  hideAllOverlays();
  rebuildPips();
  syncPanelFocus();
  syncLensFlag();
  syncHUD();
  renderer.prepareLevel(state.levelIndex, state.seed);
  renderer.render(state, performance.now() / 1000);
}

function rebuildPips() {
  dom.hudPips.innerHTML = '';
  const total = state.level.differences.length;
  for (let i = 0; i < total; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    dom.hudPips.appendChild(pip);
  }
}

function syncPanelFocus() {
  dom.panelLeftWrap.classList.toggle('active-panel', state.activePanel === 'left');
  dom.panelRightWrap.classList.toggle('active-panel', state.activePanel === 'right');
}

function hideAllOverlays() {
  dom.overlayComplete.classList.add('hidden');
  dom.overlayPause.classList.add('hidden');
  dom.overlayGameover.classList.add('hidden');
}

function showCompleteOverlay() {
  hideAllOverlays();
  const total = state.level.differences.length;
  dom.completeTitle.textContent = `${state.level.name} Cleared`;
  dom.completeSubtitle.textContent = `All ${total} discrepancies entered into the carriage ledger.`;

  dom.completeStars.innerHTML = '';
  for (let s = 1; s <= 3; s++) {
    const span = document.createElement('span');
    span.className = `star${s <= state.starsEarned ? ' lit' : ''}`;
    span.textContent = '★';
    dom.completeStars.appendChild(span);
  }

  dom.bdFinds.textContent = String(Math.max(0, state.findsScore - state.hintPenalty));
  dom.bdTime.textContent = `+${state.timeBonus}`;
  dom.bdAccuracy.textContent = `${state.accuracy}%`;
  dom.bdTotal.textContent = String(state.score);

  const hasNext = state.levelIndex + 1 < LEVELS.length;
  dom.btnNextLevel.classList.toggle('hidden', !hasNext);
  dom.overlayComplete.classList.remove('hidden');
}

function showGameOverOverlay() {
  hideAllOverlays();
  const found = state.foundIds.size;
  const total = state.level.differences.length;
  dom.gameoverSummary.textContent = `You logged ${found} of ${total} discrepancies before the night signal rang.`;
  dom.overlayGameover.classList.remove('hidden');
}

function syncHUD() {
  const found = state.foundIds.size;
  const total = state.level.differences.length;
  const remaining = Math.max(0, total - found);

  dom.hudCarriageNum.textContent = `Carriage ${state.level.numeral}`;
  dom.hudLevelName.textContent = state.level.name;
  dom.hudFoundText.textContent = `${found} of ${total} found · ${remaining} to go`;

  const pips = dom.hudPips.children;
  for (let i = 0; i < pips.length; i++) {
    pips[i].classList.toggle('found', i < found);
  }

  dom.hudScore.textContent = String(state.score);
  dom.hudCombo.textContent = `×${state.combo}`;
  dom.comboBox.classList.toggle('hot', state.combo > 1);
  dom.hudHintsCount.textContent = String(state.hintsLeft);
  dom.btnHint.disabled = state.hintsLeft <= 0 || state.status !== 'playing';

  const ratio = state.timeLimit > 0 ? Math.max(0, Math.min(1, state.timeRemaining / state.timeLimit)) : 0;
  dom.timerFill.style.width = `${(ratio * 100).toFixed(2)}%`;
  const isDanger = state.timeRemaining <= 30 || ratio <= 0.22;
  const isWarn = !isDanger && ratio <= 0.5;
  dom.timerFill.classList.toggle('warn', isWarn);
  dom.timerFill.classList.toggle('danger', isDanger);
  dom.timerGroup.classList.toggle('pulsing', state.timeRemaining <= 30 && state.status === 'playing' && !state.frozen);
  dom.hudTimer.textContent = formatClock(state.timeRemaining);
}

// -------------------- Gameplay Actions --------------------

function triggerPanelShake(side) {
  const el = side === 'left' ? dom.panelLeftWrap : dom.panelRightWrap;
  el.classList.remove('shake');
  // Force reflow so rapid wrong clicks re-trigger the CSS shake cleanly
  void el.offsetWidth;
  el.classList.add('shake');
}

function attemptMarkAt(side, sx, sy) {
  if (state.screen !== 'play' || state.status !== 'playing' || state.frozen) return;
  sound.ensureStarted();

  if (isAlreadyFoundAt(state.level, sx, sy, state.foundIds)) {
    return;
  }

  const hit = findDifferenceAt(state.level, sx, sy, state.foundIds);
  if (hit) {
    const res = registerCorrectFind(state, hit, side);
    if (res) {
      sound.playFindChime(res.combo);
      if (res.completed) {
        sound.playLevelComplete();
        showCompleteOverlay();
      }
    }
  } else {
    registerWrongClick(state, side, sx, sy);
    triggerPanelShake(side);
    sound.playWrongThud();
    if (state.status === 'gameover') {
      showGameOverOverlay();
    }
  }
  syncHUD();
}

function activateHint() {
  if (state.screen !== 'play' || state.status !== 'playing' || state.frozen) return;
  sound.ensureStarted();
  const hint = triggerHintState(state);
  if (hint) {
    sound.playHintShimmer();
    syncHUD();
  }
}

function togglePause() {
  if (state.screen !== 'play' || state.frozen) return;
  if (state.status === 'playing') {
    state.status = 'paused';
    state.paused = true;
    dom.overlayPause.classList.remove('hidden');
  } else if (state.status === 'paused') {
    state.status = 'playing';
    state.paused = false;
    dom.overlayPause.classList.add('hidden');
  }
  syncHUD();
}

function toggleMute() {
  sound.ensureStarted();
  state.muted = sound.toggleMute();
  updateMuteUI();
}

// -------------------- Pointer & Keyboard Wiring --------------------

function canvasPointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * SCENE_W;
  const y = ((event.clientY - rect.top) / rect.height) * SCENE_H;
  return {
    x: Math.max(0, Math.min(SCENE_W, x)),
    y: Math.max(0, Math.min(SCENE_H, y)),
  };
}

function bindCanvasEvents(canvas, side) {
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointermove', (e) => {
    if (state.frozen) return;
    const pt = canvasPointFromEvent(canvas, e);
    state.pointer.panel = side;
    state.pointer.x = pt.x;
    state.pointer.y = pt.y;
    state.pointer.inside = true;
    state.activePanel = side;
    state.reticle.visible = false;
    syncPanelFocus();

    state.lens.panel = side;
    state.lens.x = pt.x;
    state.lens.y = pt.y;
  });

  canvas.addEventListener('pointerleave', () => {
    if (state.frozen) return;
    if (state.pointer.panel === side) {
      state.pointer.inside = false;
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (state.frozen) return;
    sound.ensureStarted();
    const pt = canvasPointFromEvent(canvas, e);
    state.activePanel = side;
    state.pointer.panel = side;
    state.pointer.x = pt.x;
    state.pointer.y = pt.y;
    state.pointer.inside = true;
    state.lens.panel = side;
    state.lens.x = pt.x;
    state.lens.y = pt.y;
    syncPanelFocus();

    if (e.button === 2) {
      state.lens.heldMouse = true;
      syncLensFlag();
      return;
    }
    if (e.button === 0) {
      // Clicking while lens is open marks at lens center
      const mx = state.lens.active && state.lens.panel === side ? state.lens.x : pt.x;
      const my = state.lens.active && state.lens.panel === side ? state.lens.y : pt.y;
      attemptMarkAt(side, mx, my);
    }
  });
}

bindCanvasEvents(dom.canvasLeft, 'left');
bindCanvasEvents(dom.canvasRight, 'right');

window.addEventListener('pointerup', (e) => {
  if (e.button === 2 && state.lens.heldMouse) {
    state.lens.heldMouse = false;
    syncLensFlag();
  }
});

window.addEventListener('keydown', (e) => {
  const code = e.code;

  if (code === 'KeyM') {
    toggleMute();
    return;
  }

  if (state.screen !== 'play' || state.frozen) return;

  if (code === 'KeyP' || code === 'Escape') {
    if (state.status === 'playing' || state.status === 'paused') {
      e.preventDefault();
      togglePause();
    }
    return;
  }

  if (code === 'KeyR') {
    if (state.status === 'playing' || state.status === 'paused' || state.status === 'gameover') {
      e.preventDefault();
      enterLevel(state.levelIndex);
    }
    return;
  }

  if (state.status !== 'playing') return;

  if (code === 'KeyH') {
    e.preventDefault();
    activateHint();
    return;
  }

  if (code === 'KeyZ') {
    e.preventDefault();
    state.lens.heldKey = true;
    if (state.reticle.visible) {
      state.lens.panel = state.activePanel;
      state.lens.x = state.reticle.x;
      state.lens.y = state.reticle.y;
    } else if (state.pointer.inside && state.pointer.panel) {
      state.lens.panel = state.pointer.panel;
      state.lens.x = state.pointer.x;
      state.lens.y = state.pointer.y;
    } else {
      state.lens.panel = state.activePanel;
      state.lens.x = state.reticle.x;
      state.lens.y = state.reticle.y;
    }
    syncLensFlag();
    return;
  }

  if (code === 'Tab') {
    e.preventDefault();
    state.activePanel = state.activePanel === 'left' ? 'right' : 'left';
    state.reticle.visible = true;
    if (state.lens.active) state.lens.panel = state.activePanel;
    syncPanelFocus();
    return;
  }

  if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown') {
    e.preventDefault();
    heldArrows.add(code);
    state.reticle.visible = true;
    const step = e.shiftKey ? 28 : 10;
    if (code === 'ArrowLeft') state.reticle.x = Math.max(12, state.reticle.x - step);
    if (code === 'ArrowRight') state.reticle.x = Math.min(SCENE_W - 12, state.reticle.x + step);
    if (code === 'ArrowUp') state.reticle.y = Math.max(12, state.reticle.y - step);
    if (code === 'ArrowDown') state.reticle.y = Math.min(SCENE_H - 12, state.reticle.y + step);
    if (state.lens.active) {
      state.lens.panel = state.activePanel;
      state.lens.x = state.reticle.x;
      state.lens.y = state.reticle.y;
    }
    return;
  }

  if (code === 'Enter' || code === 'Space') {
    e.preventDefault();
    state.reticle.visible = true;
    attemptMarkAt(state.activePanel, state.reticle.x, state.reticle.y);
  }
});

window.addEventListener('keyup', (e) => {
  heldArrows.delete(e.code);
  if (e.code === 'KeyZ' && state.lens.heldKey) {
    state.lens.heldKey = false;
    syncLensFlag();
  }
});

// HUD & Overlay Buttons
dom.btnHint.addEventListener('click', activateHint);
dom.btnLens.addEventListener('click', () => {
  if (state.frozen) return;
  sound.ensureStarted();
  state.lens.toggled = !state.lens.toggled;
  if (state.lens.toggled) {
    state.lens.panel = state.pointer.inside && state.pointer.panel ? state.pointer.panel : state.activePanel;
    state.lens.x = state.pointer.inside ? state.pointer.x : state.reticle.x;
    state.lens.y = state.pointer.inside ? state.pointer.y : state.reticle.y;
  }
  syncLensFlag();
});
dom.btnMute.addEventListener('click', toggleMute);
dom.titleMuteBtn.addEventListener('click', toggleMute);
dom.btnPause.addEventListener('click', togglePause);
dom.btnMenu.addEventListener('click', () => {
  if (!state.frozen) showTitleScreen();
});

dom.btnNextLevel.addEventListener('click', () => {
  if (state.levelIndex + 1 < LEVELS.length) enterLevel(state.levelIndex + 1);
});
dom.btnReplayComplete.addEventListener('click', () => enterLevel(state.levelIndex));
dom.btnMenuComplete.addEventListener('click', showTitleScreen);

dom.btnResume.addEventListener('click', togglePause);
dom.btnRestartPause.addEventListener('click', () => enterLevel(state.levelIndex));
dom.btnMenuPause.addEventListener('click', showTitleScreen);

dom.btnRetry.addEventListener('click', () => enterLevel(state.levelIndex));
dom.btnMenuGameover.addEventListener('click', showTitleScreen);

// -------------------- Deterministic Screenshot Hooks --------------------

function applyShotMode(shot) {
  state.frozen = true;

  if (shot === 'title') {
    // First two carriages completed with stars, third unlocked, rest locked
    state.progress = {
      unlockedCount: 3,
      stars: [3, 2, 0, 0, 0, 0],
      bestScores: [1720, 1480, 0, 0, 0, 0],
    };
    showTitleScreen();
    return;
  }

  if (shot === 'play') {
    // Carriage III (Dining Car): 3 of 8 pre-found, plausible mid-game HUD, frozen
    enterLevel(2);
    const presetIds = ['chandelier-globe', 'left-lamp-shade', 'right-tart'];
    for (const id of presetIds) {
      const diff = state.level.differences.find((d) => d.id === id);
      if (diff) {
        state.foundIds.add(diff.id);
        state.foundMarks.push({ id: diff.id, x: diff.x, y: diff.y, age: 1.5, pop: 0 });
      }
    }
    state.score = 500;
    state.findsScore = 500;
    state.combo = 2;
    state.comboTimer = 4.2;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.timeRemaining = 107; // 01:47
    state.status = 'playing';
    syncHUD();
    renderer.render(state, 0);
    return;
  }

  if (shot === 'hint') {
    // Carriage IV (Library Car): 4 of 9 pre-found, hint region pulse static, magnifier lens open on altered panel
    enterLevel(3);
    const presetIds = ['hourglass-shelf', 'chair-pillow', 'teapot-lid', 'rug-medallion'];
    for (const id of presetIds) {
      const diff = state.level.differences.find((d) => d.id === id);
      if (diff) {
        state.foundIds.add(diff.id);
        state.foundMarks.push({ id: diff.id, x: diff.x, y: diff.y, age: 1.5, pop: 0 });
      }
    }
    state.score = 750;
    state.findsScore = 800;
    state.hintPenalty = 50;
    state.combo = 2;
    state.comboTimer = 3.5;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.timeRemaining = 124; // 02:04
    state.status = 'playing';

    // Static hint pulse around unfound map-compass region (upper center)
    const hintTarget = state.level.differences.find((d) => d.id === 'map-compass');
    if (hintTarget) {
      state.activeHint = {
        diffId: hintTarget.id,
        cx: hintTarget.x - 12,
        cy: hintTarget.y + 8,
        r: 68,
        remaining: 2.0,
        duration: 2.6,
      };
    }

    // Magnifier lens statically open on the Altered panel over the gramophone horn & leaning folio area
    state.activePanel = 'right';
    syncPanelFocus();
    state.lens.active = true;
    state.lens.toggled = true;
    state.lens.panel = 'right';
    state.lens.x = 118;
    state.lens.y = 338;
    dom.btnLens.classList.add('active');

    syncHUD();
    renderer.render(state, 0);
    return;
  }

  if (shot === 'complete') {
    // Carriage II (Sleeper Berths): all 8 found, all rings visible, complete overlay with 3 stars & breakdown
    enterLevel(1);
    for (const diff of state.level.differences) {
      state.foundIds.add(diff.id);
      state.foundMarks.push({ id: diff.id, x: diff.x, y: diff.y, age: 2.0, pop: 0 });
    }
    state.totalClicks = 9;
    state.wrongClicks = 1;
    state.findsScore = 1400;
    state.hintPenalty = 0;
    state.hintsUsed = 0;
    state.hintsLeft = 3;
    state.timeRemaining = 92; // 01:32 -> +460 time bonus
    completeLevelState(state, false);
    state.starsEarned = 3;
    syncHUD();
    showCompleteOverlay();
    renderer.render(state, 0);
  }
}

// -------------------- Main Loop --------------------

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  if (state.screen === 'play') {
    if (!state.frozen && state.status === 'playing' && heldArrows.size > 0) {
      const speed = 220 * dt;
      if (heldArrows.has('ArrowLeft')) state.reticle.x = Math.max(12, state.reticle.x - speed);
      if (heldArrows.has('ArrowRight')) state.reticle.x = Math.min(SCENE_W - 12, state.reticle.x + speed);
      if (heldArrows.has('ArrowUp')) state.reticle.y = Math.max(12, state.reticle.y - speed);
      if (heldArrows.has('ArrowDown')) state.reticle.y = Math.min(SCENE_H - 12, state.reticle.y + speed);
      if (state.lens.active) {
        state.lens.panel = state.activePanel;
        state.lens.x = state.reticle.x;
        state.lens.y = state.reticle.y;
      }
    }

    const prevStatus = state.status;
    tickState(state, dt);
    if (prevStatus === 'playing' && state.status === 'gameover') {
      showGameOverOverlay();
    }

    if (!state.frozen) {
      syncHUD();
    }
    renderer.render(state, state.frozen ? 0 : now / 1000);
  }

  window.requestAnimationFrame(frame);
}

// -------------------- Start --------------------

updateMuteUI();
if (state.shotMode) {
  applyShotMode(state.shotMode);
} else {
  showTitleScreen();
}
window.requestAnimationFrame(frame);
