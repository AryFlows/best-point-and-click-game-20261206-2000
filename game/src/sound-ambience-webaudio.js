// Procedural WebAudio: waves, chimes, squeaks, winding clicks and the
// ferry bell — all synthesized, no audio files. Starts on first input.

export function createPierAmbience() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startWaves();
    return true;
  }

  function startWaves() {
    // Filtered noise, slowly breathing: the sea against the pier posts.
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    lfo.start();
  }

  function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.5;
    },
    pickup() {
      tone(660, 0.16, 'sine', 0.14);
      tone(990, 0.22, 'sine', 0.12, 0.07);
    },
    chime() {
      tone(784, 0.3, 'triangle', 0.15);
      tone(1175, 0.4, 'triangle', 0.12, 0.09);
    },
    squeak() {
      tone(1400, 0.24, 'sawtooth', 0.05, 0, 700);
      tone(1100, 0.2, 'sawtooth', 0.04, 0.16, 620);
    },
    strain() {
      tone(180, 0.2, 'square', 0.07, 0, 140);
    },
    wind() {
      for (let i = 0; i < 7; i++) tone(2200, 0.05, 'square', 0.05, i * 0.16);
      tone(520, 0.5, 'triangle', 0.1, 1.1);
    },
    bell() {
      for (let i = 0; i < 3; i++) {
        tone(392, 1.6, 'sine', 0.22, i * 0.85);
        tone(587, 1.1, 'sine', 0.1, i * 0.85);
        tone(784, 0.7, 'sine', 0.06, i * 0.85);
      }
    },
    doubleBell() {
      // Mina's promise kept: two full tolls, ferry then Sari's boat.
      for (let toll = 0; toll < 2; toll++) {
        for (let i = 0; i < 3; i++) {
          tone(392, 1.6, 'sine', 0.22, toll * 2.2 + i * 0.85);
          tone(587, 1.1, 'sine', 0.1, toll * 2.2 + i * 0.85);
          tone(784, 0.7, 'sine', 0.06, toll * 2.2 + i * 0.85);
        }
      }
    },
    handTick() {
      // The clock hands clicking into place, five minutes at a time.
      tone(1500, 0.05, 'square', 0.06);
      tone(1050, 0.06, 'square', 0.05, 0.05);
    },
    strike() {
      // A match struck: a rasp, then the soft bloom of flame.
      tone(2600, 0.12, 'sawtooth', 0.045, 0, 900);
      tone(880, 0.3, 'sine', 0.05, 0.14, 1320);
    },
    gull() {
      tone(1500, 0.3, 'sawtooth', 0.035, 0, 1050);
    },
    tick() {
      // The running tide clock: a soft wooden tick once a second.
      tone(1900, 0.04, 'square', 0.03);
    },
    footsteps() {
      tone(240, 0.05, 'sine', 0.05, 0, 160);
    },
  };
}

export function playBellToll(ambience) {
  if (ambience) ambience.bell();
}

export function playPickupChime(ambience) {
  if (ambience) ambience.pickup();
}
