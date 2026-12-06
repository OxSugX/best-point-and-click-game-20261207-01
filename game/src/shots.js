// The screenshot scenes behind ?shot=start|play|telescope|end. Each one plays
// the real rules forward from a fresh world, calling the same act() the mouse
// clicks call, so every frame is what a real playthrough looks like at that
// moment and the same seed always gives the same frame.

import { SCREEN_PLAY } from './render.js';

/** The fixed animation time each shot freezes at, so the beam and the sea are identical on every run. */
export const SHOT_TIME = {
  start: 4.0,
  play: 6.5,
  telescope: 8.0,
  end: 10.0,
};

/**
 * Set `world` to the named scene and return the screen to draw and the frozen
 * animation time. Unknown names stage the opening scene.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    // Mid-puzzle: the cat is fed, the key is taken, the drawer is open —
    // cloth and note in the bag, dialogue already changed.
    world.act('cat', null);
    world.act('rug', null);
    world.act('drawer', null);
    return { screen: SCREEN_PLAY, time: SHOT_TIME.play };
  }
  if (name === 'telescope') {
    // The lens is cleaned and the boat is spotted through it: the stranded
    // Perahu Sari shows in the window.
    world.act('cat', null);
    world.act('rug', null);
    world.act('drawer', null);
    world.act('telescope', 'cloth');
    world.act('telescope', null);
    return { screen: SCREEN_PLAY, time: SHOT_TIME.telescope };
  }
  if (name === 'end') {
    // The whole chain, to the beacon ending: lamp lit, signal sent, the
    // boat safe and the ending panel up.
    world.act('cat', null);
    world.act('rug', null);
    world.act('drawer', null);
    world.act('telescope', 'cloth');
    world.act('telescope', null);
    world.act('lamp', null);
    world.act('window', null);
    world.state.elapsed = 187;
    return { screen: SCREEN_PLAY, time: SHOT_TIME.end };
  }
  // start: the opening scene — keeper, cat on the rug, three hotspots
  // labelled, the opening line, two objects in the bag.
  return { screen: SCREEN_PLAY, time: SHOT_TIME.start };
}
