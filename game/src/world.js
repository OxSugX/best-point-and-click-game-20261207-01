// The game's rules and state, with no drawing and no browser in it: the
// puzzle chain, the flags, the inventory, the dialogue line that is showing,
// and the step counter. act() takes one click (a hotspot, optionally with a
// selected inventory item) and returns what happened, so the caller can play
// a sound and the renderer can repaint. Nothing here allocates after
// createWorld returns.

import { INTRO, STAGES } from './config.js';
import { LINES, kopiLine, naraLine } from './dialogue.js';
import { createInventory } from './inventory.js';

export const SOUND_CLICK = 'click';
export const SOUND_PICKUP = 'pickup';
export const SOUND_SUCCESS = 'success';
export const SOUND_WIN = 'win';

export function createWorld() {
  const inventory = createInventory();
  const state = {
    flags: {},
    steps: 0,
    elapsed: 0,
    line: INTRO,
    speaker: 'Nara',
    won: false,
  };

  function reset() {
    state.flags = {};
    state.steps = 0;
    state.elapsed = 0;
    state.line = INTRO;
    state.speaker = 'Nara';
    state.won = false;
    inventory.reset();
  }

  /** The story stage: how many puzzle beats are done (0..7). */
  function stage() {
    const f = state.flags;
    if (f.signalled) return 7;
    if (f.lampLit) return 6;
    if (f.boatSpotted) return 5;
    if (f.lensClean) return 4;
    if (f.drawerOpen) return 3;
    if (f.hasKey) return 2;
    if (f.catFed) return 1;
    return 0;
  }

  function stageName() {
    return STAGES[stage()];
  }

  function say(line, speaker) {
    state.line = line;
    state.speaker = speaker || '';
  }

  function step() {
    state.steps += 1;
  }

  /** Feed the cat: bread is eaten, the cat moves, the key is revealed. */
  function feedCat() {
    if (state.flags.catFed) {
      say(LINES.catPet, 'Kopi');
      return { sound: SOUND_CLICK, changed: false };
    }
    if (!inventory.has('bread')) {
      say(LINES.catHungry, 'Kopi');
      return { sound: SOUND_CLICK, changed: false };
    }
    inventory.remove('bread');
    state.flags.catFed = true;
    state.flags.keyRevealed = true;
    step();
    say(LINES.catFed, 'Kopi');
    return { sound: SOUND_SUCCESS, changed: true };
  }

  function takeKey() {
    inventory.add('key');
    state.flags.hasKey = true;
    step();
    say(LINES.keyTaken, '');
    return { sound: SOUND_PICKUP, changed: true };
  }

  function openDrawer() {
    if (!state.flags.hasKey) {
      say(LINES.drawerNoKey, '');
      return { sound: SOUND_CLICK, changed: false };
    }
    state.flags.drawerOpen = true;
    inventory.add('cloth');
    inventory.add('note');
    step();
    say(LINES.drawerUnlocked, 'Nara');
    return { sound: SOUND_SUCCESS, changed: true };
  }

  function cleanLens() {
    if (!inventory.has('cloth')) {
      say(LINES.telescopeDirty, '');
      return { sound: SOUND_CLICK, changed: false };
    }
    state.flags.lensClean = true;
    step();
    say(LINES.telescopeCleaned, '');
    return { sound: SOUND_SUCCESS, changed: true };
  }

  function spotBoat() {
    state.flags.boatSpotted = true;
    step();
    say(LINES.telescopeBoat, '');
    return { sound: SOUND_SUCCESS, changed: true };
  }

  function lightLamp() {
    if (!state.flags.boatSpotted) {
      say(LINES.lampEarly, 'Nara');
      return { sound: SOUND_CLICK, changed: false };
    }
    state.flags.lampLit = true;
    step();
    say(LINES.lampLit, '');
    return { sound: SOUND_SUCCESS, changed: true };
  }

  function signalBoat() {
    if (!state.flags.lampLit) {
      say(LINES.windowBoat, '');
      return { sound: SOUND_CLICK, changed: false };
    }
    state.flags.signalled = true;
    state.won = true;
    step();
    say(LINES.windowSignalled, '');
    return { sound: SOUND_WIN, changed: true };
  }

  /**
   * Use a selected inventory item on a hotspot. Returns the same shape as
   * act(): { sound, changed }. The note is read anywhere; anything that does
   * not fit answers with a plain refusal.
   */
  function useItemOn(item, hotspot) {
    if (item === 'note') {
      say(LINES.noteRead, 'Nara');
      return { sound: SOUND_CLICK, changed: false };
    }
    if (item === 'bread' && hotspot === 'cat') return feedCat();
    if (item === 'key' && hotspot === 'drawer') {
      if (state.flags.drawerOpen) {
        say(LINES.drawerOpen, '');
        return { sound: SOUND_CLICK, changed: false };
      }
      return openDrawer();
    }
    if (item === 'cloth' && hotspot === 'telescope') {
      if (state.flags.lensClean) {
        say(LINES.telescopeAgain, '');
        return { sound: SOUND_CLICK, changed: false };
      }
      return cleanLens();
    }
    say(LINES.wrongUse, '');
    return { sound: SOUND_CLICK, changed: false };
  }

  /**
   * One click on a hotspot, with the currently selected inventory item (or
   * null). Clicking a hotspot with an item selected tries the item first;
   * otherwise the hotspot's own action runs.
   */
  function act(hotspot, selected) {
    if (selected) return useItemOn(selected, hotspot);
    const f = state.flags;
    switch (hotspot) {
      case 'cat':
        if (!f.catFed) return feedCat();
        say(kopiLine(stage()), 'Kopi');
        return { sound: SOUND_CLICK, changed: false };
      case 'rug':
        if (f.catFed && !f.keyRevealed) {
          f.keyRevealed = true;
          say(LINES.rugKey, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        if (f.keyRevealed && !f.hasKey) return takeKey();
        if (!f.catFed) {
          say(LINES.rugBefore, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        say(LINES.rugAfter, '');
        return { sound: SOUND_CLICK, changed: false };
      case 'drawer':
        if (f.drawerOpen) {
          say(LINES.drawerOpen, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        if (!f.hasKey) {
          say(LINES.drawerLocked, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        return openDrawer();
      case 'telescope':
        if (!f.lensClean) return cleanLens();
        if (!f.boatSpotted) return spotBoat();
        say(LINES.telescopeAgain, '');
        return { sound: SOUND_CLICK, changed: false };
      case 'lamp':
        if (f.lampLit) {
          say(LINES.lampAlready, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        return lightLamp();
      case 'window':
        if (state.won) {
          say(LINES.windowSignalled, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        if (f.boatSpotted && f.lampLit) return signalBoat();
        if (f.boatSpotted) {
          say(LINES.windowBoat, '');
          return { sound: SOUND_CLICK, changed: false };
        }
        say(LINES.windowCalm, '');
        return { sound: SOUND_CLICK, changed: false };
      case 'radio': {
        const s = stage();
        if (s >= 5) say(LINES.radioDone, 'Radio');
        else if (s >= 2) say(LINES.radioHint, 'Radio');
        else say(LINES.radioWeather, 'Radio');
        return { sound: SOUND_CLICK, changed: false };
      }
      case 'keeper':
        if (stage() === 0) say(LINES.keeperHint, 'Nara');
        else say(naraLine(stage()), 'Nara');
        return { sound: SOUND_CLICK, changed: false };
      default:
        return { sound: SOUND_CLICK, changed: false };
    }
  }

  reset();
  return { state, inventory, reset, stage, stageName, act, useItemOn };
}
