// High-DPI panel rendering, found markers, hint pulse, particles, reticle, and 1.8x magnifier lens.

import { SCENE_W, SCENE_H } from './differences.js';
import { paintScene } from './scenes.js';

const RENDER_SCALE = 2;
const LENS_ZOOM = 1.8;
const LENS_RADIUS = 76;

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export class SceneRenderer {
  constructor(leftCanvas, rightCanvas) {
    this.leftCanvas = leftCanvas;
    this.rightCanvas = rightCanvas;
    this.leftCtx = leftCanvas.getContext('2d');
    this.rightCtx = rightCanvas.getContext('2d');

    this.leftCanvas.width = SCENE_W * RENDER_SCALE;
    this.leftCanvas.height = SCENE_H * RENDER_SCALE;
    this.rightCanvas.width = SCENE_W * RENDER_SCALE;
    this.rightCanvas.height = SCENE_H * RENDER_SCALE;

    // High-res offscreen buffers for crisp rendering and sharp 1.8x magnifier zoom
    this.leftBase = document.createElement('canvas');
    this.rightBase = document.createElement('canvas');
    this.leftBase.width = SCENE_W * RENDER_SCALE;
    this.leftBase.height = SCENE_H * RENDER_SCALE;
    this.rightBase.width = SCENE_W * RENDER_SCALE;
    this.rightBase.height = SCENE_H * RENDER_SCALE;

    this.cachedKey = '';
  }

  prepareLevel(levelIndex, seed) {
    const key = `${levelIndex}:${seed}`;
    if (this.cachedKey === key) return;
    this.cachedKey = key;

    const lCtx = this.leftBase.getContext('2d');
    lCtx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    paintScene(lCtx, levelIndex, { altered: false, seed });

    const rCtx = this.rightBase.getContext('2d');
    rCtx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    paintScene(rCtx, levelIndex, { altered: true, seed });
  }

  render(state, nowSec) {
    this.prepareLevel(state.levelIndex, state.seed);
    this.renderPanel(this.leftCtx, this.leftBase, 'left', state, nowSec);
    this.renderPanel(this.rightCtx, this.rightBase, 'right', state, nowSec);
  }

  renderPanel(ctx, baseCanvas, side, state, nowSec) {
    ctx.save();
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);

    // Draw cached base artwork
    ctx.drawImage(baseCanvas, 0, 0, SCENE_W, SCENE_H);

    // Found difference rings + check badges on BOTH panels
    for (const mark of state.foundMarks) {
      drawFoundRing(ctx, mark.x, mark.y, mark.age, state.frozen);
    }

    // Active hint area pulse on BOTH panels
    if (state.activeHint) {
      drawHintRegion(ctx, state.activeHint, nowSec, state.frozen);
    }

    // Wrong-click X ripples
    for (const rip of state.ripples) {
      if (rip.panel === side) {
        drawWrongRipple(ctx, rip);
      }
    }

    // Sparkle particles
    drawParticles(ctx, state.particles, side);

    // Floating score / penalty callouts
    drawFloaters(ctx, state.floaters, side);

    // Keyboard reticle on active panel
    if (state.reticle.visible && state.activePanel === side && state.status === 'playing') {
      drawReticle(ctx, state.reticle.x, state.reticle.y);
    }

    // 1.8x circular magnifier lens on the active lens panel
    if (state.lens.active && state.lens.panel === side) {
      drawMagnifierLens(ctx, baseCanvas, state.lens.x, state.lens.y, state.foundMarks, state.frozen);
    }

    ctx.restore();
  }
}

export function drawFoundRing(ctx, x, y, age, frozen) {
  const animT = frozen ? 1 : Math.min(1, age / 0.34);
  const scale = frozen ? 1 : 0.72 + 0.28 * easeOutBack(animT);
  const r = 25 * scale;

  ctx.save();
  ctx.translate(x, y);

  // Soft dark contrast shadow behind coral ring
  ctx.strokeStyle = 'rgba(13, 20, 36, 0.72)';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Warm cream inner halo
  ctx.strokeStyle = '#faf5e8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp coral-red main ring
  ctx.strokeStyle = '#d95448';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Checkmark badge top-right of ring
  const bx = r * 0.72;
  const by = -r * 0.72;
  ctx.fillStyle = '#d95448';
  ctx.beginPath();
  ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#faf5e8';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.strokeStyle = '#faf5e8';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 4, by + 0.3);
  ctx.lineTo(bx - 1, by + 3.4);
  ctx.lineTo(bx + 4.4, by - 3.2);
  ctx.stroke();

  ctx.restore();
}

export function drawHintRegion(ctx, hint, nowSec, frozen) {
  const pulse = frozen ? 1.0 : 0.68 + 0.32 * Math.sin(nowSec * 6.5);
  const fade = frozen ? 1.0 : Math.min(1, hint.remaining / 0.45);
  const alpha = pulse * fade;
  const rad = hint.r + (frozen ? 0 : Math.sin(nowSec * 5) * 4);

  ctx.save();
  ctx.globalAlpha = Math.max(0.25, Math.min(1, alpha));

  // Translucent brass-gold area wash
  const wash = ctx.createRadialGradient(hint.cx, hint.cy, 6, hint.cx, hint.cy, rad);
  wash.addColorStop(0, 'rgba(236, 199, 108, 0.22)');
  wash.addColorStop(0.7, 'rgba(236, 199, 108, 0.10)');
  wash.addColorStop(1, 'rgba(236, 199, 108, 0)');
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.arc(hint.cx, hint.cy, rad, 0, Math.PI * 2);
  ctx.fill();

  // Dark backing ring for legibility on bright paper areas
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = frozen ? 0 : -nowSec * 24;
  ctx.strokeStyle = 'rgba(13, 20, 36, 0.8)';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(hint.cx, hint.cy, rad, 0, Math.PI * 2);
  ctx.stroke();

  // Dashed bright brass-gold ring
  ctx.strokeStyle = '#ecc76c';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(hint.cx, hint.cy, rad, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // "HINT AREA" pill badge
  const labelW = 92;
  const labelH = 22;
  const lx = Math.max(12, Math.min(SCENE_W - labelW - 12, hint.cx - labelW / 2));
  const ly = hint.cy - rad - 28 > 10 ? hint.cy - rad - 28 : hint.cy + rad + 8;

  ctx.globalAlpha = Math.min(1, fade * 1.15);
  ctx.fillStyle = '#141e33';
  ctx.beginPath();
  ctx.roundRect(lx, ly, labelW, labelH, 6);
  ctx.fill();
  ctx.strokeStyle = '#ecc76c';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#faf5e8';
  ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HINT AREA', lx + labelW / 2, ly + labelH / 2 + 0.5);

  ctx.restore();
}

export function drawWrongRipple(ctx, rip) {
  const t = Math.min(1, rip.age / rip.duration);
  const alpha = 1 - t;
  const radius = 10 + t * 34;

  ctx.save();
  ctx.translate(rip.x, rip.y);
  ctx.globalAlpha = alpha;

  ctx.strokeStyle = '#d95448';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  const arm = 10;
  ctx.strokeStyle = '#faf5e8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-arm, -arm);
  ctx.lineTo(arm, arm);
  ctx.moveTo(arm, -arm);
  ctx.lineTo(-arm, arm);
  ctx.stroke();

  ctx.strokeStyle = '#d95448';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-arm, -arm);
  ctx.lineTo(arm, arm);
  ctx.moveTo(arm, -arm);
  ctx.lineTo(-arm, arm);
  ctx.stroke();

  ctx.restore();
}

export function drawParticles(ctx, particles, side) {
  for (const p of particles) {
    if (p.panel !== side) continue;
    const t = Math.min(1, p.age / p.life);
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    const s = p.size * (1 - t * 0.45);
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.4);
    ctx.lineTo(s, 0);
    ctx.lineTo(0, s * 1.4);
    ctx.lineTo(-s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function drawFloaters(ctx, floaters, side) {
  for (const f of floaters) {
    if (f.panel !== side) continue;
    const t = Math.min(1, f.age / f.duration);
    const alpha = t < 0.7 ? 1 : (1 - t) / 0.3;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = 'bold 14px Georgia, serif';
    const textW = ctx.measureText(f.text).width;
    const padX = 8;
    const boxW = textW + padX * 2;
    const boxH = 22;
    const bx = Math.max(8, Math.min(SCENE_W - boxW - 8, f.x - boxW / 2));
    const by = Math.max(8, f.y - boxH / 2);

    ctx.fillStyle = 'rgba(14, 21, 38, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 6);
    ctx.fill();
    ctx.strokeStyle = f.accent || '#c99b3b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = f.color || '#faf5e8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.text, bx + boxW / 2, by + boxH / 2 + 0.5);
    ctx.restore();
  }
}

export function drawReticle(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  const r = 18;

  ctx.strokeStyle = 'rgba(13, 20, 36, 0.85)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ecc76c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks
  ctx.beginPath();
  ctx.moveTo(-r - 7, 0);
  ctx.lineTo(-r + 5, 0);
  ctx.moveTo(r - 5, 0);
  ctx.lineTo(r + 7, 0);
  ctx.moveTo(0, -r - 7);
  ctx.lineTo(0, -r + 5);
  ctx.moveTo(0, r - 5);
  ctx.lineTo(0, r + 7);
  ctx.stroke();

  ctx.fillStyle = '#d95448';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMagnifierLens(ctx, baseCanvas, lx, ly, foundMarks, frozen) {
  const cx = Math.max(LENS_RADIUS + 6, Math.min(SCENE_W - LENS_RADIUS - 6, lx));
  const cy = Math.max(LENS_RADIUS + 6, Math.min(SCENE_H - LENS_RADIUS - 6, ly));

  ctx.save();

  // Drop shadow beneath brass magnifying glass
  ctx.shadowColor = 'rgba(8, 12, 22, 0.65)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#141e33';
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_RADIUS + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Circular lens interior showing 1.8x enlarged view centered on (lx, ly)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_RADIUS, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#0d1424';
  ctx.fillRect(cx - LENS_RADIUS, cy - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2);

  // Source rectangle in baseCanvas pixel coordinates (baseCanvas is RENDER_SCALE x SCENE)
  const srcHalf = LENS_RADIUS / LENS_ZOOM;
  const sx = (lx - srcHalf) * RENDER_SCALE;
  const sy = (ly - srcHalf) * RENDER_SCALE;
  const sw = srcHalf * 2 * RENDER_SCALE;
  const sh = srcHalf * 2 * RENDER_SCALE;
  ctx.drawImage(
    baseCanvas,
    sx,
    sy,
    sw,
    sh,
    cx - LENS_RADIUS,
    cy - LENS_RADIUS,
    LENS_RADIUS * 2,
    LENS_RADIUS * 2
  );

  // Draw magnified found rings that fall inside lens viewport
  for (const mark of foundMarks) {
    const mx = cx + (mark.x - lx) * LENS_ZOOM;
    const my = cy + (mark.y - ly) * LENS_ZOOM;
    if (Math.hypot(mx - cx, my - cy) < LENS_RADIUS + 42) {
      drawFoundRing(ctx, mx, my, mark.age, frozen);
    }
  }

  // Subtle curved glass lens reflection sheen
  const sheen = ctx.createRadialGradient(
    cx - LENS_RADIUS * 0.35,
    cy - LENS_RADIUS * 0.38,
    4,
    cx,
    cy,
    LENS_RADIUS
  );
  sheen.addColorStop(0, 'rgba(250, 245, 232, 0.22)');
  sheen.addColorStop(0.5, 'rgba(250, 245, 232, 0.03)');
  sheen.addColorStop(1, 'rgba(13, 20, 36, 0.24)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - LENS_RADIUS, cy - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2);

  // Precision center click crosshair inside lens
  ctx.strokeStyle = 'rgba(236, 199, 108, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy);
  ctx.lineTo(cx - 3, cy);
  ctx.moveTo(cx + 3, cy);
  ctx.lineTo(cx + 8, cy);
  ctx.moveTo(cx, cy - 8);
  ctx.lineTo(cx, cy - 3);
  ctx.moveTo(cx, cy + 3);
  ctx.lineTo(cx, cy + 8);
  ctx.stroke();

  ctx.restore();

  // Ornate brass bezel rings
  ctx.strokeStyle = '#6e4f16';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_RADIUS + 1.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ecc76c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy, LENS_RADIUS + 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // Tiny "1.8x" brass medallion at bottom rim of lens
  ctx.fillStyle = '#141e33';
  ctx.beginPath();
  ctx.roundRect(cx - 21, cy + LENS_RADIUS - 10, 42, 18, 5);
  ctx.fill();
  ctx.strokeStyle = '#ecc76c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#faf5e8';
  ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1.8x', cx, cy + LENS_RADIUS - 0.5);

  ctx.restore();
}

export function renderThumbnail(canvas, levelIndex, seed) {
  const w = 360;
  const h = 216;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.save();
  // Cover-crop 640x560 scene nicely into 360x216 card thumbnail
  const scale = w / SCENE_W;
  const drawH = SCENE_H * scale;
  const offsetY = (h - drawH) * 0.42;
  ctx.translate(0, offsetY);
  ctx.scale(scale, scale);
  paintScene(ctx, levelIndex, { altered: false, seed });
  ctx.restore();
}
