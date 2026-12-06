// Every tuning number, colour and story constant in one place. The scene is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size. All text is Indonesian: the game is set on
// an Indonesian coast and tells its story in Indonesian.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Dialogue bar (top) and inventory strip (bottom) inside the 720-high scene. */
export const SCENE_H = 600;
export const DIALOGUE = { x: 16, y: 608, width: 1248, height: 48 };
export const INVENTORY = { x: 16, y: 662, width: 1248, height: 50 };
export const SLOT = { size: 46, gap: 8 };

export const PALETTE = {
  backdrop: '#171019',
  skyTop: '#241d4e',
  skyMid: '#6e3f66',
  skyLow: '#d97b4a',
  sea: '#1d3a5f',
  seaLight: '#e08a4e',
  cliff: '#3a2b3f',
  sand: '#8a6a4a',
  wall: '#4a3428',
  wallDark: '#38271d',
  floor: '#5a3d26',
  floorDark: '#4a3018',
  desk: '#6b4423',
  deskDark: '#54331a',
  rug: '#7a2e3a',
  rugGold: '#c9a227',
  wood: '#8a5a2e',
  lampGlow: '#ffd98a',
  beam: 'rgba(255, 217, 138, 0.55)',
  keeper: '#241a16',
  keeperApron: '#d8cfc0',
  cat: '#d97b2f',
  catDark: '#a85a1d',
  panel: '#1c1410',
  panelEdge: '#8a6a3a',
  text: '#f2e8d5',
  muted: '#c9b18a',
  accent: '#f2c94c',
  danger: '#e5534b',
};

/** System font stack only: no webfont, no network. */
export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspot rectangles in logical scene coordinates (x, y, w, h). */
export const HOTSPOTS = {
  window: { x: 60, y: 30, w: 680, h: 390, label: 'Jendela — Laut', verb: 'Lihat' },
  telescope: { x: 676, y: 330, w: 150, h: 270, label: 'Teleskop Kuningan', verb: 'Lihat' },
  keeper: { x: 148, y: 238, w: 132, h: 362, label: 'Nara si Penjaga', verb: 'Bicara' },
  cat: { x: 458, y: 492, w: 124, h: 88, label: 'Kopi si Kucing', verb: 'Elus' },
  rug: { x: 378, y: 520, w: 264, h: 66, label: 'Permadani', verb: 'Angkat' },
  drawer: { x: 828, y: 468, w: 176, h: 92, label: 'Laci Meja', verb: 'Buka' },
  lamp: { x: 1058, y: 348, w: 92, h: 96, label: 'Lampu Minyak', verb: 'Nyalakan' },
  radio: { x: 828, y: 384, w: 102, h: 62, label: 'Radio Tua', verb: 'Dengarkan' },
};

export const HOTSPOT_ORDER = ['window', 'telescope', 'keeper', 'rug', 'cat', 'drawer', 'lamp', 'radio'];

/** Where the cat sits: on the rug before it is fed, on the window sill after. */
export const CAT_SPOTS = {
  rug: { x: 458, y: 492, w: 124, h: 88 },
  sill: { x: 380, y: 378, w: 124, h: 88 },
};

/** The hotspot rectangles as they are right now: the cat's moves with it. */
export function currentHotspots(state) {
  const rects = { ...HOTSPOTS };
  rects.cat = { ...(state && state.flags.catFed ? CAT_SPOTS.sill : CAT_SPOTS.rug), label: HOTSPOTS.cat.label, verb: HOTSPOTS.cat.verb };
  return rects;
}

/** The items the inventory can hold. `icon` is drawn by inventory.js. */
export const ITEMS = {
  coin: { name: 'Koin Tembaga', hint: 'Koin tua bergambar mercusuar.' },
  bread: { name: 'Roti Kering', hint: 'Bekal Nara. Kopi pasti suka.' },
  key: { name: 'Kunci Kuningan', hint: 'Kunci kecil berkarat — pas untuk laci.' },
  cloth: { name: 'Kain Lensa', hint: 'Kain lembut untuk membersihkan lensa.' },
  note: { name: 'Catatan Penjaga', hint: 'Tulisan tangan ayah Nara.' },
};

export const START_INVENTORY = ['coin', 'bread'];

/** The story beats, in order. The stage number is the count of beats done. */
export const STAGES = [
  'Awal',
  'Kopi diberi makan',
  'Kunci ditemukan',
  'Laci terbuka',
  'Lensa bersih',
  'Perahu terlihat',
  'Lampu menyala',
  'Sinyal terkirim',
];

export const INTRO = 'Senja di Mercusuar Terakhir. Badai datang, dan perahu nelayan belum kembali. Nara harus menyalakan mercusuar — tapi lensanya berembun, dan kuncinya entah ke mana.';

/** Best (fewest steps) is kept between visits, this browser only. */
export const BEST_KEY = 'mercusuar-terakhir.best-steps';
