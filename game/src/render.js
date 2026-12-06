// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred. Everything is
// painted in code — gradients, silhouettes, the lighthouse beam, the cat —
// there are no image files at all. Text that holds a number is rebuilt only
// when the number changes, so a frame allocates nothing.

import { CAT_SPOTS, DIALOGUE, FIELD, FONT, HOTSPOTS, HOTSPOT_ORDER, INVENTORY, ITEMS, PALETTE, SCENE_H, SLOT, UI_FONT, currentHotspots } from './config.js';
import { drawItemIcon, itemName, SLOT_X0 } from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';

const WIN = { x: 60, y: 30, w: 680, h: 390 };
const LIGHTHOUSE = { x: 640, top: 176, base: 306, w: 34 };

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const stepLabel = cachedLabel('Langkah ');
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * FIELD.width,
      y: ((clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font || 'ui'}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font === 'serif' ? FONT : UI_FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function wrap(value, maxWidth, size, font) {
    const key = `${size}|${font || 'ui'}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font === 'serif' ? FONT : UI_FONT}`);
    context.font = fonts.get(key);
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (context.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }

  function rr(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  // ---- the view through the window: dusk sky, sea, cliffs, lighthouse ----

  function drawSkySea(time, state) {
    // Everything the window shows stays inside the window.
    context.save();
    context.beginPath();
    context.rect(WIN.x, WIN.y, WIN.w, WIN.h);
    context.clip();
    const g = context.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = g;
    context.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
    // Stars in the upper sky.
    context.fillStyle = 'rgba(255, 244, 214, 0.9)';
    const stars = [[120, 70], [200, 52], [330, 86], [430, 58], [520, 92], [280, 120], [600, 66], [160, 140], [470, 130]];
    for (const [sx, sy] of stars) {
      context.beginPath();
      context.arc(sx, sy, 1.6, 0, Math.PI * 2);
      context.fill();
    }
    // Low sun, half sunk.
    context.fillStyle = '#f2a35e';
    context.beginPath();
    context.arc(180, 268, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(242, 163, 94, 0.35)';
    context.beginPath();
    context.arc(180, 268, 44, 0, Math.PI * 2);
    context.fill();
    // Sea.
    const sea = context.createLinearGradient(0, 296, 0, WIN.y + WIN.h);
    sea.addColorStop(0, '#2a4a73');
    sea.addColorStop(1, PALETTE.sea);
    context.fillStyle = sea;
    context.fillRect(WIN.x, 296, WIN.w, WIN.y + WIN.h - 296);
    // Sun path on the water.
    context.fillStyle = 'rgba(224, 138, 78, 0.5)';
    for (let i = 0; i < 5; i += 1) {
      const wy = 306 + i * 20;
      const ww = 60 + i * 26;
      context.fillRect(180 - ww / 2, wy, ww, 3);
    }
    // Waves.
    context.strokeStyle = 'rgba(190, 220, 245, 0.35)';
    context.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const wy = 318 + i * 24;
      context.beginPath();
      for (let wx = WIN.x + 10; wx < WIN.x + WIN.w - 10; wx += 14) {
        const yy = wy + Math.sin(wx * 0.03 + time * 1.4 + i * 2) * 3;
        if (wx === WIN.x + 10) context.moveTo(wx, yy);
        else context.lineTo(wx, yy);
      }
      context.stroke();
    }
    // Cliffs at the right of the window, the lighthouse on top.
    context.fillStyle = PALETTE.cliff;
    context.beginPath();
    context.moveTo(560, WIN.y + WIN.h);
    context.lineTo(560, 330);
    context.lineTo(600, 300);
    context.lineTo(640, 282);
    context.lineTo(700, 296);
    context.lineTo(740, 320);
    context.lineTo(740, WIN.y + WIN.h);
    context.closePath();
    context.fill();
    // The stranded boat, once spotted: tilted on the rocks.
    if (state.flags.boatSpotted) {
      const bx = 300;
      const by = 330;
      const tilt = state.won ? -0.02 : -0.28;
      context.save();
      context.translate(bx, by);
      context.rotate(tilt);
      context.fillStyle = '#7a4a22';
      context.beginPath();
      context.moveTo(-34, 0);
      context.lineTo(34, 0);
      context.lineTo(22, 12);
      context.lineTo(-22, 12);
      context.closePath();
      context.fill();
      context.strokeStyle = '#4a2c12';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(0, -34);
      context.stroke();
      context.fillStyle = state.won ? '#f2e8d5' : '#c9b18a';
      context.beginPath();
      context.moveTo(0, -34);
      context.lineTo(24, -6);
      context.lineTo(0, -6);
      context.closePath();
      context.fill();
      if (state.won) {
        context.fillStyle = '#ffd98a';
        context.beginPath();
        context.arc(0, -40, 4, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
    // Lighthouse: white tower with red bands, lamp room on top.
    const lx = LIGHTHOUSE.x;
    context.fillStyle = '#e8e0cc';
    context.fillRect(lx, LIGHTHOUSE.top, LIGHTHOUSE.w, LIGHTHOUSE.base - LIGHTHOUSE.top);
    context.fillStyle = '#a83a30';
    context.fillRect(lx, LIGHTHOUSE.top + 44, LIGHTHOUSE.w, 18);
    context.fillRect(lx, LIGHTHOUSE.top + 92, LIGHTHOUSE.w, 18);
    context.fillStyle = '#2a2a2a';
    context.fillRect(lx - 4, LIGHTHOUSE.top - 22, LIGHTHOUSE.w + 8, 22);
    context.fillStyle = state.flags.lampLit || state.won ? '#ffe9a8' : '#8a7a5a';
    context.fillRect(lx - 1, LIGHTHOUSE.top - 18, LIGHTHOUSE.w + 2, 14);
    // The beam sweeps slowly across the sea; it burns bright once the lamp is lit.
    const angle = Math.PI + Math.sin(time * 0.35) * 0.3;
    const bright = state.flags.lampLit || state.won;
    context.save();
    context.globalAlpha = bright ? 0.85 : 0.4;
    context.fillStyle = PALETTE.beam;
    context.beginPath();
    context.moveTo(lx + LIGHTHOUSE.w / 2, LIGHTHOUSE.top - 10);
    const bx2 = lx + LIGHTHOUSE.w / 2 + Math.cos(angle) * 330;
    const by2 = LIGHTHOUSE.top - 10 + Math.sin(angle) * 330;
    const spread = 0.16;
    const px = Math.cos(angle + Math.PI / 2);
    const py = Math.sin(angle + Math.PI / 2);
    context.lineTo(bx2 + px * 330 * spread, by2 + py * 330 * spread);
    context.lineTo(bx2 - px * 330 * spread, by2 - py * 330 * spread);
    context.closePath();
    context.fill();
    // A brighter core inside the beam, so it reads as light, not fog.
    context.globalAlpha = bright ? 0.7 : 0.3;
    context.fillStyle = '#ffe9a8';
    context.beginPath();
    context.moveTo(lx + LIGHTHOUSE.w / 2, LIGHTHOUSE.top - 10);
    context.lineTo(bx2 + px * 330 * spread * 0.45, by2 + py * 330 * spread * 0.45);
    context.lineTo(bx2 - px * 330 * spread * 0.45, by2 - py * 330 * spread * 0.45);
    context.closePath();
    context.fill();
    context.restore();
    context.restore();
  }

  function drawWindowFrame() {
    context.strokeStyle = '#2e1f14';
    context.lineWidth = 10;
    context.strokeRect(WIN.x, WIN.y, WIN.w, WIN.h);
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(WIN.x + WIN.w / 2, WIN.y);
    context.lineTo(WIN.x + WIN.w / 2, WIN.y + WIN.h);
    context.moveTo(WIN.x, WIN.y + WIN.h / 2);
    context.lineTo(WIN.x + WIN.w, WIN.y + WIN.h / 2);
    context.stroke();
    // Sill.
    context.fillStyle = '#6b4423';
    context.fillRect(WIN.x - 12, WIN.y + WIN.h, WIN.w + 24, 14);
  }

  // ---- the room ----

  function drawRoom(state, time) {
    // Walls and floor.
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 0, FIELD.width, SCENE_H);
    context.fillStyle = PALETTE.wallDark;
    context.fillRect(0, 0, FIELD.width, 18);
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, 420, FIELD.width, SCENE_H - 420);
    context.strokeStyle = PALETTE.floorDark;
    context.lineWidth = 2;
    for (let y = 448; y < SCENE_H; y += 28) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(FIELD.width, y);
      context.stroke();
    }
    // Framed picture of a lighthouse, on the wall above the desk.
    context.fillStyle = '#2e1f14';
    context.fillRect(856, 148, 108, 84);
    context.fillStyle = '#1d3a5f';
    context.fillRect(864, 156, 92, 68);
    context.fillStyle = '#e8e0cc';
    context.fillRect(902, 168, 12, 40);
    context.fillStyle = '#a83a30';
    context.fillRect(902, 182, 12, 7);
    context.fillStyle = '#ffd98a';
    context.beginPath();
    context.moveTo(908, 168);
    context.lineTo(950, 158);
    context.lineTo(950, 178);
    context.closePath();
    context.fill();
    // Shelf with books and a jar.
    context.fillStyle = PALETTE.wood;
    context.fillRect(820, 96, 380, 10);
    const bookColors = ['#7a2e3a', '#2e5a7a', '#5a7a2e', '#c9a227'];
    bookColors.forEach((c, i) => {
      context.fillStyle = c;
      context.fillRect(848 + i * 22, 62, 18, 34);
    });
    context.fillStyle = '#c9b18a';
    context.beginPath();
    context.arc(1150, 78, 14, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#8a6a3a';
    context.fillRect(1142, 58, 16, 8);
  }

  function drawRug(state) {
    context.fillStyle = PALETTE.rug;
    context.fillRect(378, 520, 264, 66);
    context.strokeStyle = PALETTE.rugGold;
    context.lineWidth = 3;
    context.strokeRect(386, 528, 248, 50);
    context.strokeStyle = 'rgba(201, 162, 39, 0.6)';
    context.lineWidth = 1.5;
    for (let x = 410; x < 620; x += 32) {
      context.beginPath();
      context.moveTo(x, 540);
      context.lineTo(x + 8, 553);
      context.lineTo(x, 566);
      context.lineTo(x - 8, 553);
      context.closePath();
      context.stroke();
    }
    // The brass key, once the cat has moved off the rug.
    if (state.flags.keyRevealed && !state.flags.hasKey) {
      context.save();
      context.translate(512, 553);
      context.strokeStyle = '#e8c85a';
      context.lineWidth = 3.5;
      context.beginPath();
      context.arc(-12, 0, 8, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(-4, 0);
      context.lineTo(20, 0);
      context.moveTo(12, 0);
      context.lineTo(12, 7);
      context.moveTo(19, 0);
      context.lineTo(19, 7);
      context.stroke();
      context.restore();
    }
  }

  function drawCat(state, time) {
    const onRug = !state.flags.catFed;
    const bx = onRug ? CAT_SPOTS.rug.x + 12 : CAT_SPOTS.sill.x + 20;
    const by = onRug ? CAT_SPOTS.rug.y + 20 : CAT_SPOTS.sill.y + 18;
    const tail = Math.sin(time * 2.2) * 6;
    context.fillStyle = PALETTE.cat;
    // Tail.
    context.strokeStyle = PALETTE.cat;
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(bx + 34, by + 34);
    context.quadraticCurveTo(bx + 56, by + 26 + tail, bx + 52, by + 6 + tail);
    context.stroke();
    // Body, sitting.
    context.beginPath();
    context.ellipse(bx + 18, by + 30, 26, 20, 0, 0, Math.PI * 2);
    context.fill();
    // Head.
    context.beginPath();
    context.arc(bx + 8, by + 8, 15, 0, Math.PI * 2);
    context.fill();
    // Ears.
    context.fillStyle = PALETTE.catDark;
    context.beginPath();
    context.moveTo(bx - 4, by - 2);
    context.lineTo(bx - 2, by - 14);
    context.lineTo(bx + 6, by - 4);
    context.closePath();
    context.moveTo(bx + 12, by - 4);
    context.lineTo(bx + 18, by - 14);
    context.lineTo(bx + 22, by - 2);
    context.closePath();
    context.fill();
    // Eye.
    context.fillStyle = '#1c1410';
    context.beginPath();
    context.arc(bx + 12, by + 6, 2.2, 0, Math.PI * 2);
    context.fill();
    // Stripes.
    context.strokeStyle = PALETTE.catDark;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(bx + 2, by + 18);
    context.lineTo(bx + 12, by + 18);
    context.moveTo(bx + 4, by + 26);
    context.lineTo(bx + 14, by + 26);
    context.stroke();
  }

  function drawKeeper() {
    const x = 150;
    const y = 240;
    // Nara, keeper of the lighthouse: a readable silhouette in a wide hat
    // and apron, facing the window and the sea.
    context.fillStyle = PALETTE.keeper;
    // Hat.
    context.beginPath();
    context.ellipse(x + 62, y + 22, 46, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + 62, y + 12, 20, Math.PI, 0);
    context.fill();
    context.fillRect(x + 42, y + 8, 40, 10);
    // Head.
    context.fillStyle = '#c9a184';
    context.beginPath();
    context.arc(x + 62, y + 34, 17, 0, Math.PI * 2);
    context.fill();
    // Body: coat and apron.
    context.fillStyle = PALETTE.keeper;
    context.beginPath();
    context.moveTo(x + 34, y + 58);
    context.quadraticCurveTo(x + 62, y + 48, x + 90, y + 58);
    context.lineTo(x + 104, y + 200);
    context.lineTo(x + 96, y + 330);
    context.lineTo(x + 28, y + 330);
    context.lineTo(x + 20, y + 200);
    context.closePath();
    context.fill();
    // Apron.
    context.fillStyle = PALETTE.keeperApron;
    context.beginPath();
    context.moveTo(x + 46, y + 66);
    context.lineTo(x + 78, y + 66);
    context.lineTo(x + 88, y + 200);
    context.lineTo(x + 84, y + 320);
    context.lineTo(x + 40, y + 320);
    context.lineTo(x + 36, y + 200);
    context.closePath();
    context.fill();
    // Arm pointing toward the window.
    context.strokeStyle = PALETTE.keeper;
    context.lineWidth = 13;
    context.beginPath();
    context.moveTo(x + 88, y + 90);
    context.lineTo(x + 118, y + 130);
    context.stroke();
    context.fillStyle = '#c9a184';
    context.beginPath();
    context.arc(x + 122, y + 134, 8, 0, Math.PI * 2);
    context.fill();
    // Boots.
    context.fillStyle = '#1a120e';
    context.fillRect(x + 34, y + 330, 26, 14);
    context.fillRect(x + 66, y + 330, 26, 14);
  }

  function drawTelescope(state) {
    // Tripod.
    context.strokeStyle = '#3a2a1a';
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(742, 392);
    context.lineTo(706, 600);
    context.moveTo(742, 392);
    context.lineTo(778, 600);
    context.moveTo(742, 392);
    context.lineTo(742, 600);
    context.stroke();
    // Brass tube, angled up toward the window.
    context.save();
    context.translate(742, 392);
    context.rotate(-0.5);
    context.fillStyle = '#b5892e';
    context.fillRect(-78, -13, 140, 26);
    context.fillStyle = '#8a6a1a';
    context.fillRect(-78, -13, 14, 26);
    context.fillRect(48, -13, 14, 26);
    // Lens: cloudy before cleaning, clear and glinting after.
    context.fillStyle = state.flags.lensClean ? '#bfe0f2' : '#9ab0b8';
    context.beginPath();
    context.arc(-80, 0, 11, 0, Math.PI * 2);
    context.fill();
    if (state.flags.lensClean) {
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.arc(-83, -4, 3, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = 'rgba(230, 240, 245, 0.5)';
      context.beginPath();
      context.arc(-78, 2, 5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawDesk(state) {
    // Desk body and top.
    context.fillStyle = PALETTE.desk;
    context.fillRect(800, 440, 400, 160);
    context.fillStyle = PALETTE.deskDark;
    context.fillRect(800, 440, 400, 10);
    context.strokeStyle = '#3a2410';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(800, 520);
    context.lineTo(1200, 520);
    context.stroke();
    // Drawer front: slides out and shows its contents when opened.
    const open = state.flags.drawerOpen;
    context.fillStyle = open ? '#7a4a22' : '#5a3a1a';
    context.fillRect(828, open ? 486 : 468, 176, 92);
    context.strokeStyle = '#3a2410';
    context.lineWidth = 2;
    context.strokeRect(828, open ? 486 : 468, 176, 92);
    if (open) {
      context.fillStyle = '#2a1808';
      context.fillRect(836, 474, 160, 14);
      if (!state.flags.lensClean) {
        context.fillStyle = '#dfe8ee';
        context.fillRect(852, 492, 52, 30);
        context.fillStyle = '#f2e8d5';
        context.fillRect(920, 490, 40, 34);
      }
    } else {
      // Brass knob and keyhole.
      context.fillStyle = '#e8c85a';
      context.beginPath();
      context.arc(916, 514, 8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#2a1808';
      context.beginPath();
      context.arc(916, 540, 4, 0, Math.PI * 2);
      context.fill();
    }
    // Radio: box, dial, speaker, antenna.
    context.fillStyle = '#4a2c1a';
    context.fillRect(828, 384, 102, 56);
    context.strokeStyle = '#2a1808';
    context.strokeRect(828, 384, 102, 56);
    context.fillStyle = '#e8d8a8';
    context.beginPath();
    context.arc(852, 404, 11, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#a83a30';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(852, 404);
    context.lineTo(859, 396);
    context.stroke();
    context.fillStyle = '#2a1808';
    for (let i = 0; i < 3; i += 1) context.fillRect(878, 394 + i * 8, 40, 3);
    context.strokeStyle = '#c9b18a';
    context.beginPath();
    context.moveTo(924, 384);
    context.lineTo(952, 340);
    context.stroke();
    // Oil lamp: brass base, glass, flame when lit.
    const lit = state.flags.lampLit;
    if (lit) {
      const glow = context.createRadialGradient(1104, 372, 6, 1104, 372, 130);
      glow.addColorStop(0, 'rgba(255, 217, 138, 0.5)');
      glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
      context.fillStyle = glow;
      context.fillRect(974, 242, 260, 260);
    }
    context.fillStyle = '#b5892e';
    context.fillRect(1086, 428, 36, 12);
    context.fillStyle = 'rgba(200, 230, 245, 0.35)';
    context.beginPath();
    context.moveTo(1090, 428);
    context.lineTo(1096, 386);
    context.lineTo(1112, 386);
    context.lineTo(1118, 428);
    context.closePath();
    context.fill();
    context.strokeStyle = '#8a6a1a';
    context.lineWidth = 2;
    context.stroke();
    if (lit) {
      context.fillStyle = '#ff9a2e';
      context.beginPath();
      context.ellipse(1104, 372, 7, 12, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#ffd98a';
      context.beginPath();
      context.ellipse(1104, 376, 3.5, 7, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = '#8a6a1a';
    context.fillRect(1098, 352, 12, 8);
  }

  // ---- hotspots, dialogue, inventory ----

  function drawHotspotMarkers(state, time, hover) {
    const pulse = 0.55 + Math.sin(time * 2.4) * 0.25;
    const rects = currentHotspots(state);
    for (const id of HOTSPOT_ORDER) {
      const r = rects[id];
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const isHover = hover === id;
      // A small glowing marker that says "this can be used".
      context.save();
      context.globalAlpha = isHover ? 1 : pulse;
      context.fillStyle = isHover ? PALETTE.accent : '#f2e8d5';
      context.beginPath();
      context.arc(cx, cy, isHover ? 9 : 6, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = isHover ? '#7a5a10' : 'rgba(28, 20, 16, 0.7)';
      context.lineWidth = 2;
      context.stroke();
      context.restore();
      if (isHover) {
        context.save();
        context.strokeStyle = PALETTE.accent;
        context.lineWidth = 2.5;
        context.setLineDash([8, 6]);
        rr(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
        context.stroke();
        context.restore();
      }
      // Name chip under the marker, always visible: hotspot markers
      // must read as usable at a glance.
      const label = r.label;
      context.font = `12px ${UI_FONT}`;
      const w = context.measureText(label).width + 14;
      const lx = Math.max(8, Math.min(FIELD.width - w - 8, cx - w / 2));
      const ly = Math.min(SCENE_H - 22, cy + 16);
      context.fillStyle = 'rgba(28, 20, 16, 0.82)';
      rr(lx, ly, w, 18, 9);
      context.fill();
      context.fillStyle = isHover ? PALETTE.accent : PALETTE.text;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(label, lx + w / 2, ly + 9.5);
    }
  }

  function drawVerb(hover, hoverPoint, selected) {
    if (!hover) return;
    const r = HOTSPOTS[hover];
    let verb = r.verb;
    if (selected === 'bread' && hover === 'cat') verb = 'Beri makan';
    else if (selected === 'key' && hover === 'drawer') verb = 'Buka kunci';
    else if (selected === 'cloth' && hover === 'telescope') verb = 'Bersihkan';
    else if (selected) verb = 'Gunakan';
    const label = `${verb}: ${r.label}`;
    context.font = `bold 15px ${UI_FONT}`;
    const w = context.measureText(label).width + 18;
    const x = Math.max(8, Math.min(FIELD.width - w - 8, hoverPoint.x + 14));
    const y = Math.max(8, hoverPoint.y - 30);
    context.fillStyle = 'rgba(28, 20, 16, 0.9)';
    rr(x, y, w, 24, 12);
    context.fill();
    context.fillStyle = PALETTE.accent;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.fillText(label, x + 9, y + 13);
  }

  function drawDialogue(state) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    context.strokeRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height);
    const speaker = state.speaker ? `${state.speaker}: ` : '';
    const lines = wrap(state.line, DIALOGUE.width - 24, 19, 'ui');
    const shown = lines.slice(0, 2);
    shown.forEach((ln, i) => {
      text(i === 0 ? speaker + ln : ln, DIALOGUE.x + 12, DIALOGUE.y + 20 + i * 21, 19, PALETTE.text, 'left', 'ui');
    });
  }

  function drawInventory(state, ui) {
    const inventory = ui.inventory;
    const selected = ui.selected;
    context.fillStyle = PALETTE.panel;
    context.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    context.strokeRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height);
    text('Tas:', INVENTORY.x + 10, INVENTORY.y + 32, 15, PALETTE.muted, 'left', 'ui');
    const startX = SLOT_X0;
    inventory.items.forEach((id, i) => {
      const sx = startX + i * (SLOT.size + SLOT.gap);
      const sy = INVENTORY.y + 2;
      context.fillStyle = selected === id ? '#3a2c14' : '#241a12';
      rr(sx, sy, SLOT.size, SLOT.size, 6);
      context.fill();
      context.strokeStyle = selected === id ? PALETTE.accent : '#5a4630';
      context.lineWidth = selected === id ? 2.5 : 1.5;
      context.stroke();
      drawItemIcon(context, id, sx, sy, SLOT.size);
    });
    // The name of the held (or hovered) item shows here, never under the
    // slots: the names are wider than a slot and would run into each other.
    const named = selected || ui.hoverItem;
    const hint = named
      ? `${itemName(named)} — ${ITEMS[named].hint}${selected ? ' Klik hotspot untuk menggunakannya.' : ''}`
      : 'Klik benda untuk memegangnya, lalu klik hotspot.';
    text(hint, INVENTORY.x + INVENTORY.width - 10, INVENTORY.y + 32, 13, PALETTE.muted, 'right', 'ui');
  }

  function drawTopBar(state, ui) {
    text(`Mercusuar Terakhir  ·  ${ui.stageName || ''}`, 16, 24, 15, PALETTE.text, 'left', 'ui');
    text(stepLabel(state.steps), FIELD.width - 16, 24, 15, PALETTE.text, 'right', 'ui');
  }

  function drawPanel(title, lines, prompt, scrim = 0.72) {
    const width = 640;
    const wrapped = lines.flatMap((ln) => wrap(ln, width - 48, 19, 'ui'));
    const height = 150 + wrapped.length * 30;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = `rgba(12, 8, 6, ${scrim})`;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    rr(x, y, width, height, 12);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    text(title, FIELD.width / 2, y + 62, 40, PALETTE.accent, 'center', 'serif');
    wrapped.forEach((ln, i) => {
      text(ln, FIELD.width / 2, y + 108 + i * 30, 19, PALETTE.text, 'center', 'ui');
    });
    text(prompt, FIELD.width / 2, y + height - 28, 17, PALETTE.muted, 'center', 'ui');
  }

  /** Paint one frame. `ui` carries hover, the selected item and the inventory. */
  function draw(state, screen, time, ui) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawRoom(state, time);
    drawSkySea(time, state);
    drawWindowFrame();
    drawRug(state);
    drawCat(state, time);
    drawKeeper();
    drawTelescope(state);
    drawDesk(state);
    drawHotspotMarkers(state, time, ui ? ui.hover : null);
    drawTopBar(state, ui);
    if (screen === SCREEN_TITLE) {
      drawPanel('Mercusuar Terakhir', [
        'Senja di pantai. Badai datang, perahu belum kembali.',
        'Bantu Nara menyalakan mercusuar — klik benda di ruangan,',
        'bicara dengan Kopi si kucing, dan ikuti petunjuknya.',
      ], 'Klik atau tekan Spasi untuk mulai');
      return;
    }
    drawDialogue(state);
    drawInventory(state, ui);
    drawVerb(ui.hover, ui.hoverPoint, ui.selected);
    if (state.won) {
      const mins = Math.floor(state.elapsed / 60);
      const secs = Math.floor(state.elapsed % 60);
      drawPanel('Mercusuar Menyala!', [
        'Perahu Sari melihat sinyalmu dan selamat sampai di dermaga.',
        `Kamu menyelesaikan cerita dalam ${state.steps} langkah, ${mins}:${String(secs).padStart(2, '0')}.`,
        'Nara tersenyum. Kopi mendengkur. Mercusuar tidak pernah padam lagi.',
      ], 'Tekan R untuk main lagi', 0.28);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}
