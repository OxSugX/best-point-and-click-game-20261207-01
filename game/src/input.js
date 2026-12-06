// Keyboard and pointer input. The pointer is reported in logical scene
// coordinates (the caller supplies the canvas-to-logical conversion), so the
// game never depends on the window size. One-shot presses are queued as bit
// flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice.

import { HOTSPOT_ORDER, HOTSPOTS } from './config.js';
import { createInventory } from './inventory.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_MUTE = 4;

const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const RESTART_KEYS = new Set(['KeyR']);
const MUTE_KEYS = new Set(['KeyM']);

/** The hotspot (if any) under a logical point; null otherwise. `rects` is the
 *  current hotspot map (the cat's moves with it); HOTSPOTS when omitted. */
export function hotspotAt(x, y, rects) {
  const map = rects || HOTSPOTS;
  // Later hotspots in the order sit on top: check them first.
  for (let i = HOTSPOT_ORDER.length - 1; i >= 0; i -= 1) {
    const id = HOTSPOT_ORDER[i];
    const r = map[id];
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return id;
  }
  return null;
}

/**
 * Wire the canvas and the keyboard. `toLogical(clientX, clientY)` converts a
 * pointer event to scene coordinates. `handlers` gets onHover(id, x, y),
 * onActivate(id) for a hotspot click, onSlot(itemId) for an inventory click,
 * and onEmpty() for a click on plain scenery.
 */
export function createInput(canvas, toLogical, handlers, getRects) {
  const rects = getRects || (() => HOTSPOTS);
  let actions = 0;
  let focused = -1;
  let hover = null;
  let hoverX = 0;
  let hoverY = 0;

  function updateHover(event) {
    const p = toLogical(event.clientX, event.clientY);
    hoverX = p.x;
    hoverY = p.y;
    const id = hotspotAt(p.x, p.y, rects());
    if (id !== hover) {
      hover = id;
      handlers.onHover(id, p.x, p.y);
    }
    canvas.style.cursor = id ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    const slot = handlers.onSlotAt ? handlers.onSlotAt(p.x, p.y) : null;
    if (slot) {
      handlers.onSlot(slot);
      return;
    }
    const id = hotspotAt(p.x, p.y, rects());
    if (id) handlers.onActivate(id);
    else handlers.onEmpty();
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
    handlers.onHover(null, hoverX, hoverY);
  });

  window.addEventListener('keydown', (event) => {
    if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (RESTART_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
      event.preventDefault();
    } else if (MUTE_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
      event.preventDefault();
    } else if (event.code === 'Tab') {
      focused = (focused + 1) % HOTSPOT_ORDER.length;
      const id = HOTSPOT_ORDER[focused];
      const r = rects()[id];
      handlers.onHover(id, r.x + r.w / 2, r.y + r.h / 2);
      event.preventDefault();
    } else if (event.code === 'Escape') {
      handlers.onEmpty();
    } else if (/^Digit[1-9]$/.test(event.code)) {
      handlers.onDigit(Number(event.code.slice(5)) - 1);
    }
  });
  // A key released while the tab is hidden never sends keyup: the loop only
  // reads one-shot flags, so nothing sticks.
  window.addEventListener('blur', () => {
    hover = null;
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The hotspot Tab last focused (-1 = none), for keyboard activation. */
    focusedHotspot() {
      return focused === -1 ? null : HOTSPOT_ORDER[focused];
    },
    hoveredHotspot() {
      return hover;
    },
    hoverPoint() {
      return { x: hoverX, y: hoverY };
    },
  };
}

// Re-exported so main.js needs only this module for inventory clicks.
export { createInventory };
