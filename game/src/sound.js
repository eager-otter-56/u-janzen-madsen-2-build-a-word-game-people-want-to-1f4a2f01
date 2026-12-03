// Tiny WebAudio sound effects, synthesised in code — no sound files, no
// network. A soft blip for a tile, a rising chirp for a word, a low boom
// for a mega eruption and a dull thud for a rejected word. Sound starts
// only after the player's first key or click (browser autoplay rules).

export function createSound() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, seconds, type, volume, slideTo) {
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }

  return {
    unlock() { ensure(); },
    pick() { tone(660, 0.07, 'triangle', 0.12); },
    word() { tone(523, 0.16, 'triangle', 0.16, 880); },
    mega() { tone(130, 0.5, 'sawtooth', 0.2, 520); tone(392, 0.3, 'triangle', 0.14, 784); },
    bad() { tone(180, 0.2, 'square', 0.1, 110); },
    melt() { tone(880, 0.18, 'sine', 0.1, 220); },
    surge() { tone(220, 0.35, 'sawtooth', 0.12, 330); },
  };
}
