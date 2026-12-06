// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps for its clock, and the renderer paints what is there.
// The game moves between two screens: title and play (the ending is a panel
// over play). Clicks answer at once: a hotspot click acts and repaints on the
// same frame.
//
// ?seed=N fixes the scene. ?shot=start|play|telescope|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
//
// For play-testing, window.__game exposes the world and a click helper:
// __game.clickHotspot(id), __game.clickAt(x, y), __game.selectItem(id),
// __game.reset(), and __game.state().

import { STEP, currentHotspots } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_RESTART, createInput, hotspotAt } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  const ui = {
    hover: null,
    hoverPoint: { x: 0, y: 0 },
    hoverItem: null,
    selected: null,
    inventory: world.inventory,
    stageName: world.stageName(),
  };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.time, ui);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let startedAt = 0;
  const ui = {
    hover: null,
    hoverPoint: { x: 0, y: 0 },
    hoverItem: null,
    selected: null,
    inventory: world.inventory,
    stageName: 'Awal',
  };

  // Screen readers (and anyone watching the page's text) hear the screen
  // changes and each spoken line.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    ui.selected = null;
    ui.hover = null;
    startedAt = performance.now();
    screen = SCREEN_PLAY;
    announce(world.state.line);
  }

  function activateHotspot(id) {
    const result = world.act(id, ui.selected);
    if (ui.selected) ui.selected = null;
    audio.play(result.sound);
    announce(world.state.line);
  }

  const input = createInput(canvas, renderer.toLogical, {
    onHover(id, x, y) {
      ui.hover = id;
      ui.hoverPoint = { x, y };
      ui.hoverItem = world.inventory.slotAt(x, y);
    },
    onActivate(id) {
      if (screen === SCREEN_TITLE) {
        startGame();
        return;
      }
      activateHotspot(id);
    },
    onSlotAt(x, y) {
      return world.inventory.slotAt(x, y);
    },
    onSlot(itemId) {
      if (screen !== SCREEN_PLAY) return;
      world.inventory.select(itemId);
      ui.selected = world.inventory.selected;
      audio.play('click');
      announce(world.inventory.selected ? `Memegang ${itemId}.` : 'Tangan kosong.');
    },
    onEmpty() {
      ui.selected = null;
      world.inventory.select(null);
    },
    onDigit(index) {
      if (screen !== SCREEN_PLAY) return;
      const id = world.inventory.items[index];
      if (!id) return;
      world.inventory.select(id);
      ui.selected = world.inventory.selected;
      audio.play('click');
    },
  }, () => currentHotspots(world.state));

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (actions & ACTION_RESTART && screen === SCREEN_PLAY) {
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (world.state.won) startGame();
      else {
        const focused = input.focusedHotspot();
        if (focused) activateHotspot(focused);
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      world.state.elapsed = (now - startedAt) / 1000;
      accumulator += dt;
      while (accumulator >= STEP) accumulator -= STEP;
    }
    ui.stageName = world.stageName();
    renderer.draw(world.state, screen, now / 1000, ui);
  }

  // Test hooks: a scripted playthrough drives these instead of the mouse.
  window.__game = {
    world,
    state() {
      return {
        stage: world.stage(),
        stageName: world.stageName(),
        steps: world.state.steps,
        line: world.state.line,
        speaker: world.state.speaker,
        won: world.state.won,
        flags: { ...world.state.flags },
        inventory: [...world.inventory.items],
        selected: world.inventory.selected,
      };
    },
    clickHotspot(id) {
      const result = world.act(id, world.inventory.selected);
      if (world.inventory.selected) world.inventory.select(null);
      ui.selected = null;
      audio.play(result.sound);
      announce(world.state.line);
      return result;
    },
    clickAt(x, y) {
      const slot = world.inventory.slotAt(x, y);
      if (slot) {
        world.inventory.select(slot);
        ui.selected = world.inventory.selected;
        return { sound: 'click', changed: false, slot };
      }
      const id = hotspotAt(x, y, currentHotspots(world.state));
      if (!id) return { sound: 'click', changed: false, slot: null };
      return this.clickHotspot(id);
    },
    selectItem(id) {
      world.inventory.select(id);
      ui.selected = world.inventory.selected;
      return ui.selected;
    },
    reset() {
      startGame();
    },
    start() {
      if (screen === SCREEN_TITLE) startGame();
    },
    screen() {
      return screen;
    },
  };

  announce('Mercusuar Terakhir. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
