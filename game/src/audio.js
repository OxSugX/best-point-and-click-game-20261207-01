// Sound, synthesised with WebAudio: no audio files, no network. Every sound
// is a short oscillator blip. The context is created on the first user gesture
// (browsers block audio before one), and every call is guarded so a missing
// AudioContext never breaks the game.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, at, dur, type, gain) {
    const ctx = ensure();
    if (!ctx || muted) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + at;
      amp.gain.setValueAtTime(0.0001, t0);
      amp.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Sound is garnish: never let it stop the game.
    }
  }

  /** Play one named effect: click, pickup, success, or the win arpeggio. */
  function play(name) {
    if (muted) return;
    if (name === 'click') tone(660, 0, 0.06, 'triangle', 0.08);
    else if (name === 'pickup') {
      tone(880, 0, 0.08, 'sine', 0.12);
      tone(1318, 0.07, 0.1, 'sine', 0.12);
    } else if (name === 'success') {
      tone(523, 0, 0.1, 'sine', 0.12);
      tone(659, 0.08, 0.1, 'sine', 0.12);
      tone(784, 0.16, 0.16, 'sine', 0.12);
    } else if (name === 'win') {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.18, 'sine', 0.12));
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { play, toggleMute, get muted() { return muted; } };
}
