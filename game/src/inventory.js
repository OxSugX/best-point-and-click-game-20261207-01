// The inventory strip: what the player carries, which item is selected, and
// the little drawn icons for each item. No images anywhere: every icon is a
// few canvas shapes.

import { INVENTORY, ITEMS, SLOT, START_INVENTORY } from './config.js';

/** The strip's first slot x: the same in slotAt() and in the drawing. */
export const SLOT_X0 = INVENTORY.x + 52;

export function createInventory() {
  const items = [...START_INVENTORY];
  let selected = null;

  function has(id) {
    return items.includes(id);
  }

  function add(id) {
    if (!has(id)) items.push(id);
  }

  function remove(id) {
    const at = items.indexOf(id);
    if (at !== -1) items.splice(at, 1);
    if (selected === id) selected = null;
  }

  function select(id) {
    selected = selected === id ? null : id;
  }

  function reset() {
    items.length = 0;
    items.push(...START_INVENTORY);
    selected = null;
  }

  /** The slot (if any) under a logical point inside the strip; null otherwise. */
  function slotAt(x, y) {
    if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.height) return null;
    const startX = SLOT_X0;
    const index = Math.floor((x - startX) / (SLOT.size + SLOT.gap));
    if (index < 0 || index >= items.length) return null;
    const sx = startX + index * (SLOT.size + SLOT.gap);
    if (x < sx || x > sx + SLOT.size) return null;
    return items[index];
  }

  return { items, has, add, remove, select, reset, slotAt, get selected() { return selected; } };
}

/** Draw one item's icon inside a slot box of (x, y, size). */
export function drawItemIcon(context, id, x, y, size) {
  const c = size / 2;
  const cx = x + c;
  const cy = y + c;
  context.save();
  if (id === 'coin') {
    context.fillStyle = '#c9a227';
    context.beginPath();
    context.arc(cx, cy, c * 0.72, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#8a6a1a';
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = '#8a6a1a';
    context.font = `bold ${Math.round(size * 0.42)}px ${'Georgia, serif'}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('M', cx, cy + 1);
  } else if (id === 'bread') {
    context.fillStyle = '#b5762e';
    context.beginPath();
    context.ellipse(cx, cy, c * 0.8, c * 0.45, -0.25, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#d9a05a';
    context.beginPath();
    context.ellipse(cx - 2, cy - 3, c * 0.62, c * 0.3, -0.25, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#7a4a16';
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(cx - c * 0.4, cy - c * 0.1);
    context.lineTo(cx + c * 0.3, cy - c * 0.3);
    context.stroke();
  } else if (id === 'key') {
    context.strokeStyle = '#e8c85a';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(cx - c * 0.35, cy, c * 0.32, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(cx - c * 0.05, cy);
    context.lineTo(cx + c * 0.75, cy);
    context.moveTo(cx + c * 0.45, cy);
    context.lineTo(cx + c * 0.45, cy + c * 0.3);
    context.moveTo(cx + c * 0.7, cy);
    context.lineTo(cx + c * 0.7, cy + c * 0.3);
    context.stroke();
  } else if (id === 'cloth') {
    context.fillStyle = '#dfe8ee';
    context.beginPath();
    context.moveTo(x + size * 0.2, y + size * 0.25);
    context.quadraticCurveTo(cx, y + size * 0.1, x + size * 0.8, y + size * 0.3);
    context.quadraticCurveTo(x + size * 0.95, y + size * 0.6, x + size * 0.75, y + size * 0.8);
    context.quadraticCurveTo(cx, y + size * 0.95, x + size * 0.25, y + size * 0.75);
    context.quadraticCurveTo(x + size * 0.05, y + size * 0.5, x + size * 0.2, y + size * 0.25);
    context.fill();
    context.strokeStyle = '#7a9ab0';
    context.lineWidth = 1.5;
    context.stroke();
  } else if (id === 'note') {
    context.fillStyle = '#f2e8d5';
    context.fillRect(x + size * 0.24, y + size * 0.16, size * 0.52, size * 0.68);
    context.strokeStyle = '#8a6a3a';
    context.lineWidth = 1.5;
    context.strokeRect(x + size * 0.24, y + size * 0.16, size * 0.52, size * 0.68);
    context.strokeStyle = '#4a3428';
    context.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      const ly = y + size * (0.32 + i * 0.16);
      context.beginPath();
      context.moveTo(x + size * 0.32, ly);
      context.lineTo(x + size * 0.68, ly);
      context.stroke();
    }
  }
  context.restore();
}

/** The item's display name, for the strip label and tooltips. */
export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}
