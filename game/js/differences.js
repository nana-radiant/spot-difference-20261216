// Difference definitions for all 6 carriages + generous hit testing.
// Scene coordinate space: 640 x 560.

export const SCENE_W = 640;
export const SCENE_H = 560;
export const DEFAULT_HIT_RADIUS = 34;

export const LEVELS = [
  {
    id: 'platform',
    index: 0,
    numeral: 'I',
    name: 'Departure Platform',
    subtitle: 'Dusk lamps, steam & porter trolleys',
    timeLimit: 180,
    defaultSeed: 101,
    differences: [
      { id: 'clock-time', x: 320, y: 88, r: 36, type: 'pattern', label: 'Station clock hands' },
      { id: 'carriage-number', x: 148, y: 306, r: 35, type: 'pattern', label: 'Carriage number plate' },
      { id: 'poster-moon', x: 582, y: 194, r: 38, type: 'missing', label: 'Lighthouse travel poster' },
      { id: 'hatbox-color', x: 512, y: 352, r: 36, type: 'recolor', label: 'Trolley hatbox' },
      { id: 'cat-bow', x: 106, y: 452, r: 36, type: 'added', label: 'Platform cat collar & tail' },
      { id: 'umbrella-suitcase', x: 228, y: 462, r: 36, type: 'missing', label: 'Leaning umbrella' },
      { id: 'signal-lantern', x: 358, y: 472, altX: 396, altY: 472, r: 34, type: 'moved', label: 'Conductor hand lantern' },
    ],
  },
  {
    id: 'sleeper',
    index: 1,
    numeral: 'II',
    name: 'Sleeper Berths',
    subtitle: 'Mahogany bunks, moonlight & brass sconces',
    timeLimit: 185,
    defaultSeed: 202,
    differences: [
      { id: 'moon-phase', x: 382, y: 118, r: 35, type: 'pattern', label: 'Moon phase in window' },
      { id: 'curtain-tieback', x: 224, y: 182, altX: 416, altY: 182, r: 36, type: 'recolor', label: 'Window drapery color' },
      { id: 'upper-sconce', x: 478, y: 158, r: 34, type: 'missing', label: 'Upper reading sconce glow' },
      { id: 'hat-on-hook', x: 262, y: 298, r: 34, type: 'missing', label: 'Bowler hat on hook' },
      { id: 'ladder-rung', x: 199, y: 344, r: 34, type: 'missing', label: 'Bunk ladder middle rung' },
      { id: 'coat-buttons', x: 354, y: 344, r: 36, type: 'added', label: 'Hanging coat scarf' },
      { id: 'bed-book', x: 112, y: 332, r: 35, type: 'recolor', label: 'Book on lower berth' },
      { id: 'slippers-pair', x: 282, y: 496, r: 36, type: 'missing', label: 'Embroidered slippers' },
    ],
  },
  {
    id: 'dining',
    index: 2,
    numeral: 'III',
    name: 'Dining Car',
    subtitle: 'Linen tables, chandelier & evening menu',
    timeLimit: 190,
    defaultSeed: 303,
    differences: [
      { id: 'chandelier-globe', x: 320, y: 78, r: 36, type: 'missing', label: 'Chandelier center globe' },
      { id: 'window-bridge', x: 126, y: 214, r: 36, type: 'added', label: 'River sailboat by viaduct' },
      { id: 'menu-header', x: 320, y: 188, r: 36, type: 'pattern', label: 'Evening menu crest' },
      { id: 'left-lamp-shade', x: 68, y: 304, r: 35, type: 'recolor', label: 'Left table lamp shade' },
      { id: 'waiter-cloche', x: 334, y: 314, r: 35, type: 'resized', label: 'Waiter silver tray' },
      { id: 'left-napkin-glass', x: 186, y: 396, r: 34, type: 'missing', label: 'Crystal goblet' },
      { id: 'aisle-sugar', x: 434, y: 412, r: 34, type: 'missing', label: 'Silver sugar bowl' },
      { id: 'right-tart', x: 526, y: 434, r: 35, type: 'pattern', label: 'Plated evening tart' },
    ],
  },
  {
    id: 'library',
    index: 3,
    numeral: 'IV',
    name: 'Library Car',
    subtitle: 'Folio shelves, gramophone & brass globe',
    timeLimit: 200,
    defaultSeed: 404,
    differences: [
      { id: 'hourglass-shelf', x: 82, y: 208, r: 34, type: 'missing', label: 'Shelf hourglass' },
      { id: 'map-compass', x: 372, y: 145, r: 35, type: 'pattern', label: 'Framed map compass rose' },
      { id: 'book-gap', x: 132, y: 318, r: 34, type: 'missing', label: 'Leaning coral folio' },
      { id: 'gramophone-horn', x: 108, y: 340, r: 36, type: 'resized', label: 'Gramophone brass horn' },
      { id: 'chair-pillow', x: 340, y: 336, r: 35, type: 'recolor', label: 'Armchair cushion' },
      { id: 'globe-meridian', x: 434, y: 392, r: 35, type: 'recolor', label: 'Standing brass globe' },
      { id: 'teapot-lid', x: 508, y: 384, r: 34, type: 'recolor', label: 'Porcelain teapot' },
      { id: 'reading-lamp', x: 566, y: 326, r: 35, type: 'recolor', label: 'Gooseneck reading lamp' },
      { id: 'rug-medallion', x: 320, y: 494, r: 36, type: 'pattern', label: 'Woven rug medallions' },
    ],
  },
  {
    id: 'observatory',
    index: 4,
    numeral: 'V',
    name: 'Observatory Car',
    subtitle: 'Glass dome, brass telescope & orrery',
    timeLimit: 210,
    defaultSeed: 505,
    differences: [
      { id: 'dome-moon', x: 142, y: 84, r: 35, type: 'pattern', label: 'Crescent moon orientation' },
      { id: 'constellation-star', x: 322, y: 74, r: 36, type: 'added', label: 'Dome constellation star' },
      { id: 'right-lantern', x: 548, y: 174, r: 35, type: 'recolor', label: 'Hanging arch lantern' },
      { id: 'telescope-finder', x: 204, y: 239, r: 34, type: 'missing', label: 'Telescope finder scope' },
      { id: 'left-starchart', x: 76, y: 312, r: 35, type: 'pattern', label: 'Left lunar chart' },
      { id: 'right-starchart', x: 564, y: 312, r: 35, type: 'recolor', label: 'Right celestial chart' },
      { id: 'orrery-planet', x: 534, y: 320, altX: 479, altY: 322, r: 36, type: 'moved', label: 'Brass orrery planet' },
      { id: 'quill-inkwell', x: 386, y: 368, r: 34, type: 'missing', label: 'Feather quill in inkwell' },
      { id: 'table-dividers', x: 268, y: 404, r: 35, type: 'pattern', label: 'Brass chart dividers' },
      { id: 'floor-compass', x: 320, y: 518, r: 36, type: 'pattern', label: 'Floor compass medallion' },
    ],
  },
  {
    id: 'greenhouse',
    index: 5,
    numeral: 'VI',
    name: 'Greenhouse Car',
    subtitle: 'Glass rafters, hanging ferns & songbird',
    timeLimit: 210,
    defaultSeed: 606,
    differences: [
      { id: 'center-fern', x: 320, y: 108, r: 36, type: 'resized', label: 'Center hanging fern' },
      { id: 'butterfly-top', x: 228, y: 178, altX: 254, altY: 164, r: 35, type: 'moved', label: 'Upper butterfly' },
      { id: 'birdcage-bird', x: 434, y: 220, r: 35, type: 'missing', label: 'Songbird in brass cage' },
      { id: 'glass-cloche', x: 118, y: 254, r: 35, type: 'missing', label: 'Glass bell cloche' },
      { id: 'monstera-leaf', x: 354, y: 248, r: 35, type: 'added', label: 'Coral alcove blossom' },
      { id: 'pot-stripe', x: 566, y: 326, r: 36, type: 'pattern', label: 'Right shelf ceramic pot' },
      { id: 'bench-hat', x: 274, y: 368, r: 35, type: 'pattern', label: 'Straw hat on bench' },
      { id: 'watering-can', x: 186, y: 478, r: 36, type: 'recolor', label: 'Watering can' },
      { id: 'floor-trowel', x: 376, y: 496, r: 34, type: 'missing', label: 'Garden trowel on tiles' },
      { id: 'citrus-pot', x: 534, y: 454, r: 40, type: 'resized', label: 'Potted citrus tree' },
    ],
  },
];

export function getLevel(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

/**
 * Find an unfound difference within generous click radius of scene coordinates (x, y).
 * Supports optional secondary coordinates (altX, altY) for moved items so clicking
 * either the original or moved position registers cleanly.
 */
export function findDifferenceAt(level, x, y, foundIds) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of level.differences) {
    if (foundIds.has(diff.id)) continue;
    const rad = diff.r || DEFAULT_HIT_RADIUS;
    const d1 = Math.hypot(x - diff.x, y - diff.y);
    let d = d1;
    if (typeof diff.altX === 'number' && typeof diff.altY === 'number') {
      const d2 = Math.hypot(x - diff.altX, y - diff.altY);
      d = Math.min(d1, d2);
    }
    if (d <= rad && d < bestDist) {
      bestDist = d;
      best = diff;
    }
  }
  return best;
}

/**
 * Check if the click is on an already-found difference (so double clicks are ignored softly).
 */
export function isAlreadyFoundAt(level, x, y, foundIds) {
  for (const diff of level.differences) {
    if (!foundIds.has(diff.id)) continue;
    const rad = (diff.r || DEFAULT_HIT_RADIUS) * 0.85;
    if (Math.hypot(x - diff.x, y - diff.y) <= rad) return true;
    if (typeof diff.altX === 'number' && Math.hypot(x - diff.altX, y - diff.altY) <= rad) return true;
  }
  return false;
}
