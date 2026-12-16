// Lantern & Ledger — the Night Train
// Six richly illustrated 640x560 canvas scenes.
// Original and Altered panels share the exact same painter; only diff(id) branches vary.
// Every incidental procedural detail uses an isolated subRng(seed, tag) so panels stay pixel-identical elsewhere.

import { SCENE_W, SCENE_H } from './differences.js';

export const PALETTE = {
  navyDeep: '#0d1424',
  navy: '#162138',
  navyMid: '#213152',
  navySoft: '#31456b',
  slate: '#4b617d',
  slateLight: '#859ab0',
  paperLight: '#faf5e8',
  paper: '#f3e9d2',
  paperWarm: '#e6d6b4',
  paperDark: '#cbb78e',
  brassBright: '#ecc76c',
  brass: '#c99b3b',
  brassMid: '#a67d2a',
  brassDark: '#6e4f16',
  sageLight: '#8cb096',
  sage: '#5e7f68',
  sageDark: '#3c5746',
  sageDeep: '#263a2e',
  coralBright: '#ea7468',
  coral: '#d95448',
  coralDark: '#9e352c',
  woodDeep: '#241710',
  woodDark: '#3b261a',
  wood: '#573926',
  woodMid: '#734d34',
  woodLight: '#966b4c',
  ink: '#141c2b',
};

// -------------------- Deterministic Seeded PRNG --------------------

function hashString(str, seed) {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
  }
  return h >>> 0;
}

export function subRng(seed, tag) {
  let a = hashString(tag, seed) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// -------------------- Shared Illustration Helpers --------------------

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawWarmGlow(ctx, x, y, radius, alpha = 0.34, color = '240, 206, 120') {
  const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, `rgba(${color}, ${alpha})`);
  g.addColorStop(0.45, `rgba(${color}, ${alpha * 0.42})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawWoodPaneling(ctx, x, y, w, h, verticalPlanks = 6, base = PALETTE.wood, trim = PALETTE.woodDark) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, PALETTE.woodMid);
  g.addColorStop(0.5, base);
  g.addColorStop(1, trim);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  const plankW = w / verticalPlanks;
  for (let i = 0; i < verticalPlanks; i++) {
    const px = x + i * plankW;
    ctx.strokeStyle = 'rgba(20, 12, 8, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();

    // Recessed molded inner panel
    if (w > 40 && h > 40) {
      ctx.strokeStyle = 'rgba(236, 199, 108, 0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 5, y + 6, plankW - 10, h - 12);
      ctx.strokeStyle = 'rgba(20, 12, 8, 0.32)';
      ctx.strokeRect(px + 6, y + 7, plankW - 12, h - 14);
    }
  }
}

function drawStripedWallpaper(ctx, x, y, w, h, stripeW = 14, colA = '#25364a', colB = '#1d2b3e', dotCol = 'rgba(201,155,59,0.2)') {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = colA;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colB;
  for (let sx = x; sx < x + w; sx += stripeW * 2) {
    ctx.fillRect(sx, y, stripeW, h);
  }
  ctx.fillStyle = dotCol;
  for (let sx = x + stripeW * 0.5; sx < x + w; sx += stripeW * 2) {
    for (let sy = y + 10; sy < y + h; sy += 22) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3);
      ctx.lineTo(sx + 2.5, sy);
      ctx.lineTo(sx, sy + 3);
      ctx.lineTo(sx - 2.5, sy);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawNightSkyWindow(ctx, x, y, w, h, seed, tag, opts = {}) {
  ctx.save();
  ctx.beginPath();
  if (opts.arched) {
    const r = Math.min(w * 0.45, 42);
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.clip();

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#0a1120');
  sky.addColorStop(0.58, '#162642');
  sky.addColorStop(1, '#273c5c');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Stars
  const rng = subRng(seed, tag + '_stars');
  const starCount = opts.starCount ?? 36;
  for (let i = 0; i < starCount; i++) {
    const sx = x + 6 + rng() * (w - 12);
    const sy = y + 6 + rng() * (h * 0.65);
    const sr = 0.7 + rng() * 1.4;
    ctx.fillStyle = rng() > 0.78 ? PALETTE.brassBright : PALETTE.paperLight;
    ctx.globalAlpha = 0.45 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Distant hills
  if (opts.hills !== false) {
    ctx.fillStyle = '#18293d';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.72);
    ctx.quadraticCurveTo(x + w * 0.28, y + h * 0.56, x + w * 0.55, y + h * 0.69);
    ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.52, x + w, y + h * 0.66);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    // Foreground pine silhouettes
    const treeRng = subRng(seed, tag + '_pines');
    ctx.fillStyle = '#101d2c';
    for (let tx = x - 6; tx < x + w + 12; tx += 14) {
      const th = 16 + treeRng() * 24;
      const base = y + h;
      ctx.beginPath();
      ctx.moveTo(tx, base - th);
      ctx.lineTo(tx - 8, base);
      ctx.lineTo(tx + 8, base);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Subtle diagonal glass reflection sheen
  ctx.strokeStyle = 'rgba(245, 236, 215, 0.1)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.14, y + h);
  ctx.lineTo(x + w * 0.42, y);
  ctx.stroke();

  ctx.restore();
}

function drawBrassLantern(ctx, x, y, scale = 1, glassColor = PALETTE.paperLight, glowAlpha = 0.36) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (glowAlpha > 0) {
    drawWarmGlow(ctx, 0, 8, 56, glowAlpha, glassColor === PALETTE.sageLight ? '140, 200, 155' : '242, 208, 122');
  }

  // Hanging chain/stem
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(0, -10);
  ctx.stroke();

  // Brass cap
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(0, -18, 14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(-15, -7, 30, 3.5);

  // Glass cage
  ctx.fillStyle = glassColor;
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.lineTo(11, -3);
  ctx.lineTo(8, 20);
  ctx.lineTo(-8, 20);
  ctx.closePath();
  ctx.fill();

  // Inner flame
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.ellipse(0, 9, 3.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vertical brass bars
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.lineTo(-8, 20);
  ctx.moveTo(11, -3);
  ctx.lineTo(8, 20);
  ctx.moveTo(0, -3);
  ctx.lineTo(0, 20);
  ctx.stroke();

  // Base finial
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-10, 20, 20, 4);
  ctx.beginPath();
  ctx.moveTo(-5, 24);
  ctx.lineTo(5, 24);
  ctx.lineTo(0, 31);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawVignetteBorder(ctx) {
  // Subtle warm dark vignette + brass corner framing for cohesive storybook print look
  const vg = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, 220, SCENE_W / 2, SCENE_H / 2, 440);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8,12,22,0.24)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  ctx.strokeStyle = 'rgba(201, 155, 59, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(5, 5, SCENE_W - 10, SCENE_H - 10);
}

// =========================================================================
// LEVEL 1: DEPARTURE PLATFORM (7 Differences)
// =========================================================================
export function paintDeparturePlatform(ctx, { seed, diff }) {
  // 1. Dusk sky backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, 370);
  sky.addColorStop(0, '#0d1527');
  sky.addColorStop(0.45, '#192a47');
  sky.addColorStop(0.78, '#2d4563');
  sky.addColorStop(1, '#586978');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 380);

  // Horizon dusk warm band
  const glow = ctx.createLinearGradient(0, 260, 0, 370);
  glow.addColorStop(0, 'rgba(230, 190, 99, 0)');
  glow.addColorStop(1, 'rgba(230, 190, 99, 0.25)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 260, SCENE_W, 110);

  // Dusk stars
  const starRng = subRng(seed, 'p1_stars');
  for (let i = 0; i < 42; i++) {
    const sx = 12 + starRng() * 410;
    const sy = 56 + starRng() * 110;
    ctx.fillStyle = starRng() > 0.7 ? PALETTE.brassBright : PALETTE.paperLight;
    ctx.globalAlpha = 0.4 + starRng() * 0.55;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 + starRng() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Crescent moon upper-left
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.arc(82, 114, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#15233c';
  ctx.beginPath();
  ctx.arc(88, 110, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Distant station silhouettes & signal gantry
  ctx.fillStyle = '#142034';
  ctx.fillRect(0, 230, 430, 140);
  ctx.fillStyle = '#1d2d45';
  for (let bx = 18; bx < 420; bx += 54) {
    const bh = 38 + ((bx * 17) % 44);
    ctx.fillRect(bx, 250 - bh, 38, bh + 30);
    // Tiny illuminated distant town windows
    ctx.fillStyle = 'rgba(236, 199, 108, 0.55)';
    for (let wy = 256 - bh; wy < 236; wy += 12) {
      ctx.fillRect(bx + 7, wy, 5, 6);
      ctx.fillRect(bx + 22, wy, 5, 6);
    }
    ctx.fillStyle = '#1d2d45';
  }

  // 2. Billowing locomotive steam clouds behind train front
  const steamRng = subRng(seed, 'p1_steam');
  for (let i = 0; i < 16; i++) {
    const sx = 18 + i * 16 + steamRng() * 12;
    const sy = 152 - i * 3 + (steamRng() - 0.5) * 24;
    const sr = 18 + steamRng() * 20;
    ctx.fillStyle = `rgba(243, 233, 210, ${0.14 + steamRng() * 0.14})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Vintage Night Train Carriage (left to center-right)
  // Steel tracks & undercarriage shadow
  ctx.fillStyle = '#0c1220';
  ctx.fillRect(0, 344, 435, 32);

  // Train roof
  ctx.fillStyle = '#1c2a42';
  roundRectPath(ctx, 12, 178, 396, 24, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(14, 198, 392, 4);
  // Roof ventilators
  for (let vx = 48; vx <= 368; vx += 64) {
    ctx.fillStyle = '#2b3d5c';
    roundRectPath(ctx, vx - 12, 169, 24, 10, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(vx - 14, 175, 28, 3);
  }

  // Carriage body (deep sage & ink navy livery with cream window band)
  ctx.fillStyle = PALETTE.sageDeep;
  ctx.fillRect(16, 202, 388, 152);
  ctx.fillStyle = PALETTE.paperWarm;
  ctx.fillRect(16, 214, 388, 66);
  ctx.fillStyle = PALETTE.navy;
  ctx.fillRect(16, 280, 388, 72);

  // Brass livery stripes
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(16, 211, 388, 3);
  ctx.fillRect(16, 280, 388, 3.5);
  ctx.fillRect(16, 344, 388, 3.5);

  // Train passenger windows (warm illuminated interior)
  const winXs = [36, 98, 160, 222, 284, 344];
  winXs.forEach((wx, idx) => {
    const ww = 46;
    const wh = 48;
    const wy = 223;
    ctx.fillStyle = PALETTE.woodDark;
    roundRectPath(ctx, wx - 2, wy - 2, ww + 4, wh + 4, 6);
    ctx.fill();

    const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, '#fff7dc');
    wg.addColorStop(0.55, '#ecc76c');
    wg.addColorStop(1, '#c99b3b');
    ctx.fillStyle = wg;
    roundRectPath(ctx, wx, wy, ww, wh, 5);
    ctx.fill();

    // Mini interior curtains & lamp silhouette in each carriage window
    ctx.fillStyle = PALETTE.coralDark;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 11, wy);
    ctx.quadraticCurveTo(wx + 6, wy + 22, wx, wy + 34);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(wx + ww, wy);
    ctx.lineTo(wx + ww - 11, wy);
    ctx.quadraticCurveTo(wx + ww - 6, wy + 22, wx + ww, wy + 34);
    ctx.closePath();
    ctx.fill();

    // Small table lamp glow inside odd windows
    if (idx % 2 === 0) {
      ctx.fillStyle = '#3b261a';
      ctx.fillRect(wx + ww / 2 - 2, wy + 34, 4, 12);
      ctx.fillStyle = '#faf5e8';
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2 - 7, wy + 35);
      ctx.lineTo(wx + ww / 2 + 7, wy + 35);
      ctx.lineTo(wx + ww / 2 + 4, wy + 26);
      ctx.lineTo(wx + ww / 2 - 4, wy + 26);
      ctx.closePath();
      ctx.fill();
    } else {
      // Passenger reading silhouette
      ctx.fillStyle = 'rgba(22, 33, 56, 0.65)';
      ctx.beginPath();
      ctx.arc(wx + 24, wy + 22, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(wx + 24, wy + 40, 11, 12, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Window pane divider
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wx, wy + 13);
    ctx.lineTo(wx + ww, wy + 13);
    ctx.stroke();
  });

  // Carriage door & brass handrail on right end of car
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(338, 218, 56, 128);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(344, 294, 4, 26);
  ctx.fillRect(384, 294, 4, 26);

  // DIFF 2: Carriage brass number plaque at (148, 286) — "04" vs "09"
  ctx.save();
  ctx.fillStyle = PALETTE.brassDark;
  roundRectPath(ctx, 114, 290, 68, 36, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  roundRectPath(ctx, 118, 294, 60, 28, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(118, 294, 60, 28);
  ctx.fillStyle = PALETTE.navy;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(diff('carriage-number') ? '09' : '04', 148, 309);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillText('NIGHT EXPRESS', 148, 286);
  ctx.restore();

  // Bogie wheels beneath train
  for (const wx of [62, 118, 284, 342]) {
    ctx.fillStyle = '#1e2736';
    ctx.beginPath();
    ctx.arc(wx, 360, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wx, 360, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(wx, 360, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Right Brick & Sandstone Station Wall (x: 422..640)
  ctx.fillStyle = '#312624';
  ctx.fillRect(422, 92, 218, 284);
  // Subtle brick courses
  const brickRng = subRng(seed, 'p1_bricks');
  for (let by = 96; by < 368; by += 14) {
    const offset = ((by / 14) % 2) * 14;
    for (let bx = 422 - offset; bx < 640; bx += 28) {
      ctx.fillStyle = brickRng() > 0.5 ? '#43312b' : '#3a2b27';
      ctx.fillRect(Math.max(422, bx + 1), by + 1, 26, 11);
    }
  }
  // Cream sandstone wainscot & pilaster trim
  ctx.fillStyle = PALETTE.paperDark;
  ctx.fillRect(422, 314, 218, 62);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(422, 310, 218, 6);
  ctx.fillStyle = PALETTE.brassMid;
  ctx.fillRect(420, 92, 6, 284);

  // Travel Poster 1 (Left wall poster: Alpine Night Express)
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(442, 152, 78, 108);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(446, 156, 70, 100);
  ctx.fillStyle = PALETTE.navy;
  ctx.fillRect(450, 160, 62, 68);
  // Mountains on poster 1
  ctx.fillStyle = PALETTE.sage;
  ctx.beginPath();
  ctx.moveTo(450, 228);
  ctx.lineTo(472, 184);
  ctx.lineTo(494, 228);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.paperWarm;
  ctx.beginPath();
  ctx.moveTo(472, 184);
  ctx.lineTo(465, 198);
  ctx.lineTo(479, 198);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.fillRect(450, 232, 62, 10);
  ctx.fillStyle = PALETTE.navy;
  ctx.font = 'bold 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ALPINE LINE', 481, 250);

  // DIFF 3: Travel Poster 2 at (573, 204) — Coastal Lighthouse (crescent moon + golden beam vs sailboat & missing moon)
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(534, 152, 78, 108);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(538, 156, 70, 100);
  ctx.fillStyle = PALETTE.navyMid;
  ctx.fillRect(542, 160, 62, 68);
  // Sea band
  ctx.fillStyle = PALETTE.sageDark;
  ctx.fillRect(542, 208, 62, 20);
  // Lighthouse tower
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.moveTo(554, 214);
  ctx.lineTo(558, 178);
  ctx.lineTo(566, 178);
  ctx.lineTo(570, 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.fillRect(556, 190, 12, 6);
  ctx.fillRect(555, 202, 14, 6);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(558, 172, 8, 6);

  if (diff('poster-moon')) {
    // Altered: no crescent moon, no beam — coral sailboat on right water instead
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(582, 206);
    ctx.lineTo(598, 206);
    ctx.lineTo(595, 213);
    ctx.lineTo(585, 213);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(590, 184);
    ctx.lineTo(590, 204);
    ctx.lineTo(599, 204);
    ctx.closePath();
    ctx.fill();
  } else {
    // Original: glowing yellow moon + lighthouse beam
    ctx.fillStyle = 'rgba(236, 199, 108, 0.35)';
    ctx.beginPath();
    ctx.moveTo(566, 174);
    ctx.lineTo(604, 164);
    ctx.lineTo(604, 186);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(591, 174, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.navyMid;
    ctx.beginPath();
    ctx.arc(595, 171, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(542, 232, 62, 10);
  ctx.fillStyle = PALETTE.navy;
  ctx.font = 'bold 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOR BAY', 573, 250);

  // 5. Station Canopy Arch & Wrought Iron Brackets (top y: 0..105)
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.fillRect(0, 0, SCENE_W, 56);
  ctx.fillStyle = PALETTE.sageDeep;
  ctx.fillRect(0, 44, SCENE_W, 18);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 58, SCENE_W, 4);

  // Decorative scalloped valance along canopy eaves
  ctx.fillStyle = PALETTE.paperWarm;
  for (let sx = 10; sx < SCENE_W; sx += 24) {
    ctx.beginPath();
    ctx.arc(sx, 62, 10, 0, Math.PI);
    ctx.fill();
  }

  // Iron support arches
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 3;
  for (const ax of [120, 320, 520]) {
    ctx.beginPath();
    ctx.arc(ax, 62, 74, 0, Math.PI);
    ctx.stroke();
  }

  // Hanging canopy lanterns left & right
  drawBrassLantern(ctx, 134, 92, 0.92, PALETTE.paperLight, 0.34);
  drawBrassLantern(ctx, 506, 92, 0.92, PALETTE.paperLight, 0.34);

  // DIFF 1: Central Hanging Station Clock at (320, 86) — 11:15 vs 09:40
  ctx.save();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(320, 48);
  ctx.lineTo(320, 58);
  ctx.stroke();
  // Clock housing
  ctx.fillStyle = PALETTE.navy;
  ctx.beginPath();
  ctx.arc(320, 88, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Clock dial
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.arc(320, 88, 27, 0, Math.PI * 2);
  ctx.fill();
  // Hour ticks
  ctx.strokeStyle = PALETTE.navy;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(320 + Math.cos(a) * 20, 88 + Math.sin(a) * 20);
    ctx.lineTo(320 + Math.cos(a) * 24.5, 88 + Math.sin(a) * 24.5);
    ctx.stroke();
  }
  // Clock hands (Original 11:15, Altered 09:40)
  const hourAngle = diff('clock-time') ? Math.PI * 1.1 : -Math.PI * 0.62;
  const minAngle = diff('clock-time') ? Math.PI * 0.84 : 0;
  ctx.strokeStyle = PALETTE.navy;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(320, 88);
  ctx.lineTo(320 + Math.cos(hourAngle) * 14, 88 + Math.sin(hourAngle) * 14);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(320, 88);
  ctx.lineTo(320 + Math.cos(minAngle) * 21, 88 + Math.sin(minAngle) * 21);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(320, 88, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6. Flagstone Platform Floor (y: 374..560)
  const floorG = ctx.createLinearGradient(0, 374, 0, SCENE_H);
  floorG.addColorStop(0, '#464a54');
  floorG.addColorStop(0.45, '#595c63');
  floorG.addColorStop(1, '#393d47');
  ctx.fillStyle = floorG;
  ctx.fillRect(0, 374, SCENE_W, SCENE_H - 374);

  // Brass safety edge stripe along platform
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 374, 424, 6);
  ctx.fillStyle = PALETTE.paperWarm;
  ctx.fillRect(0, 381, 424, 3);

  // Perspective paving stones
  ctx.strokeStyle = 'rgba(18, 24, 36, 0.35)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 6; row++) {
    const ry = 394 + row * 28 + row * 2;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(SCENE_W, ry);
    ctx.stroke();
    for (let col = -1; col < 10; col++) {
      const rx = col * 76 + (row % 2) * 34;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 30);
      ctx.stroke();
    }
  }

  // Tall vintage platform lamp post at x: 408
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.fillRect(403, 148, 10, 244);
  ctx.fillStyle = PALETTE.brassMid;
  ctx.fillRect(397, 378, 22, 16);
  ctx.fillRect(400, 240, 16, 6);
  drawBrassLantern(ctx, 408, 134, 1.15, PALETTE.paperLight, 0.42);

  // 7. Wooden Platform Bench (bottom-left) + Sleeping/Sitting Station Cat
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(28, 398, 144, 12);
  ctx.fillRect(28, 415, 144, 12);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(24, 434, 152, 14);
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.fillRect(38, 448, 10, 42);
  ctx.fillRect(152, 448, 10, 42);
  // Folded newspaper on bench left
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(48, 430);
  ctx.rotate(-0.12);
  ctx.fillRect(0, 0, 28, 14);
  ctx.fillStyle = PALETTE.navySoft;
  ctx.fillRect(3, 3, 22, 2);
  ctx.fillRect(3, 7, 16, 1.5);
  ctx.fillRect(3, 10, 19, 1.5);
  ctx.restore();

  // DIFF 5: Station Cat at (96, 452) — coral ribbon collar + bell & flipped tail in altered
  ctx.save();
  ctx.translate(106, 454);
  // Tail
  ctx.strokeStyle = PALETTE.navyDeep;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (diff('cat-bow')) {
    ctx.moveTo(-14, 16);
    ctx.bezierCurveTo(-36, 12, -38, -14, -22, -16);
  } else {
    ctx.moveTo(14, 16);
    ctx.bezierCurveTo(36, 12, 38, -12, 22, -14);
  }
  ctx.stroke();
  // Cat body
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // White tuxedo bib & paws
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.ellipse(0, 8, 7.5, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-6, 24, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(6, 24, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + ears
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.beginPath();
  ctx.arc(0, -14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.lineTo(-14, -33);
  ctx.lineTo(-3, -24);
  ctx.moveTo(12, -20);
  ctx.lineTo(14, -33);
  ctx.lineTo(3, -24);
  ctx.fill();
  // Eyes & whiskers
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.ellipse(-4.5, -15, 2.6, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(4.5, -15, 2.6, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.coralBright;
  ctx.beginPath();
  ctx.arc(0, -10.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (diff('cat-bow')) {
    // Coral ribbon collar + brass bell
    ctx.strokeStyle = PALETTE.coral;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-11, -3);
    ctx.quadraticCurveTo(0, 2, 11, -3);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(0, 3, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 8. Stacked Suitcases (center-left foreground) + DIFF 6: Umbrella
  // Large dark leather trunk
  ctx.fillStyle = PALETTE.wood;
  roundRectPath(ctx, 214, 434, 98, 62, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(236, 434, 10, 62);
  ctx.fillRect(280, 434, 10, 62);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(238, 458, 6, 8);
  ctx.fillRect(282, 458, 6, 8);
  // Vintage travel stickers on trunk
  ctx.fillStyle = PALETTE.sage;
  ctx.beginPath();
  ctx.arc(262, 466, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(220, 444, 12, 10);

  // Top smaller sage valise
  ctx.fillStyle = PALETTE.sageDark;
  roundRectPath(ctx, 228, 396, 72, 40, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Brass handle
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(264, 396, 10, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Dangling cream luggage tag
  ctx.fillStyle = PALETTE.paperLight;
  ctx.fillRect(298, 412, 14, 9);

  // DIFF 6: Rolled coral umbrella leaning against suitcases at (232, 462)
  if (!diff('umbrella-suitcase')) {
    ctx.save();
    ctx.translate(228, 462);
    ctx.rotate(-0.34);
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(-4, -36);
    ctx.lineTo(4, -36);
    ctx.lineTo(6, 30);
    ctx.lineTo(-2, 30);
    ctx.closePath();
    ctx.fill();
    // Brass ferrule tip
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-1.5, 30, 4, 14);
    // Curved wooden J-handle
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.lineTo(0, -48);
    ctx.arc(-6, -48, 6, 0, Math.PI, true);
    ctx.stroke();
    ctx.restore();
  }

  // DIFF 7: Conductor Hand Signal Lantern at (358, 472) -> moved to (396, 472)
  const lx = diff('signal-lantern') ? 396 : 358;
  const ly = 472;
  drawWarmGlow(ctx, lx, ly - 4, 36, 0.34);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 13, ly + 10, 26, 7);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 11, ly - 18, 22, 6);
  ctx.fillStyle = PALETTE.paperLight;
  ctx.fillRect(lx - 9, ly - 12, 18, 22);
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(lx, ly - 1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(lx - 9, ly - 12, 18, 22);
  ctx.beginPath();
  ctx.arc(lx, ly - 18, 10, Math.PI, Math.PI * 2);
  ctx.stroke();

  // 9. Porter's Brass Luggage Trolley (right foreground)
  ctx.save();
  // Trolley arched brass frame
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(454, 480);
  ctx.lineTo(454, 326);
  ctx.quadraticCurveTo(454, 294, 520, 294);
  ctx.quadraticCurveTo(586, 294, 586, 326);
  ctx.lineTo(586, 480);
  ctx.stroke();
  // Crossbar
  ctx.beginPath();
  ctx.moveTo(454, 324);
  ctx.lineTo(586, 324);
  ctx.stroke();
  // Red velvet deck
  ctx.fillStyle = PALETTE.coralDark;
  roundRectPath(ctx, 444, 474, 152, 16, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Trolley wheels
  for (const wx of [468, 572]) {
    ctx.fillStyle = PALETTE.navyDeep;
    ctx.beginPath();
    ctx.arc(wx, 498, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // Stacked trunks on trolley
  ctx.fillStyle = PALETTE.navyMid;
  roundRectPath(ctx, 464, 424, 114, 50, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, 474, 380, 92, 44, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.stroke();

  // DIFF 4: Round Hatbox atop trolley at (512, 344) — sage with cream band vs coral with brass stripes
  const hbAlt = diff('hatbox-color');
  ctx.fillStyle = hbAlt ? PALETTE.coral : PALETTE.sage;
  roundRectPath(ctx, 484, 328, 56, 52, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (hbAlt) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(496, 336, 6, 44);
    ctx.fillRect(512, 336, 6, 44);
    ctx.fillRect(528, 336, 5, 44);
  } else {
    ctx.fillStyle = PALETTE.paperLight;
    ctx.fillRect(485, 348, 54, 14);
  }
  // Hatbox lid
  ctx.fillStyle = hbAlt ? PALETTE.coralDark : PALETTE.sageDark;
  roundRectPath(ctx, 480, 322, 64, 14, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.stroke();
  ctx.restore();

  drawVignetteBorder(ctx);
}

// =========================================================================
// LEVEL 2: SLEEPER BERTHS (8 Differences)
// =========================================================================
export function paintSleeperBerths(ctx, { seed, diff }) {
  // 1. Mahogany cabin shell & cream-sage striped wallpaper
  drawStripedWallpaper(ctx, 0, 0, SCENE_W, 444, 16, '#233245', '#1b2839', 'rgba(201,155,59,0.22)');

  // Curved mahogany ceiling cove
  const ceilG = ctx.createLinearGradient(0, 0, 0, 68);
  ceilG.addColorStop(0, PALETTE.woodDeep);
  ceilG.addColorStop(1, PALETTE.wood);
  ctx.fillStyle = ceilG;
  ctx.fillRect(0, 0, SCENE_W, 56);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 54, SCENE_W, 4);
  // Central brass dome cabin lamp
  drawWarmGlow(ctx, 320, 66, 130, 0.24);
  ctx.fillStyle = PALETTE.brassMid;
  ctx.fillRect(292, 46, 56, 10);
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.arc(320, 56, 20, 0, Math.PI);
  ctx.fill();

  // Lower mahogany wainscot wall below window
  drawWoodPaneling(ctx, 198, 266, 244, 176, 4, PALETTE.wood, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(198, 264, 244, 4);

  // 2. Arched Center Night Window (x: 206..434, y: 74..258)
  ctx.fillStyle = PALETTE.woodDeep;
  roundRectPath(ctx, 198, 68, 244, 198, 20);
  ctx.fill();
  drawNightSkyWindow(ctx, 206, 76, 228, 182, seed, 'p2_win', { arched: true, starCount: 44 });

  // DIFF 1: Moon in window at (382, 118) — waxing crescent vs full brass ringed moon
  ctx.save();
  if (diff('moon-phase')) {
    drawWarmGlow(ctx, 382, 118, 34, 0.35);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(382, 118, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 236, 215, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(382, 118, 21, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    drawWarmGlow(ctx, 382, 118, 28, 0.28);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(382, 118, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f1b30';
    ctx.beginPath();
    ctx.arc(376, 114, 12.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Window brass mullions
  ctx.strokeStyle = PALETTE.brassMid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(320, 76);
  ctx.lineTo(320, 258);
  ctx.moveTo(206, 166);
  ctx.lineTo(434, 166);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 204, 74, 232, 186, 16);
  ctx.stroke();

  // Brass curtain rod
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(190, 66, 260, 5);
  ctx.beginPath();
  ctx.arc(190, 68.5, 5, 0, Math.PI * 2);
  ctx.arc(450, 68.5, 5, 0, Math.PI * 2);
  ctx.fill();

  // DIFF 2: Draped Window Curtains at (226, 184) — sage green vs coral-red velvet
  const curtAlt = diff('curtain-tieback');
  const cMain = curtAlt ? PALETTE.coral : PALETTE.sage;
  const cDark = curtAlt ? PALETTE.coralDark : PALETTE.sageDark;
  const drawCurtain = (side) => {
    ctx.save();
    ctx.fillStyle = cMain;
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(202, 70);
      ctx.lineTo(254, 70);
      ctx.quadraticCurveTo(240, 140, 224, 180);
      ctx.quadraticCurveTo(244, 224, 232, 264);
      ctx.lineTo(202, 264);
    } else {
      ctx.moveTo(438, 70);
      ctx.lineTo(386, 70);
      ctx.quadraticCurveTo(400, 140, 416, 180);
      ctx.quadraticCurveTo(396, 224, 408, 264);
      ctx.lineTo(438, 264);
    }
    ctx.closePath();
    ctx.fill();
    // Pleat shadow lines
    ctx.strokeStyle = cDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const px = side === 'left' ? 216 : 424;
    ctx.moveTo(px, 72);
    ctx.lineTo(px + (side === 'left' ? 6 : -6), 262);
    ctx.stroke();
    // Brass tieback band & tassel
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(side === 'left' ? 202 : 412, 178, 26, 6);
    ctx.beginPath();
    ctx.arc(side === 'left' ? 226 : 414, 188, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawCurtain('left');
  drawCurtain('right');

  // 3. Left & Right Bunk Structures
  const drawBunkSide = (isLeft) => {
    const x0 = isLeft ? 10 : 444;
    const w = 186;

    // Back side mahogany bulkhead
    drawWoodPaneling(ctx, x0, 58, w, 384, 3, PALETTE.woodDark, PALETTE.woodDeep);

    // Overhead brass luggage net rack
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x0 + 14, 70, w - 28, 28);
    ctx.strokeStyle = 'rgba(236, 199, 108, 0.5)';
    ctx.lineWidth = 1;
    for (let nx = x0 + 22; nx < x0 + w - 16; nx += 12) {
      ctx.beginPath();
      ctx.moveTo(nx, 70);
      ctx.lineTo(nx + 6, 98);
      ctx.stroke();
    }
    // Small vintage valise up in rack
    ctx.fillStyle = isLeft ? PALETTE.sageDark : PALETTE.navyMid;
    roundRectPath(ctx, x0 + (isLeft ? 34 : 58), 62, 68, 28, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // UPPER BERTH (y: 196..234)
    // Mattress & cream sheet
    ctx.fillStyle = PALETTE.paperLight;
    roundRectPath(ctx, x0 + 6, 188, w - 12, 24, 6);
    ctx.fill();
    // Sage quilt draped over upper bunk
    ctx.fillStyle = PALETTE.sage;
    roundRectPath(ctx, x0 + (isLeft ? 48 : 8), 186, w - 58, 28, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0 + (isLeft ? 52 : 12), 196);
    ctx.lineTo(x0 + (isLeft ? w - 14 : w - 54), 196);
    ctx.stroke();
    // Pillow
    ctx.fillStyle = PALETTE.paper;
    roundRectPath(ctx, isLeft ? x0 + 12 : x0 + w - 58, 174, 46, 22, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.paperDark;
    ctx.stroke();
    // Wooden bunk rail & brass guard
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x0, 210, w, 24);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x0, 210, w, 3);
    ctx.fillRect(x0, 232, w, 3);

    // LOWER BERTH (y: 342..442)
    // Lower mattress
    ctx.fillStyle = PALETTE.paperLight;
    roundRectPath(ctx, x0 + 6, 336, w - 12, 32, 7);
    ctx.fill();
    // Rich navy-and-brass striped quilt
    ctx.fillStyle = PALETTE.navyMid;
    roundRectPath(ctx, x0 + (isLeft ? 44 : 8), 334, w - 54, 42, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(x0 + (isLeft ? 44 : 8), 348, w - 54, 5);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x0 + (isLeft ? 44 : 8), 356, w - 54, 3);
    // Plump pillows
    ctx.fillStyle = PALETTE.paperLight;
    roundRectPath(ctx, isLeft ? x0 + 10 : x0 + w - 62, 316, 52, 28, 11);
    ctx.fill();
    ctx.strokeStyle = PALETTE.paperDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Mahogany under-bunk drawer base
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x0, 374, w, 68);
    ctx.strokeStyle = PALETTE.woodDeep;
    ctx.lineWidth = 2;
    ctx.strokeRect(x0 + 10, 384, w - 20, 48);
    // Brass drawer pulls
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(x0 + w / 2, 408, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x0 + w / 2, 412, 8, 0, Math.PI);
    ctx.stroke();

    // Small framed landscape vignette on lower wall
    const fx = isLeft ? 74 : 504;
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(fx, 252, 52, 38);
    ctx.fillStyle = PALETTE.navy;
    ctx.fillRect(fx + 3, 255, 46, 32);
    ctx.fillStyle = PALETTE.sageLight;
    ctx.beginPath();
    ctx.moveTo(fx + 3, 287);
    ctx.lineTo(fx + 20, 267);
    ctx.lineTo(fx + 38, 287);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(fx + 38, 265, 4, 0, Math.PI * 2);
    ctx.fill();
  };

  drawBunkSide(true);
  drawBunkSide(false);

  // Reading lamps on upper berths
  // Left upper berth reading sconce (always lit)
  drawWarmGlow(ctx, 162, 162, 44, 0.36);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(156, 146, 12, 6);
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.moveTo(154, 152);
  ctx.lineTo(170, 152);
  ctx.lineTo(175, 166);
  ctx.lineTo(149, 166);
  ctx.closePath();
  ctx.fill();

  // DIFF 3: Right upper berth reading sconce at (478, 158) — lit gold cone vs unlit dark tilted shade
  ctx.save();
  ctx.translate(478, 156);
  if (diff('upper-sconce')) {
    ctx.rotate(0.28);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-6, -10, 12, 6);
    ctx.fillStyle = PALETTE.navySoft;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(8, -4);
    ctx.lineTo(12, 10);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
  } else {
    drawWarmGlow(ctx, 0, 8, 48, 0.44);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-6, -10, 12, 6);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(8, -4);
    ctx.lineTo(13, 10);
    ctx.lineTo(-13, 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // DIFF 7: Open book vs closed sage book on lower-left berth at (112, 332)
  ctx.save();
  if (diff('bed-book')) {
    // Closed sage hardcover shifted slightly
    ctx.fillStyle = PALETTE.sageDark;
    roundRectPath(ctx, 98, 320, 42, 22, 3);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(102, 324, 34, 14);
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.fillRect(100, 341, 38, 4);
  } else {
    // Open cream pages + coral bookmark ribbon
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(86, 324, 52, 20);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(89, 322);
    ctx.quadraticCurveTo(100, 318, 112, 324);
    ctx.quadraticCurveTo(124, 318, 135, 322);
    ctx.lineTo(135, 341);
    ctx.quadraticCurveTo(124, 337, 112, 342);
    ctx.quadraticCurveTo(100, 337, 89, 341);
    ctx.closePath();
    ctx.fill();
    // Coral ribbon bookmark
    ctx.strokeStyle = PALETTE.coral;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(112, 324);
    ctx.lineTo(116, 348);
    ctx.stroke();
  }
  ctx.restore();

  // Small brass folding tray & teacup by lower-right berth
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(436, 342, 54, 6);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(458, 348, 4, 18);
  // Teacup
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.arc(462, 334, 9, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(453, 328, 18, 7);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(472, 332, 4, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  // 4. Center Wall Hooks: Bowler Hat (DIFF 4) + Hanging Navy Wool Coat (DIFF 6)
  // Brass hook rail
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(236, 286, 168, 8);
  for (const hx of [262, 318, 354]) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(hx, 290, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(hx, 290);
    ctx.lineTo(hx, 304);
    ctx.arc(hx, 306, 4, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }

  // DIFF 4: Bowler hat on left hook at (262, 298)
  if (!diff('hat-on-hook')) {
    ctx.save();
    ctx.translate(262, 304);
    ctx.fillStyle = PALETTE.navy;
    ctx.beginPath();
    ctx.arc(0, -4, 19, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-19, -8, 38, 5);
    ctx.fillStyle = PALETTE.navyDeep;
    ctx.beginPath();
    ctx.ellipse(0, -2, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Brass compartment vent grille in center
  ctx.fillStyle = PALETTE.brassDark;
  roundRectPath(ctx, 304, 308, 28, 24, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.4;
  for (let gy = 313; gy <= 327; gy += 4) {
    ctx.beginPath();
    ctx.moveTo(308, gy);
    ctx.lineTo(328, gy);
    ctx.stroke();
  }

  // DIFF 6: Hanging Navy Coat at (354, 354) — brass buttons vs coral scarf draped over collar
  ctx.save();
  ctx.translate(354, 304);
  ctx.fillStyle = PALETTE.navy;
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(0, -4, 14, 4);
  ctx.lineTo(24, 108);
  ctx.lineTo(-24, 108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.navySoft;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Coat lapels
  ctx.fillStyle = PALETTE.navyMid;
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.lineTo(0, 32);
  ctx.lineTo(-16, 30);
  ctx.closePath();
  ctx.moveTo(12, 6);
  ctx.lineTo(0, 32);
  ctx.lineTo(16, 30);
  ctx.closePath();
  ctx.fill();
  // Brass double buttons
  ctx.fillStyle = PALETTE.brassBright;
  for (let by = 40; by <= 74; by += 16) {
    ctx.beginPath();
    ctx.arc(-6, by, 2.5, 0, Math.PI * 2);
    ctx.arc(6, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (diff('coat-buttons')) {
    // Draped coral-red scarf with cream fringe
    ctx.fillStyle = PALETTE.coral;
    roundRectPath(ctx, -16, 4, 32, 16, 6);
    ctx.fill();
    ctx.fillRect(-14, 16, 12, 54);
    ctx.fillRect(4, 16, 12, 42);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.fillRect(-14, 68, 12, 6);
    ctx.fillRect(4, 56, 12, 6);
  }
  ctx.restore();

  // 5. Bunk Ladder on left bunk edge (x: 184..214, y: 190..470) — DIFF 5: middle rung missing at (199, 344)
  ctx.save();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(186, 198);
  ctx.lineTo(182, 466);
  ctx.moveTo(214, 198);
  ctx.lineTo(218, 466);
  ctx.stroke();
  // Brass top hooks
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(186, 200, 6, Math.PI, Math.PI * 2);
  ctx.arc(214, 200, 6, Math.PI, Math.PI * 2);
  ctx.stroke();

  const rungYs = [242, 292, 344, 396, 444];
  rungYs.forEach((ry) => {
    if (ry === 344 && diff('ladder-rung')) return; // Missing middle rung!
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(184, ry - 4, 32, 8);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(184, ry - 4, 5, 8);
    ctx.fillRect(211, ry - 4, 5, 8);
  });
  ctx.restore();

  // 6. Woven Cabin Floor & Runner Carpet (y: 442..560)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 442, SCENE_W, 118);
  // Perspective wooden planks
  ctx.strokeStyle = 'rgba(15, 10, 8, 0.45)';
  ctx.lineWidth = 1.5;
  for (let px = 40; px < SCENE_W; px += 52) {
    ctx.beginPath();
    ctx.moveTo(px, 442);
    ctx.lineTo(px + (px - 320) * 0.28, SCENE_H);
    ctx.stroke();
  }

  // Central woven carpet runner
  ctx.fillStyle = PALETTE.navy;
  ctx.beginPath();
  ctx.moveTo(204, 442);
  ctx.lineTo(436, 442);
  ctx.lineTo(476, SCENE_H);
  ctx.lineTo(164, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(216, 448);
  ctx.lineTo(424, 448);
  ctx.lineTo(460, 554);
  ctx.lineTo(180, 554);
  ctx.closePath();
  ctx.stroke();

  // Diamond motifs down runner
  for (const dy of [474, 514, 548]) {
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.beginPath();
    ctx.moveTo(320, dy - 10);
    ctx.lineTo(342, dy);
    ctx.lineTo(320, dy + 10);
    ctx.lineTo(298, dy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.sage;
    ctx.beginPath();
    ctx.moveTo(320, dy - 5);
    ctx.lineTo(331, dy);
    ctx.lineTo(320, dy + 5);
    ctx.lineTo(309, dy);
    ctx.closePath();
    ctx.fill();
  }

  // DIFF 8: Pair of Embroidered Slippers at (274, 496) — pair vs single slipper
  const drawSlipper = (sx, sy) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = PALETTE.coralDark;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.beginPath();
    ctx.ellipse(0, 5, 7, 10, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(0, -10, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawSlipper(256, 496);
  if (!diff('slippers-pair')) {
    drawSlipper(286, 496);
  }

  // Leather travel satchel beside right lower berth
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, 496, 466, 78, 54, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(514, 488, 8, 12);
  ctx.fillRect(548, 488, 8, 12);
  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(535, 466, 14, Math.PI, Math.PI * 2);
  ctx.stroke();

  drawVignetteBorder(ctx);
}

// =========================================================================
// LEVEL 3: DINING CAR (8 Differences) — Featured in shot=play!
// =========================================================================
export function paintDiningCar(ctx, { seed, diff }) {
  // 1. Arched Clerestory Mahogany Ceiling
  const ceilG = ctx.createLinearGradient(0, 0, 0, 112);
  ceilG.addColorStop(0, PALETTE.woodDeep);
  ceilG.addColorStop(0.6, PALETTE.wood);
  ceilG.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = ceilG;
  ctx.fillRect(0, 0, SCENE_W, 114);

  // Cream inset clerestory panels & brass ribs
  ctx.fillStyle = PALETTE.paperWarm;
  roundRectPath(ctx, 42, 16, 174, 34, 8);
  ctx.fill();
  roundRectPath(ctx, 424, 16, 174, 34, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(42, 16, 174, 34);
  ctx.strokeRect(424, 16, 174, 34);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 108, SCENE_W, 5);

  // Background walls
  drawWoodPaneling(ctx, 0, 113, SCENE_W, 290, 8, PALETTE.wood, PALETTE.woodDark);

  // 2. Left & Right Panorama Night Windows (x: 24..234 and 406..616, y: 122..276)
  const drawDiningWindow = (wx, tag, isLeft) => {
    ctx.fillStyle = PALETTE.woodDeep;
    roundRectPath(ctx, wx - 5, 118, 220, 164, 10);
    ctx.fill();
    drawNightSkyWindow(ctx, wx, 123, 210, 154, seed, tag, { arched: false, starCount: 38, hills: false });

    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, 123, 210, 154);
    ctx.clip();

    // Moonlit mountain ridge
    ctx.fillStyle = '#182840';
    ctx.beginPath();
    ctx.moveTo(wx, 277);
    ctx.lineTo(wx, 212);
    ctx.lineTo(wx + 56, 168);
    ctx.lineTo(wx + 124, 206);
    ctx.lineTo(wx + 178, 162);
    ctx.lineTo(wx + 210, 198);
    ctx.lineTo(wx + 210, 277);
    ctx.closePath();
    ctx.fill();

    // River reflection strip
    ctx.fillStyle = '#203756';
    ctx.fillRect(wx, 226, 210, 51);
    ctx.fillStyle = 'rgba(236, 199, 108, 0.25)';
    for (let ry = 234; ry < 270; ry += 8) {
      ctx.fillRect(wx + 40 + (ry % 16), ry, 34, 2);
    }

    if (isLeft) {
      // Stone alpine viaduct bridge across left window
      ctx.fillStyle = '#33465e';
      ctx.fillRect(wx, 200, 210, 10);
      for (let ax = wx + 18; ax < wx + 200; ax += 42) {
        ctx.fillRect(ax - 5, 208, 10, 24);
        ctx.fillStyle = '#182840';
        ctx.beginPath();
        ctx.arc(ax + 16, 226, 15, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#33465e';
      }
      // DIFF 2: River sailboat added in left window at (128, 196)
      if (diff('window-bridge')) {
        ctx.fillStyle = PALETTE.coral;
        ctx.beginPath();
        ctx.moveTo(106, 232);
        ctx.lineTo(148, 232);
        ctx.lineTo(140, 242);
        ctx.lineTo(114, 242);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.paperLight;
        ctx.beginPath();
        ctx.moveTo(126, 184);
        ctx.lineTo(126, 229);
        ctx.lineTo(146, 229);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.brassBright;
        ctx.beginPath();
        ctx.moveTo(123, 194);
        ctx.lineTo(123, 229);
        ctx.lineTo(108, 229);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Distant alpine village glowing windows on right bank
      ctx.fillStyle = '#121e30';
      for (let vx = wx + 24; vx < wx + 190; vx += 28) {
        ctx.fillRect(vx, 208, 18, 20);
        ctx.fillStyle = PALETTE.brassBright;
        ctx.fillRect(vx + 4, 214, 4, 4);
        ctx.fillRect(vx + 10, 214, 4, 4);
        ctx.fillStyle = '#121e30';
      }
      // Glowing full moon in right window
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.arc(wx + 162, 152, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Brass window frame & sage-valance pelmet
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, 123, 210, 154);
    ctx.fillStyle = PALETTE.sageDark;
    ctx.fillRect(wx - 4, 120, 218, 18);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(wx - 4, 136, 218, 3);
    // Side drapes
    ctx.fillStyle = PALETTE.sage;
    ctx.beginPath();
    ctx.moveTo(wx, 138);
    ctx.lineTo(wx + 24, 138);
    ctx.quadraticCurveTo(wx + 10, 200, wx + 18, 276);
    ctx.lineTo(wx, 276);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(wx + 210, 138);
    ctx.lineTo(wx + 186, 138);
    ctx.quadraticCurveTo(wx + 200, 200, wx + 192, 276);
    ctx.lineTo(wx + 210, 276);
    ctx.closePath();
    ctx.fill();
  };

  drawDiningWindow(24, 'p3_wL', true);
  drawDiningWindow(406, 'p3_wR', false);

  // 3. Central Pier: Evening Menu Board (DIFF 3) + Service Archway with Waiter Silhouette (DIFF 5)
  // Framed Evening Menu Board (x: 264..376, y: 124..242)
  ctx.fillStyle = PALETTE.brass;
  roundRectPath(ctx, 260, 122, 120, 122, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.navyDeep;
  roundRectPath(ctx, 266, 128, 108, 110, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(271, 133, 98, 100);

  // DIFF 3: Menu header crest & bullet colors at (320, 186)
  ctx.fillStyle = PALETTE.paperLight;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EVENING MENU', 320, 150);

  if (diff('menu-header')) {
    // Altered: sage teapot emblem & 4 sage menu rows
    ctx.fillStyle = PALETTE.sageLight;
    ctx.beginPath();
    ctx.arc(320, 174, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(306, 170, 28, 4);
    ctx.fillStyle = PALETTE.sageLight;
    for (let my = 196; my <= 220; my += 8) {
      ctx.fillRect(284, my, 72, 2.5);
    }
  } else {
    // Original: brass crown crest & 3 coral bullets + cream lines
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(306, 176);
    ctx.lineTo(310, 162);
    ctx.lineTo(316, 170);
    ctx.lineTo(320, 160);
    ctx.lineTo(324, 170);
    ctx.lineTo(330, 162);
    ctx.lineTo(334, 176);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const my = 192 + i * 13;
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath();
      ctx.arc(284, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.paperWarm;
      ctx.fillRect(293, my - 1.5, 62, 3);
    }
  }

  // Warm-lit rear service vestibule archway (x: 266..374, y: 256..404)
  ctx.fillStyle = PALETTE.brassMid;
  ctx.beginPath();
  ctx.moveTo(264, 404);
  ctx.lineTo(264, 304);
  ctx.arc(320, 304, 56, Math.PI, Math.PI * 2);
  ctx.lineTo(376, 404);
  ctx.closePath();
  ctx.fill();

  const archG = ctx.createRadialGradient(320, 308, 12, 320, 326, 90);
  archG.addColorStop(0, '#fff7db');
  archG.addColorStop(0.6, '#e2be72');
  archG.addColorStop(1, '#9d7635');
  ctx.fillStyle = archG;
  ctx.beginPath();
  ctx.moveTo(270, 404);
  ctx.lineTo(270, 306);
  ctx.arc(320, 306, 50, Math.PI, Math.PI * 2);
  ctx.lineTo(370, 404);
  ctx.closePath();
  ctx.fill();

  // Waiter Silhouette inside vestibule archway
  ctx.save();
  ctx.fillStyle = PALETTE.navyDeep;
  // Head & neat bow tie
  ctx.beginPath();
  ctx.arc(312, 294, 10, 0, Math.PI * 2);
  ctx.fill();
  // Torso & tuxedo tails
  ctx.beginPath();
  ctx.moveTo(298, 310);
  ctx.lineTo(326, 310);
  ctx.lineTo(330, 362);
  ctx.lineTo(294, 362);
  ctx.closePath();
  ctx.fill();
  // Legs
  ctx.fillRect(300, 362, 9, 40);
  ctx.fillRect(315, 362, 9, 40);
  // Crisp cream shirt V & coral bow tie
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.moveTo(306, 310);
  ctx.lineTo(318, 310);
  ctx.lineTo(312, 328);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.fillRect(308, 309, 8, 4);
  // Raised arm holding silver serving tray at (332, 326)
  ctx.strokeStyle = PALETTE.navyDeep;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(322, 318);
  ctx.lineTo(336, 336);
  ctx.lineTo(336, 326);
  ctx.stroke();

  // Silver tray
  ctx.fillStyle = PALETTE.slateLight;
  ctx.fillRect(312, 324, 48, 4);

  // DIFF 5: Waiter's silver tray at (320, 324) — domed silver cloche vs champagne bottle & flute
  if (diff('waiter-cloche')) {
    // Tall dark sage champagne bottle + flute
    ctx.fillStyle = PALETTE.sageDeep;
    ctx.fillRect(326, 298, 10, 26);
    ctx.fillRect(329, 288, 4, 12);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(328, 288, 6, 4);
    ctx.strokeStyle = PALETTE.navyDeep;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(348, 324);
    ctx.lineTo(348, 306);
    ctx.stroke();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.fillRect(344, 294, 8, 13);
  } else {
    // Classic domed silver cloche cover with brass knob
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(336, 324, 19, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.navyMid;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(336, 303, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Ornate Central Brass Chandelier (DIFF 1: center globe at (320, 76))
  ctx.save();
  drawWarmGlow(ctx, 320, 68, 125, 0.34);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(316, 0, 8, 52);
  ctx.beginPath();
  ctx.arc(320, 56, 12, 0, Math.PI * 2);
  ctx.fill();
  // Curved brass arms
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 3.5;
  for (const dx of [-58, -28, 28, 58]) {
    ctx.beginPath();
    ctx.moveTo(320, 56);
    ctx.quadraticCurveTo(320 + dx * 0.55, 76, 320 + dx, 58);
    ctx.stroke();
    // Frosted glowing globe
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(320 + dx, 52, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(320 + dx - 6, 58, 12, 4);
  }
  // DIFF 1: Center lower frosted globe at (320, 76)
  if (!diff('chandelier-globe')) {
    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.arc(320, 78, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // Dark thin brass spike finial instead of glowing center globe
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(316, 66);
    ctx.lineTo(324, 66);
    ctx.lineTo(320, 86);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 5. Checkered Mosaic Aisle Floor (y: 404..560)
  ctx.fillStyle = PALETTE.paperWarm;
  ctx.fillRect(0, 404, SCENE_W, 156);
  for (let row = 0; row < 6; row++) {
    const y0 = 404 + row * 26;
    for (let col = 0; col < 16; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = PALETTE.sageDark;
        ctx.fillRect(col * 40, y0, 40, 26);
      }
    }
  }
  // Brass aisle floor vent grate
  ctx.fillStyle = PALETTE.brassMid;
  roundRectPath(ctx, 294, 488, 52, 34, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.navyDeep;
  ctx.lineWidth = 2;
  for (let gx = 302; gx <= 338; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(gx, 493);
    ctx.lineTo(gx, 517);
    ctx.stroke();
  }

  // 6. Plush Booth Seating & Draped Dining Tables (Left & Right)
  const drawDiningBoothAndTable = (isLeft) => {
    const tx = isLeft ? 18 : 388;
    const tw = 234;
    // Velvet booth seat backs behind table
    ctx.fillStyle = PALETTE.navyMid;
    roundRectPath(ctx, tx - 4, 292, tw + 8, 84, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Tufted vertical ribs on booth back
    ctx.strokeStyle = PALETTE.navyDeep;
    ctx.lineWidth = 1.6;
    for (let rx = tx + 24; rx < tx + tw - 10; rx += 32) {
      ctx.beginPath();
      ctx.moveTo(rx, 296);
      ctx.lineTo(rx, 366);
      ctx.stroke();
    }

    // Table surface & crisp cream tablecloth drape
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(tx, 356);
    ctx.lineTo(tx + tw, 356);
    ctx.lineTo(tx + tw + (isLeft ? 10 : 6), 544);
    ctx.lineTo(tx - (isLeft ? 6 : 10), 544);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.paperDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sage embroidered table runner
    ctx.fillStyle = PALETTE.sage;
    ctx.fillRect(tx + 10, 356, tw - 20, 18);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(tx + 10, 372, tw - 20, 3);

    // Tablecloth hem scallops
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.fillRect(tx - 4, 496, tw + 8, 48);
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx - 4, 496);
    ctx.lineTo(tx + tw + 4, 496);
    ctx.stroke();
  };

  drawDiningBoothAndTable(true);
  drawDiningBoothAndTable(false);

  // Brass Table Lamps on both tables
  // DIFF 4: Left table lamp shade at (68, 294) — cream pleated vs coral-red pleated
  const drawTableLamp = (lx, ly, coralShade) => {
    drawWarmGlow(ctx, lx, ly + 8, 56, 0.36);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(lx, ly + 66, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(lx - 3.5, ly + 18, 7, 48);
    // Lamp shade
    ctx.fillStyle = coralShade ? PALETTE.coral : PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(lx - 15, ly - 10);
    ctx.lineTo(lx + 15, ly - 10);
    ctx.lineTo(lx + 24, ly + 20);
    ctx.lineTo(lx - 24, ly + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Pleat lines
    ctx.strokeStyle = coralShade ? PALETTE.coralDark : PALETTE.paperDark;
    ctx.lineWidth = 1.2;
    for (let px = -12; px <= 12; px += 6) {
      ctx.beginPath();
      ctx.moveTo(lx + px * 0.65, ly - 9);
      ctx.lineTo(lx + px, ly + 19);
      ctx.stroke();
    }
  };

  drawTableLamp(68, 298, diff('left-lamp-shade'));
  drawTableLamp(572, 298, false);

  // LEFT TABLE PROPS: Dinner plate, silverware, bread basket, carafe, DIFF 6 crystal goblet
  // Bread basket
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath();
  ctx.ellipse(152, 378, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.ellipse(144, 374, 10, 6, -0.2, 0, Math.PI * 2);
  ctx.ellipse(160, 374, 10, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Dinner plate & gold rim
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.ellipse(116, 440, 44, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.sage;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(116, 440, 32, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Folded sage napkin on left of plate
  ctx.fillStyle = PALETTE.sageDark;
  ctx.fillRect(46, 422, 20, 36);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(44, 437, 24, 5);
  // Fork & knife
  ctx.strokeStyle = PALETTE.slateLight;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(168, 424);
  ctx.lineTo(168, 456);
  ctx.stroke();

  // DIFF 6: Filled ruby/coral crystal goblet at (186, 396) — present in original, missing in altered
  if (!diff('left-napkin-glass')) {
    ctx.save();
    ctx.translate(186, 396);
    ctx.strokeStyle = PALETTE.slateLight;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 26);
    ctx.moveTo(-10, 26);
    ctx.lineTo(10, 26);
    ctx.stroke();
    ctx.fillStyle = 'rgba(250, 245, 232, 0.65)';
    ctx.beginPath();
    ctx.moveTo(-12, -16);
    ctx.lineTo(12, -16);
    ctx.quadraticCurveTo(12, 8, 0, 9);
    ctx.quadraticCurveTo(-12, 8, -12, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(10, -4);
    ctx.quadraticCurveTo(9, 7, 0, 8);
    ctx.quadraticCurveTo(-9, 7, -10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.navyMid;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12, -16);
    ctx.lineTo(12, -16);
    ctx.quadraticCurveTo(12, 8, 0, 9);
    ctx.quadraticCurveTo(-12, 8, -12, -16);
    ctx.stroke();
    ctx.restore();
  }

  // RIGHT TABLE PROPS: Silver teapot, wine bottle, DIFF 7 silver sugar bowl, DIFF 8 evening tart
  // Silver tea service pot
  ctx.fillStyle = PALETTE.slateLight;
  ctx.beginPath();
  ctx.ellipse(492, 378, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.navyMid;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(492, 360, 4, 0, Math.PI * 2);
  ctx.fill();

  // DIFF 7: Silver sugar bowl on right table edge at (434, 412) — present in original, missing in altered
  if (!diff('aisle-sugar')) {
    ctx.save();
    ctx.translate(434, 412);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.ellipse(0, 6, 17, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Side handles
    ctx.beginPath();
    ctx.arc(-18, 4, 5, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(18, 4, 5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // Lid & knob
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.ellipse(0, -4, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.arc(0, -10, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // DIFF 8: Dessert plate with evening tart at (526, 432) — whole lattice tart vs single sliced wedge with berry
  ctx.save();
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.ellipse(526, 438, 42, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  if (diff('right-tart')) {
    // Sliced wedge with cream dollop
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(506, 444);
    ctx.lineTo(548, 444);
    ctx.lineTo(542, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(506, 442, 42, 6);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(536, 424, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sage;
    ctx.beginPath();
    ctx.ellipse(544, 420, 6, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Whole golden lattice tart
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(526, 436, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.coralDark;
    ctx.beginPath();
    ctx.ellipse(526, 434, 23, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Lattice crust cross-hatch
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.2;
    for (let dx = -14; dx <= 14; dx += 9) {
      ctx.beginPath();
      ctx.moveTo(526 + dx - 6, 424);
      ctx.lineTo(526 + dx + 6, 444);
      ctx.moveTo(526 + dx + 6, 424);
      ctx.lineTo(526 + dx - 6, 444);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.sageLight;
    ctx.beginPath();
    ctx.ellipse(526, 433, 6, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawVignetteBorder(ctx);
}

// =========================================================================
// LEVEL 4: LIBRARY CAR (9 Differences) — Featured in shot=hint!
// =========================================================================
export function paintLibraryCar(ctx, { seed, diff }) {
  // 1. Walnut Paneled Ceiling & Striped Sage Wall Backdrop
  drawStripedWallpaper(ctx, 0, 56, SCENE_W, 384, 14, '#24353a', '#1c2b30', 'rgba(201,155,59,0.18)');
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(0, 0, SCENE_W, 56);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 53, SCENE_W, 4);
  // Overhead brass gallery track & warm dome sconces
  for (const lx of [120, 320, 520]) {
    drawWarmGlow(ctx, lx, 62, 110, 0.24);
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(lx - 18, 44, 36, 9);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(lx, 54, 13, 0, Math.PI);
    ctx.fill();
  }

  // 2. Floor-to-Ceiling Mahogany Bookshelves (Left: 18..208, Right: 432..622)
  const bookColors = [
    PALETTE.navy, PALETTE.navyMid, PALETTE.sageDark, PALETTE.sage,
    PALETTE.coralDark, PALETTE.coral, PALETTE.woodMid, PALETTE.brassDark, PALETTE.slate,
  ];

  const drawBookshelf = (bx, tag, isLeft) => {
    const bw = 190;
    const by = 64;
    const bh = 368;

    // Outer mahogany frame
    ctx.fillStyle = PALETTE.woodDeep;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(bx + 8, by + 10, bw - 16, bh - 18);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
    // Crown cornice
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(bx - 4, by - 4, bw + 8, 12);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(bx - 4, by + 6, bw + 8, 2.5);

    const shelfYs = [126, 180, 234, 288, 342, 396];
    const rng = subRng(seed, tag + '_books');

    shelfYs.forEach((sy, sIdx) => {
      // Wooden shelf board
      ctx.fillStyle = PALETTE.woodMid;
      ctx.fillRect(bx + 6, sy, bw - 12, 8);
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(bx + 6, sy, bw - 12, 2);

      // Populate books along this shelf
      let curX = bx + 12;
      const rightEdge = bx + bw - 12;
      while (curX < rightEdge - 14) {
        const w = 9 + Math.floor(rng() * 10);
        const h = 32 + Math.floor(rng() * 14);
        const col = bookColors[Math.floor(rng() * bookColors.length)];
        const hasBand = rng() > 0.35;
        const bandCol = rng() > 0.5 ? PALETTE.brassBright : PALETTE.paperWarm;

        // Leave clean dedicated space for Hourglass on left shelf index 2 around x: 64..102
        if (isLeft && sIdx === 2 && curX > 56 && curX < 104) {
          curX = 106;
          continue;
        }
        // Leave clean space for DIFF 3 leaning coral folio on left shelf index 4 around x: 112..152
        if (isLeft && sIdx === 4 && curX > 106 && curX < 154) {
          curX = 156;
          continue;
        }

        if (curX + w > rightEdge) break;
        ctx.fillStyle = col;
        ctx.fillRect(curX, sy - h, w - 1, h);
        ctx.strokeStyle = 'rgba(10, 14, 24, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(curX, sy - h, w - 1, h);
        if (hasBand) {
          ctx.fillStyle = bandCol;
          ctx.fillRect(curX + 1, sy - h + 6, w - 3, 2.5);
          ctx.fillRect(curX + 1, sy - 10, w - 3, 2.5);
        }
        curX += w;
      }
    });
  };

  drawBookshelf(18, 'p4_shelfL', true);
  drawBookshelf(432, 'p4_shelfR', false);

  // DIFF 1: Brass Hourglass on Left Bookshelf at (82, 204) — present in original, missing in altered
  if (!diff('hourglass-shelf')) {
    ctx.save();
    ctx.translate(82, 208);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-13, -22, 26, 4.5);
    ctx.fillRect(-13, 18, 26, 4.5);
    // Brass pillars
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-10, -18, 2.5, 36);
    ctx.fillRect(7.5, -18, 2.5, 36);
    // Glass bulbs
    ctx.fillStyle = 'rgba(250, 245, 232, 0.78)';
    ctx.beginPath();
    ctx.moveTo(-8, -17);
    ctx.lineTo(8, -17);
    ctx.lineTo(1.5, 0);
    ctx.lineTo(8, 18);
    ctx.lineTo(-8, 18);
    ctx.lineTo(-1.5, 0);
    ctx.closePath();
    ctx.fill();
    // Sand inside bulbs
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(-6, 17);
    ctx.lineTo(6, 17);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.lineTo(4, -9);
    ctx.lineTo(0, -1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // DIFF 3: Leaning Coral Encyclopedia on Left Shelf at (132, 306) — present in original, dark gap in altered
  if (!diff('book-gap')) {
    ctx.save();
    ctx.translate(132, 340);
    ctx.rotate(0.24);
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-10, -44, 16, 44);
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-10, -44, 16, 44);
    ctx.fillStyle = PALETTE.paperLight;
    ctx.fillRect(-8, -36, 12, 8);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-8, -12, 12, 3);
    ctx.restore();
  }

  // Brass rolling library ladder on left bookcase edge
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(176, 66);
  ctx.lineTo(172, 424);
  ctx.moveTo(198, 66);
  ctx.lineTo(194, 424);
  ctx.stroke();
  for (let ly = 96; ly <= 406; ly += 36) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(174, ly, 22, 4);
  }

  // 3. Two Framed Antique Railway Maps in Center Bay (y: 80..196)
  const drawFramedMap = (mx, isRight) => {
    ctx.fillStyle = PALETTE.woodDeep;
    ctx.fillRect(mx - 4, 80, 90, 118);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(mx - 2, 82, 86, 114);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(mx + 2, 86, 78, 106);

    // Vintage parchment landmass & rivers
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.beginPath();
    ctx.moveTo(mx + 6, 108);
    ctx.quadraticCurveTo(mx + 38, 92, mx + 70, 118);
    ctx.quadraticCurveTo(mx + 64, 162, mx + 22, 174);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.sageDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Dashed route line
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = PALETTE.navy;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx + 12, 166);
    ctx.quadraticCurveTo(mx + 42, 134, mx + 68, 106);
    ctx.stroke();
    ctx.restore();

    // Brass nameplate below map
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(mx + 20, 202, 42, 8);

    if (isRight) {
      // DIFF 2: Right framed map compass rose vs coral railway loop at (368, 140)
      if (diff('map-compass')) {
        ctx.strokeStyle = PALETTE.coral;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx + 46, 142, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = PALETTE.coral;
        for (const [dx, dy] of [[-18, 0], [18, 0], [0, -18], [0, 18]]) {
          ctx.beginPath();
          ctx.arc(mx + 46 + dx, 142 + dy, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Ornate brass & navy 8-point compass rose
        const cx = mx + 48;
        const cy = 148;
        ctx.fillStyle = PALETTE.navy;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx + 6, cy - 6);
        ctx.lineTo(cx + 22, cy);
        ctx.lineTo(cx + 6, cy + 6);
        ctx.lineTo(cx, cy + 22);
        ctx.lineTo(cx - 6, cy + 6);
        ctx.lineTo(cx - 22, cy);
        ctx.lineTo(cx - 6, cy - 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.brassBright;
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Left map decorative mountain peaks
      ctx.strokeStyle = PALETTE.woodMid;
      ctx.lineWidth = 1.5;
      for (const [px, py] of [[24, 126], [38, 120], [52, 130]]) {
        ctx.beginPath();
        ctx.moveTo(mx + px - 7, py + 8);
        ctx.lineTo(mx + px, py);
        ctx.lineTo(mx + px + 7, py + 8);
        ctx.stroke();
      }
    }
  };
  drawFramedMap(232, false);
  drawFramedMap(326, true);

  // 4. Polished Hardwood Floor & Ornate Woven Rug (y: 422..560)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 422, SCENE_W, 138);
  ctx.strokeStyle = 'rgba(12, 8, 6, 0.45)';
  ctx.lineWidth = 1.4;
  for (let fy = 436; fy < SCENE_H; fy += 18) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(SCENE_W, fy);
    ctx.stroke();
  }

  // Ornate Woven Railway Rug (x: 130..510, y: 444..544)
  ctx.fillStyle = PALETTE.navy;
  ctx.beginPath();
  ctx.moveTo(154, 444);
  ctx.lineTo(486, 444);
  ctx.lineTo(526, 542);
  ctx.lineTo(114, 542);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Inner coral & paper borders
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(168, 454);
  ctx.lineTo(472, 454);
  ctx.lineTo(506, 532);
  ctx.lineTo(134, 532);
  ctx.closePath();
  ctx.stroke();
  // Cream fringes on left & right rug edges
  ctx.strokeStyle = PALETTE.paperWarm;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const ly = 448 + t * 90;
    const lx = 152 - t * 38;
    const rx = 488 + t * 38;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx - 9, ly);
    ctx.moveTo(rx, ly);
    ctx.lineTo(rx + 9, ly);
    ctx.stroke();
  }

  // DIFF 9: Central Woven Rug Medallion Pattern at (320, 494) — 3 brass diamonds vs 2 coral octagons with cream star
  if (diff('rug-medallion')) {
    for (const mx of [274, 366]) {
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath();
      ctx.ellipse(mx, 494, 30, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.paperLight;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.arc(mx, 494, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (const mx of [244, 320, 396]) {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.moveTo(mx, 474);
      ctx.lineTo(mx + 26, 494);
      ctx.lineTo(mx, 514);
      ctx.lineTo(mx - 26, 494);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.sageLight;
      ctx.beginPath();
      ctx.moveTo(mx, 484);
      ctx.lineTo(mx + 12, 494);
      ctx.lineTo(mx, 504);
      ctx.lineTo(mx - 12, 494);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 5. Tufted Sage-Leather Wingback Reading Armchair (x: 242..398, y: 242..436)
  ctx.save();
  // Legs
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(258, 404, 10, 36);
  ctx.fillRect(372, 404, 10, 36);
  // Wingback silhouette
  ctx.fillStyle = PALETTE.sageDark;
  roundRectPath(ctx, 250, 236, 140, 150, 24);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Inner tufted backrest
  ctx.fillStyle = PALETTE.sage;
  roundRectPath(ctx, 266, 252, 108, 110, 14);
  ctx.fill();
  // Tuft diamond buttons
  ctx.fillStyle = PALETTE.sageDeep;
  for (const [bx, by] of [[292, 276], [320, 276], [348, 276], [306, 302], [334, 302]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolled arms & seat cushion
  ctx.fillStyle = PALETTE.sageDark;
  roundRectPath(ctx, 238, 326, 28, 78, 12);
  ctx.fill();
  roundRectPath(ctx, 374, 326, 28, 78, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.sage;
  roundRectPath(ctx, 262, 356, 116, 48, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // DIFF 5: Throw Pillow in Armchair at (340, 336) — striped cream/brass vs coral/cream diamond
  ctx.save();
  ctx.translate(340, 336);
  ctx.rotate(0.14);
  if (diff('chair-pillow')) {
    ctx.fillStyle = PALETTE.coral;
    roundRectPath(ctx, -22, -20, 44, 40, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, 12);
    ctx.lineTo(-13, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.paperLight;
    roundRectPath(ctx, -22, -20, 44, 40, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-20, -10, 40, 5);
    ctx.fillRect(-20, 4, 40, 5);
  }
  ctx.restore();
  ctx.restore();

  // 6. Left Foreground Mahogany Side Table + Brass-Horn Gramophone (DIFF 4: horn resized at (102, 344))
  // Table
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(36, 406, 134, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(50, 420, 10, 92);
  ctx.fillRect(146, 420, 10, 92);
  ctx.fillRect(52, 476, 100, 8);
  // Gramophone mahogany cabinet & crank
  ctx.fillStyle = PALETTE.wood;
  roundRectPath(ctx, 64, 374, 76, 32, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Vinyl platter
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.beginPath();
  ctx.ellipse(102, 372, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.beginPath();
  ctx.ellipse(102, 372, 9, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Brass tone arm & support bracket
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(74, 374);
  ctx.lineTo(74, 354);
  ctx.lineTo(88, 346);
  ctx.stroke();

  // DIFF 4: Gramophone Brass Horn at (102, 344) — large dramatic flared bell vs compact upright horn
  ctx.save();
  if (diff('gramophone-horn')) {
    ctx.translate(96, 344);
    ctx.rotate(-0.55);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.quadraticCurveTo(8, -6, 16, -24);
    ctx.lineTo(28, -14);
    ctx.quadraticCurveTo(14, 0, -4, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.ellipse(22, -19, 6, 13, 0.72, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(82, 352);
    ctx.quadraticCurveTo(106, 332, 128, 308);
    ctx.lineTo(136, 366);
    ctx.quadraticCurveTo(108, 354, 82, 356);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.ellipse(132, 337, 11, 29, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // 7. Standing Antique Brass-Meridian Globe at (434, 392) — DIFF 6
  ctx.save();
  // Turned wooden stand
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(429, 430, 10, 62);
  ctx.beginPath();
  ctx.ellipse(434, 494, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Globe sphere
  const globeAlt = diff('globe-meridian');
  ctx.fillStyle = globeAlt ? PALETTE.navy : PALETTE.paper;
  ctx.beginPath();
  ctx.arc(434, 392, 30, 0, Math.PI * 2);
  ctx.fill();
  // Continents
  ctx.save();
  ctx.beginPath();
  ctx.arc(434, 392, 29, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = globeAlt ? PALETTE.coral : PALETTE.sage;
  ctx.beginPath();
  ctx.ellipse(422, 382, 14, 10, -0.3, 0, Math.PI * 2);
  ctx.ellipse(446, 400, 13, 12, 0.25, 0, Math.PI * 2);
  ctx.ellipse(448, 376, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Latitude & longitude lines
  ctx.strokeStyle = globeAlt ? 'rgba(236, 199, 108, 0.55)' : 'rgba(22, 33, 56, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(404, 392);
  ctx.lineTo(464, 392);
  ctx.ellipse(434, 392, 12, 29, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // Brass meridian arc
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(434, 392, 34, -Math.PI * 0.65, Math.PI * 0.65);
  ctx.stroke();
  ctx.restore();

  // 8. Right Foreground Tea Table: Porcelain Teapot (DIFF 7) + Brass Gooseneck Reading Lamp (DIFF 8)
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.ellipse(544, 412, 70, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(538, 428, 12, 82);
  ctx.beginPath();
  ctx.ellipse(544, 512, 32, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // DIFF 7: Porcelain Teapot at (508, 376) — cream/sage vs coral-red
  ctx.save();
  ctx.translate(508, 384);
  const potAlt = diff('teapot-lid');
  ctx.fillStyle = potAlt ? PALETTE.coral : PALETTE.paperLight;
  ctx.beginPath();
  ctx.ellipse(0, 4, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Spout & handle
  ctx.strokeStyle = potAlt ? PALETTE.coralDark : PALETTE.paperDark;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-18, 4);
  ctx.quadraticCurveTo(-29, -2, -26, -12);
  ctx.stroke();
  ctx.strokeStyle = potAlt ? PALETTE.coral : PALETTE.paperLight;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(20, 3, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Decorative band & lid
  ctx.fillStyle = potAlt ? PALETTE.brassBright : PALETTE.sage;
  ctx.fillRect(-18, 1, 36, 5);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(0, -14, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Small teacup beside teapot
  ctx.fillStyle = PALETTE.paperLight;
  ctx.beginPath();
  ctx.arc(544, 402, 9, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(535, 396, 18, 7);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(530, 409, 28, 3);

  // DIFF 8: Brass Gooseneck Reading Lamp at (568, 326) — cream warm shade vs green banker shade angled down
  ctx.save();
  const lampAlt = diff('reading-lamp');
  drawWarmGlow(ctx, 562, 344, 54, 0.34, lampAlt ? '140, 200, 155' : '242, 208, 122');
  // Base & curved gooseneck
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(582, 402, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(582, 399);
  ctx.bezierCurveTo(586, 354, 584, 314, 566, 316);
  ctx.stroke();
  // Shade
  ctx.translate(566, 326);
  ctx.rotate(lampAlt ? 0.12 : -0.35);
  ctx.fillStyle = lampAlt ? PALETTE.sage : PALETTE.paperLight;
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.lineTo(16, -8);
  ctx.lineTo(22, 12);
  ctx.lineTo(-22, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Stack of leather folios bottom-left of rug
  ctx.fillStyle = PALETTE.coralDark;
  ctx.fillRect(166, 504, 54, 12);
  ctx.fillStyle = PALETTE.sageDark;
  ctx.fillRect(170, 493, 46, 11);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(172, 496, 42, 2);

  drawVignetteBorder(ctx);
}

// =========================================================================
// LEVEL 5: OBSERVATORY CAR (10 Differences)
// =========================================================================
export function paintObservatoryCar(ctx, { seed, diff }) {
  // 1. Deep Midnight Sky through Arched Glass Observatory Dome (y: 0..268)
  const sky = ctx.createLinearGradient(0, 0, 0, 275);
  sky.addColorStop(0, '#070d1b');
  sky.addColorStop(0.55, '#111e38');
  sky.addColorStop(1, '#1d3154');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 276);

  // Subtle Milky Way diagonal stardust band
  const mw = ctx.createLinearGradient(60, 20, 560, 240);
  mw.addColorStop(0, 'rgba(243, 233, 210, 0)');
  mw.addColorStop(0.45, 'rgba(243, 233, 210, 0.08)');
  mw.addColorStop(0.65, 'rgba(201, 155, 59, 0.06)');
  mw.addColorStop(1, 'rgba(243, 233, 210, 0)');
  ctx.fillStyle = mw;
  ctx.fillRect(0, 0, SCENE_W, 260);

  // Dense field of deterministic stars
  const starRng = subRng(seed, 'p5_stars');
  for (let i = 0; i < 110; i++) {
    const sx = 12 + starRng() * (SCENE_W - 24);
    const sy = 10 + starRng() * 238;
    const r = 0.6 + starRng() * 1.5;
    ctx.fillStyle = starRng() > 0.72 ? PALETTE.brassBright : PALETTE.paperLight;
    ctx.globalAlpha = 0.35 + starRng() * 0.65;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // DIFF 1: Crescent Moon top-left at (142, 84) — horns right vs mirrored horns left + comet
  ctx.save();
  drawWarmGlow(ctx, 142, 84, 48, 0.3);
  if (diff('dome-moon')) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(142, 84, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c162b';
    ctx.beginPath();
    ctx.arc(133, 80, 18.5, 0, Math.PI * 2);
    ctx.fill();
    // Glowing comet streak below moon
    ctx.strokeStyle = PALETTE.paperLight;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(164, 102);
    ctx.lineTo(186, 114);
    ctx.stroke();
    ctx.fillStyle = PALETTE.coralBright;
    ctx.beginPath();
    ctx.arc(164, 102, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(142, 84, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c162b';
    ctx.beginPath();
    ctx.arc(151, 80, 18.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // DIFF 2: Central Etched Constellation at (322, 74) — 5-star brass kite vs coral North Star + cross
  const cPts = [[284, 72], [312, 46], [358, 62], [336, 98], [296, 94]];
  ctx.strokeStyle = 'rgba(236, 199, 108, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cPts[0][0], cPts[0][1]);
  for (let i = 1; i < cPts.length; i++) ctx.lineTo(cPts[i][0], cPts[i][1]);
  ctx.closePath();
  ctx.stroke();
  cPts.forEach(([px, py]) => {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  if (diff('constellation-star')) {
    // Prominent bright coral 4-point star in center with diagonal connecting line
    ctx.strokeStyle = PALETTE.coralBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(284, 72);
    ctx.lineTo(358, 62);
    ctx.stroke();
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(322, 58);
    ctx.lineTo(326, 70);
    ctx.lineTo(338, 74);
    ctx.lineTo(326, 78);
    ctx.lineTo(322, 90);
    ctx.lineTo(318, 78);
    ctx.lineTo(306, 74);
    ctx.lineTo(318, 70);
    ctx.closePath();
    ctx.fill();
  }

  // Right sky etched constellation (static)
  const rPts = [[456, 66], [492, 54], [526, 76], [504, 108], [468, 96]];
  ctx.strokeStyle = 'rgba(236, 199, 108, 0.48)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  rPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  rPts.forEach(([px, py]) => {
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Curved Brass Observatory Dome Ribs
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(320, 266, 336, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  for (const xStart of [96, 210, 430, 544]) {
    ctx.beginPath();
    ctx.moveTo(320, 0);
    ctx.quadraticCurveTo((320 + xStart) / 2, 110, xStart, 266);
    ctx.stroke();
  }
  // Horizontal dome ring beams
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 142);
  ctx.quadraticCurveTo(320, 114, SCENE_W, 142);
  ctx.stroke();

  // Hanging Dome Lanterns (Left always warm gold; DIFF 3 Right at (548, 166) warm gold vs sage glass)
  drawBrassLantern(ctx, 92, 166, 1.05, PALETTE.paperLight, 0.36);
  drawBrassLantern(
    ctx,
    548,
    166,
    1.05,
    diff('right-lantern') ? PALETTE.sageLight : PALETTE.paperLight,
    0.42
  );

  // 2. Curved Waist-High Mahogany Wainscoting & Floor
  drawWoodPaneling(ctx, 0, 256, SCENE_W, 142, 10, PALETTE.wood, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(0, 253, SCENE_W, 5);
  ctx.fillRect(0, 394, SCENE_W, 4);

  // Dark slate & inlaid wood floor
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.fillRect(0, 398, SCENE_W, 162);
  ctx.strokeStyle = 'rgba(201, 155, 59, 0.25)';
  ctx.lineWidth = 1.5;
  for (let fx = 0; fx <= SCENE_W; fx += 64) {
    ctx.beginPath();
    ctx.moveTo(fx, 398);
    ctx.lineTo(fx + (fx - 320) * 0.32, SCENE_H);
    ctx.stroke();
  }

  // DIFF 10: Brass Floor Compass Medallion at (320, 518) — 8-point brass/navy vs 4-point coral medallion
  ctx.save();
  ctx.translate(320, 518);
  ctx.fillStyle = PALETTE.navyMid;
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (diff('floor-compass')) {
    // 4-point cream star + coral center disc
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(14, -6);
    ctx.lineTo(62, 0);
    ctx.lineTo(14, 6);
    ctx.lineTo(0, 24);
    ctx.lineTo(-14, 6);
    ctx.lineTo(-62, 0);
    ctx.lineTo(-14, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 8-point brass compass star + navy ring
    ctx.fillStyle = PALETTE.brassBright;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const lenX = i % 2 === 0 ? 60 : 38;
      const lenY = i % 2 === 0 ? 22 : 14;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.16) * 14, Math.sin(a - 0.16) * 6);
      ctx.lineTo(Math.cos(a) * lenX, Math.sin(a) * lenY);
      ctx.lineTo(Math.cos(a + 0.16) * 14, Math.sin(a + 0.16) * 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.navyDeep;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Framed Star Charts on Left & Right Wainscot
  // DIFF 5: Left Framed Lunar Chart at (76, 312) — 4 moon phases vs single solar eclipse ring
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(32, 272, 88, 80);
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.fillRect(36, 276, 80, 72);
  if (diff('left-starchart')) {
    // Large solar eclipse halo
    ctx.strokeStyle = PALETTE.coralBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(76, 312, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.navy;
    ctx.beginPath();
    ctx.arc(76, 312, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Row of 4 cream lunar phases
    [48, 66, 84, 102].forEach((mx, i) => {
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.arc(mx, 312, 7, 0, Math.PI * 2);
      ctx.fill();
      if (i !== 2) {
        ctx.fillStyle = PALETTE.navyDeep;
        ctx.beginPath();
        ctx.arc(mx + (i === 0 ? 4 : i === 1 ? 2 : -4), 312, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // DIFF 6: Right Framed Celestial Chart at (564, 312) — navy/brass rings vs cream/coral meridian
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(520, 272, 88, 80);
  const rcAlt = diff('right-starchart');
  ctx.fillStyle = rcAlt ? PALETTE.paper : PALETTE.navyDeep;
  ctx.fillRect(524, 276, 80, 72);
  ctx.strokeStyle = rcAlt ? PALETTE.coral : PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(564, 312, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(564, 312, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(532, 312);
  ctx.lineTo(596, 312);
  ctx.moveTo(564, 282);
  ctx.lineTo(564, 342);
  ctx.stroke();

  // 4. Tall Brass Refracting Telescope on Mahogany Tripod (left-center)
  ctx.save();
  // Tripod legs
  ctx.strokeStyle = PALETTE.woodMid;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(192, 286);
  ctx.lineTo(132, 466);
  ctx.moveTo(192, 286);
  ctx.lineTo(194, 474);
  ctx.moveTo(192, 286);
  ctx.lineTo(244, 460);
  ctx.stroke();
  // Brass tripod mount collar
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(192, 280, 12, 0, Math.PI * 2);
  ctx.fill();

  // Main angled brass optical tube
  ctx.translate(192, 266);
  ctx.rotate(-0.46);
  // DIFF 4: Small brass finder-scope tube atop main telescope at (192, 236) — present vs missing
  if (!diff('telescope-finder')) {
    ctx.fillStyle = PALETTE.brassMid;
    ctx.fillRect(-16, -28, 6, 12);
    ctx.fillRect(22, -28, 6, 12);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-36, -34, 78, 9);
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-38, -35, 8, 11);
  }
  // Main barrel
  const tubeG = ctx.createLinearGradient(0, -16, 0, 16);
  tubeG.addColorStop(0, PALETTE.brassBright);
  tubeG.addColorStop(0.5, PALETTE.brass);
  tubeG.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = tubeG;
  ctx.beginPath();
  ctx.moveTo(-78, -14);
  ctx.lineTo(68, -8);
  ctx.lineTo(68, 8);
  ctx.lineTo(-78, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Objective lens hood & eyepiece
  ctx.fillStyle = PALETTE.navy;
  ctx.fillRect(-86, -17, 12, 34);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(68, -5, 22, 10);
  ctx.restore();

  // Velvet astronomer stool beside telescope
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(102, 460, 7, 36);
  ctx.fillRect(142, 460, 7, 36);
  ctx.fillStyle = PALETTE.coralDark;
  roundRectPath(ctx, 94, 444, 62, 18, 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 5. Central Mahogany Star-Charts Table (x: 214..430, y: 364..480)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(234, 424, 12, 62);
  ctx.fillRect(398, 424, 12, 62);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.moveTo(214, 376);
  ctx.lineTo(430, 376);
  ctx.lineTo(448, 434);
  ctx.lineTo(196, 434);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Unrolled cream parchment star chart across table
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(234, 382);
  ctx.lineTo(408, 382);
  ctx.lineTo(418, 426);
  ctx.lineTo(222, 426);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.navySoft;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(322, 404, 44, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(278, 404);
  ctx.lineTo(366, 404);
  ctx.stroke();

  // DIFF 9: Brass Chart Dividers vs Coral-Sealed Scroll on left of chart table at (268, 404)
  ctx.save();
  if (diff('table-dividers')) {
    // Rolled cream scroll tied with coral ribbon & wax seal
    ctx.translate(268, 404);
    ctx.rotate(-0.22);
    ctx.fillStyle = PALETTE.paperLight;
    roundRectPath(ctx, -22, -8, 44, 16, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodMid;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-5, -9, 10, 18);
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Gleaming open brass calipers / dividers
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(268, 386);
    ctx.lineTo(252, 420);
    ctx.moveTo(268, 386);
    ctx.lineTo(284, 418);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(268, 386, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(268, 388, 18, 0.9, 2.25);
    ctx.stroke();
  }
  ctx.restore();

  // Brass inkwell + DIFF 8: Feather Quill at (378, 374) — present vs missing
  ctx.fillStyle = PALETTE.navy;
  roundRectPath(ctx, 368, 382, 20, 16, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(373, 378, 10, 5);
  if (!diff('quill-inkwell')) {
    ctx.save();
    ctx.translate(378, 380);
    ctx.strokeStyle = PALETTE.paperLight;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -18, 22, -32);
    ctx.stroke();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.quadraticCurveTo(2, -24, 24, -34);
    ctx.quadraticCurveTo(22, -16, 8, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.coral;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(7, -11);
    ctx.lineTo(20, -29);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Ornate Mechanical Brass Orrery on Pedestal (right) — DIFF 7 planet moved/recolored
  // Carved pedestal
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(496, 386, 22, 86);
  ctx.fillStyle = PALETTE.wood;
  roundRectPath(ctx, 466, 376, 82, 14, 4);
  ctx.fill();
  roundRectPath(ctx, 472, 468, 70, 14, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(466, 376, 82, 14);

  // Orrery concentric brass rings & central golden sun
  ctx.save();
  ctx.translate(507, 336);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-4, 0, 8, 40);
  // Concentric orbital rings
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 20, -0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 13, 0.12, 0, Math.PI * 2);
  ctx.stroke();
  // Central brass sun
  drawWarmGlow(ctx, 0, 0, 26, 0.42);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  // Small static sage moon on inner ring
  ctx.fillStyle = PALETTE.sageLight;
  ctx.beginPath();
  ctx.arc(-32, 5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // DIFF 7: Outer ringed planet moved & recolored — brass Saturn upper-right vs coral planet upper-left
  if (diff('orrery-planet')) {
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.arc(-28, -14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.paperLight;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-28, -14, 17, 5, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(28, -16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(28, -16, 18, 5, 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Rolled chart tube basket bottom-right
  ctx.fillStyle = PALETTE.wood;
  roundRectPath(ctx, 560, 444, 44, 58, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [rx, ry, rot] of [[570, 426, -0.15], [582, 422, 0.04], [594, 428, 0.18]]) {
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(rot);
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.fillRect(-4, 0, 8, 28);
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-4, 10, 8, 3);
    ctx.restore();
  }

  drawVignetteBorder(ctx);
}

// =========================================================================
// LEVEL 6: GREENHOUSE CAR (10 Differences)
// =========================================================================
export function paintGreenhouseCar(ctx, { seed, diff }) {
  // 1. Twilight Conservatory Sky behind Arched Glass Roof & Back Wall
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#0f1b30');
  sky.addColorStop(0.5, '#1f3550');
  sky.addColorStop(1, '#365266');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, 430);

  // Soft stars visible through glass conservatory roof
  const starRng = subRng(seed, 'p6_stars');
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = PALETTE.paperLight;
    ctx.globalAlpha = 0.35 + starRng() * 0.5;
    ctx.beginPath();
    ctx.arc(16 + starRng() * 608, 12 + starRng() * 145, 0.8 + starRng() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Wrought-iron cream-and-sage glass roof ribs & panes
  ctx.strokeStyle = PALETTE.paperWarm;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(320, 200, 340, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  for (const rx of [68, 152, 236, 320, 404, 488, 572]) {
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx, 428);
    ctx.stroke();
  }
  for (const ry of [62, 124, 186, 250]) {
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(SCENE_W, ry);
    ctx.stroke();
  }

  // Climbing sage ivy tendrils along top glass ribs
  const ivyRng = subRng(seed, 'p6_ivy');
  for (let ix = 20; ix < SCENE_W - 20; ix += 24) {
    const iy = 22 + ivyRng() * 28;
    ctx.fillStyle = ivyRng() > 0.5 ? PALETTE.sage : PALETTE.sageLight;
    ctx.beginPath();
    ctx.ellipse(ix, iy, 9, 5, (ivyRng() - 0.5) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm conservatory glow lamps on upper iron columns
  drawWarmGlow(ctx, 186, 78, 72, 0.24);
  drawWarmGlow(ctx, 454, 78, 72, 0.24);

  // 2. Central Arched Botanical Palm Alcove behind Bench (x: 224..416, y: 158..356)
  ctx.fillStyle = 'rgba(24, 42, 46, 0.65)';
  ctx.beginPath();
  ctx.moveTo(226, 360);
  ctx.lineTo(226, 238);
  ctx.arc(320, 238, 94, Math.PI, Math.PI * 2);
  ctx.lineTo(414, 360);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Tall lush palm & monstera fronds inside alcove
  const drawFrond = (fx, fy, angle, len, col) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -14, len, -4);
    ctx.stroke();
    ctx.fillStyle = col;
    for (let t = 0.2; t <= 0.92; t += 0.14) {
      const lx = len * t;
      const ly = -9 * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.ellipse(lx, ly - 7, 11, 3.6, -0.5, 0, Math.PI * 2);
      ctx.ellipse(lx, ly + 7, 11, 3.6, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  drawFrond(316, 336, -1.95, 138, PALETTE.sageDark);
  drawFrond(320, 336, -1.55, 146, PALETTE.sage);
  drawFrond(324, 336, -1.12, 136, PALETTE.sageLight);
  drawFrond(310, 344, -2.35, 112, PALETTE.sage);
  drawFrond(330, 344, -0.78, 112, PALETTE.sageDark);

  // DIFF 5: Bright Coral Hibiscus Blossom amid Alcove Leaves at (354, 248) — added in altered
  if (diff('monstera-leaf')) {
    ctx.save();
    ctx.translate(354, 248);
    ctx.fillStyle = PALETTE.coral;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 11, Math.sin(a) * 11, 10, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Three Hanging Fern Baskets (Left, Center DIFF 1, Right)
  const drawHangingFern = (fx, fy, compactCoral = false) => {
    ctx.save();
    ctx.translate(fx, fy);
    // Brass chains
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -fy);
    ctx.lineTo(0, -24);
    ctx.moveTo(0, -24);
    ctx.lineTo(-24, 0);
    ctx.moveTo(0, -24);
    ctx.lineTo(24, 0);
    ctx.stroke();

    // Fronds
    if (compactCoral) {
      // Compact rosette with coral flowers
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? PALETTE.sageLight : PALETTE.sage;
        ctx.beginPath();
        ctx.ellipse(i * 9, -8, 12, 6, i * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [bx, by] of [[-18, -14], [0, -18], [18, -14]]) {
        ctx.fillStyle = PALETTE.coral;
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.brassBright;
        ctx.beginPath();
        ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Lush trailing waterfall fern fronds
      for (let i = -4; i <= 4; i++) {
        ctx.strokeStyle = i % 2 === 0 ? PALETTE.sageLight : PALETTE.sage;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(i * 6, -4);
        ctx.quadraticCurveTo(i * 15, 16, i * 13, 38 + (4 - Math.abs(i)) * 7);
        ctx.stroke();
        ctx.fillStyle = PALETTE.sageLight;
        ctx.beginPath();
        ctx.ellipse(i * 12, 24 + (4 - Math.abs(i)) * 4, 7, 3.5, i * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Woven brass-rimmed basket bowl
    ctx.fillStyle = PALETTE.woodMid;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawHangingFern(122, 114, false);
  drawHangingFern(320, 102, diff('center-fern'));
  drawHangingFern(518, 114, false);

  // 4. Ornate Domed Brass Birdcage at (434, 218) — DIFF 3 Songbird inside vs empty perch
  ctx.save();
  ctx.translate(434, 218);
  // Hanging hook
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(0, -40);
  ctx.stroke();
  // Cage back glow
  ctx.fillStyle = 'rgba(245, 236, 215, 0.14)';
  ctx.beginPath();
  ctx.arc(0, -12, 28, Math.PI, Math.PI * 2);
  ctx.lineTo(28, 30);
  ctx.lineTo(-28, 30);
  ctx.closePath();
  ctx.fill();

  // Perch bar
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 14);
  ctx.lineTo(22, 14);
  ctx.stroke();

  // DIFF 3: Brass-gold songbird perched inside vs empty perch with hanging ring
  if (!diff('birdcage-bird')) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 12, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-11, -3, 6.5, 0, Math.PI * 2);
    ctx.fill();
    // Tail & beak & coral breast
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(-17, -4);
    ctx.lineTo(-23, -2);
    ctx.lineTo(-17, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(8, 4);
    ctx.lineTo(20, 11);
    ctx.lineTo(15, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.navyDeep;
    ctx.beginPath();
    ctx.arc(-13, -4, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Empty swing ring hanging from dome top
    ctx.strokeStyle = PALETTE.coralBright;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 2, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cage brass vertical bars & dome outline
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -12, 28, Math.PI, Math.PI * 2);
  ctx.lineTo(28, 30);
  ctx.lineTo(-28, 30);
  ctx.closePath();
  ctx.stroke();
  for (const bx of [-16, -6, 6, 16]) {
    ctx.beginPath();
    ctx.moveTo(bx, -36 + Math.abs(bx) * 0.45);
    ctx.lineTo(bx, 30);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-30, 28, 60, 7);
  ctx.restore();

  // 5. Checkered Conservatory Stone Tile Floor (y: 424..560)
  ctx.fillStyle = PALETTE.paperWarm;
  ctx.fillRect(0, 424, SCENE_W, 136);
  for (let row = 0; row < 5; row++) {
    const ty = 424 + row * 28;
    for (let col = 0; col < 16; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = '#334552';
        ctx.fillRect(col * 40, ty, 40, 28);
      }
    }
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 422, SCENE_W, 4);

  // 6. Tiered Cedar Potting Shelves Left & Right + Potted Plants
  const drawPottedPlant = (px, py, potColor, leafStyle = 'bush') => {
    // Foliage first
    if (leafStyle === 'snake') {
      ctx.fillStyle = PALETTE.sageLight;
      for (const dx of [-10, -3, 4, 11]) {
        ctx.beginPath();
        ctx.moveTo(px + dx - 3, py - 10);
        ctx.lineTo(px + dx, py - 46 + Math.abs(dx));
        ctx.lineTo(px + dx + 3, py - 10);
        ctx.closePath();
        ctx.fill();
      }
    } else if (leafStyle === 'geranium') {
      ctx.fillStyle = PALETTE.sageDark;
      ctx.beginPath();
      ctx.arc(px, py - 18, 17, 0, Math.PI * 2);
      ctx.fill();
      for (const [fx, fy] of [[-9, -28], [2, -33], [11, -24]]) {
        ctx.fillStyle = PALETTE.coral;
        ctx.beginPath();
        ctx.arc(px + fx, py + fy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = PALETTE.sage;
      ctx.beginPath();
      ctx.arc(px - 8, py - 20, 12, 0, Math.PI * 2);
      ctx.arc(px + 8, py - 20, 12, 0, Math.PI * 2);
      ctx.arc(px, py - 28, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pot
    ctx.fillStyle = potColor;
    ctx.beginPath();
    ctx.moveTo(px - 17, py - 12);
    ctx.lineTo(px + 17, py - 12);
    ctx.lineTo(px + 12, py + 12);
    ctx.lineTo(px - 12, py + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(px - 19, py - 15, 38, 5);
  };

  // Left Potting Shelf Unit (x: 16..182)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(22, 206, 8, 224);
  ctx.fillRect(168, 206, 8, 224);
  for (const sy of [272, 344, 412]) {
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(16, sy, 166, 9);
  }
  drawPottedPlant(56, 260, PALETTE.coralDark, 'geranium');
  drawPottedPlant(54, 332, PALETTE.navy, 'snake');
  drawPottedPlant(132, 332, PALETTE.paperWarm, 'bush');
  drawPottedPlant(64, 400, PALETTE.sageDark, 'geranium');
  drawPottedPlant(138, 400, PALETTE.woodLight, 'snake');

  // DIFF 4: Glass Bell Cloche on Left Top Shelf at (118, 256) — cloche present vs removed revealing coral bloom
  ctx.save();
  ctx.translate(118, 272);
  ctx.fillStyle = PALETTE.brassMid;
  ctx.fillRect(-20, -4, 40, 4);
  if (diff('glass-cloche')) {
    // Open blooming coral flower, no glass dome
    ctx.strokeStyle = PALETTE.sageLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -28);
    ctx.stroke();
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.arc(0, -32, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(0, -32, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Small green sprout inside clear domed glass bell cloche
    ctx.fillStyle = PALETTE.sageLight;
    ctx.beginPath();
    ctx.ellipse(-6, -12, 7, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(6, -12, 7, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 236, 215, 0.34)';
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-18, -22);
    ctx.arc(0, -22, 18, Math.PI, Math.PI * 2);
    ctx.lineTo(18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.paperLight;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(0, -43, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Right Potting Shelf Unit (x: 468..624)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(474, 206, 8, 224);
  ctx.fillRect(612, 206, 8, 224);
  for (const sy of [272, 344, 412]) {
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(468, sy, 156, 9);
  }
  drawPottedPlant(506, 260, PALETTE.paperWarm, 'bush');
  drawPottedPlant(576, 260, PALETTE.sageDark, 'geranium');
  drawPottedPlant(504, 332, PALETTE.woodLight, 'snake');
  drawPottedPlant(506, 400, PALETTE.navyMid, 'bush');
  drawPottedPlant(578, 400, PALETTE.coralDark, 'geranium');

  // DIFF 6: Large Ceramic Planter on Right Mid Shelf at (552, 294) — navy herringbone vs coral brass-rim
  ctx.save();
  ctx.translate(566, 332);
  // Aloe leaves above pot
  ctx.fillStyle = PALETTE.sageLight;
  for (const a of [-0.5, -0.2, 0.15, 0.45]) {
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(0, -34);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (diff('pot-stripe')) {
    ctx.fillStyle = PALETTE.coral;
    roundRectPath(ctx, -22, -20, 44, 32, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-24, -22, 48, 6);
  } else {
    ctx.fillStyle = PALETTE.navy;
    roundRectPath(ctx, -22, -20, 44, 32, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.paperLight;
    ctx.lineWidth = 2.2;
    for (let y = -12; y <= 4; y += 8) {
      ctx.beginPath();
      ctx.moveTo(-18, y);
      ctx.lineTo(-9, y - 4);
      ctx.lineTo(0, y);
      ctx.lineTo(9, y - 4);
      ctx.lineTo(18, y);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 7. Central Slatted Sage Conservatory Bench (x: 214..426, y: 318..438)
  ctx.fillStyle = PALETTE.sageDark;
  ctx.fillRect(224, 322, 192, 12);
  ctx.fillRect(224, 340, 192, 12);
  ctx.fillRect(224, 358, 192, 12);
  ctx.fillStyle = PALETTE.sage;
  ctx.fillRect(216, 376, 208, 16);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(216, 376, 208, 16);
  // Wrought-iron bench legs & armrests
  ctx.strokeStyle = PALETTE.navyDeep;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(226, 318);
  ctx.lineTo(226, 434);
  ctx.moveTo(414, 318);
  ctx.lineTo(414, 434);
  ctx.stroke();

  // DIFF 7: Straw Hat vs Navy Botanical Ledger on Central Bench at (274, 364)
  ctx.save();
  ctx.translate(274, 372);
  if (diff('bench-hat')) {
    // Navy hardcover botanical ledger with brass corners
    ctx.fillStyle = PALETTE.navy;
    roundRectPath(ctx, -26, -12, 52, 20, 3);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.strokeRect(-22, -8, 44, 12);
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(-4, -12, 8, 20);
  } else {
    // Cream straw sunhat with sage ribbon
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.beginPath();
    ctx.ellipse(0, 2, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = PALETTE.paperLight;
    ctx.beginPath();
    ctx.arc(0, 0, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sage;
    ctx.fillRect(-17, -4, 34, 6);
  }
  ctx.restore();

  // 8. Foreground Floor Props: Watering Can (DIFF 8), Garden Trowel (DIFF 9), Potted Citrus Tree (DIFF 10)
  // DIFF 8: Watering Can at (186, 478) — brass pointing right vs sage pointing left
  ctx.save();
  ctx.translate(186, 480);
  const canAlt = diff('watering-can');
  if (canAlt) ctx.scale(-1, 1);
  const canColor = canAlt ? PALETTE.sage : PALETTE.brass;
  const canHi = canAlt ? PALETTE.sageLight : PALETTE.brassBright;
  // Long spout
  ctx.strokeStyle = canColor;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(18, 6);
  ctx.lineTo(48, -16);
  ctx.stroke();
  // Rose sprinkler head
  ctx.fillStyle = canHi;
  ctx.beginPath();
  ctx.ellipse(50, -18, 5, 9, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // Can body
  ctx.fillStyle = canColor;
  roundRectPath(ctx, -22, -16, 44, 34, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.navyDeep;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = canHi;
  ctx.fillRect(-20, -10, 40, 5);
  // Arched handle
  ctx.strokeStyle = canHi;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(-6, -16, 18, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();

  // DIFF 9: Hand Garden Trowel on Floor Tiles at (376, 496) — present vs missing
  // Folded garden cloth always present
  ctx.fillStyle = PALETTE.paperLight;
  ctx.save();
  ctx.translate(376, 504);
  ctx.rotate(0.1);
  ctx.fillRect(-28, -10, 56, 20);
  ctx.strokeStyle = PALETTE.sage;
  ctx.lineWidth = 2;
  ctx.strokeRect(-24, -6, 48, 12);
  ctx.restore();
  if (!diff('floor-trowel')) {
    ctx.save();
    ctx.translate(376, 496);
    ctx.rotate(-0.32);
    // Wooden grip
    ctx.fillStyle = PALETTE.woodMid;
    roundRectPath(ctx, -30, -5, 22, 10, 4);
    ctx.fill();
    // Brass scoop blade
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(24, -8);
    ctx.quadraticCurveTo(34, 0, 24, 8);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // DIFF 10: Potted Miniature Citrus Tree bottom-right at (532, 466) — golden lemons vs coral blossoms & small pot
  ctx.save();
  ctx.translate(534, 488);
  const treeAlt = diff('citrus-pot');
  // Trunk
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-5, -42, 10, 42);
  // Canopy
  ctx.fillStyle = PALETTE.sageDark;
  ctx.beginPath();
  ctx.arc(0, -56, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sage;
  ctx.beginPath();
  ctx.arc(-14, -52, 22, 0, Math.PI * 2);
  ctx.arc(16, -54, 22, 0, Math.PI * 2);
  ctx.arc(0, -68, 22, 0, Math.PI * 2);
  ctx.fill();

  if (treeAlt) {
    // 5 coral blossoms + smaller cream pot
    for (const [bx, by] of [[-18, -56], [0, -72], [18, -56], [-8, -42], [12, -40]]) {
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.paperWarm;
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(20, -4);
    ctx.lineTo(15, 22);
    ctx.lineTo(-15, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // 3 golden lemons + tall navy glazed planter
    for (const [lx, ly] of [[-14, -58], [14, -64], [4, -44]]) {
      ctx.fillStyle = PALETTE.brassBright;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 8, 5.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.navy;
    ctx.beginPath();
    ctx.moveTo(-28, -8);
    ctx.lineTo(28, -8);
    ctx.lineTo(22, 28);
    ctx.lineTo(-22, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-30, -12, 60, 6);
  }
  ctx.restore();

  // 9. Illustrated Butterflies fluttering in the warm conservatory air
  const drawButterfly = (bx, by, wingCol, spotCol, tilt = -0.2) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(tilt);
    ctx.fillStyle = wingCol;
    ctx.beginPath();
    ctx.ellipse(-9, -4, 11, 7, -0.4, 0, Math.PI * 2);
    ctx.ellipse(9, -4, 11, 7, 0.4, 0, Math.PI * 2);
    ctx.ellipse(-7, 6, 8, 5.5, 0.4, 0, Math.PI * 2);
    ctx.ellipse(7, 6, 8, 5.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spotCol;
    ctx.beginPath();
    ctx.arc(-10, -4, 3, 0, Math.PI * 2);
    ctx.arc(10, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.navyDeep;
    ctx.fillRect(-1.5, -9, 3, 18);
    ctx.restore();
  };

  // DIFF 2: Upper-left butterfly at (228, 178) — brass-gold vs coral-red shifted to (254, 164)
  if (diff('butterfly-top')) {
    drawButterfly(254, 164, PALETTE.coral, PALETTE.paperLight, 0.25);
  } else {
    drawButterfly(228, 178, PALETTE.brassBright, PALETTE.navy, -0.25);
  }
  // Static companion butterflies
  drawButterfly(388, 256, PALETTE.paperLight, PALETTE.coral, 0.18);
  drawButterfly(108, 390, PALETTE.paperWarm, PALETTE.navy, -0.3);

  drawVignetteBorder(ctx);
}

// =========================================================================
// SCENE DISPATCHER
// =========================================================================
const PAINTERS = [
  paintDeparturePlatform,
  paintSleeperBerths,
  paintDiningCar,
  paintLibraryCar,
  paintObservatoryCar,
  paintGreenhouseCar,
];

export function paintScene(ctx, levelIndex, { altered = false, seed = 101 } = {}) {
  const painter = PAINTERS[Math.max(0, Math.min(PAINTERS.length - 1, levelIndex))];
  ctx.save();
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  const diff = () => Boolean(altered);
  painter(ctx, { seed, altered: Boolean(altered), diff });
  ctx.restore();
}
