// Kebun Musim — sound: tiny WebAudio synth blips, no audio files, no network.
// Every effect is one oscillator with an envelope; silence is the fallback.

let ctx = null;
let muted = false;

/** True when sound is off. */
export function isMuted() {
  return muted;
}

/** Flip the mute switch. Returns the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (ctx === null) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** One short note: frequency slides from `from` to `to` over `seconds`. */
function blip(from, to, seconds, type, gain) {
  const ac = audio();
  if (ac === null) return;
  try {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ac.currentTime + seconds);
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds + 0.02);
  } catch {
    // A browser without audio keeps the game silent and playable.
  }
}

/** A seed dropping into the soil. */
export function soundPlant() {
  blip(320, 180, 0.12, 'triangle', 0.12);
}

/** Water splashing from the can: three falling notes. */
export function soundWater() {
  blip(900, 300, 0.22, 'sine', 0.10);
  setTimeout(() => blip(700, 260, 0.18, 'sine', 0.08), 70);
}

/** A ripe crop picked: a happy two-note chirp. */
export function soundHarvest() {
  blip(520, 780, 0.12, 'triangle', 0.12);
  setTimeout(() => blip(780, 1040, 0.14, 'triangle', 0.12), 90);
}

/** Coins landing in the pocket. */
export function soundCoin() {
  blip(1320, 1320, 0.07, 'square', 0.05);
  setTimeout(() => blip(1760, 1760, 0.09, 'square', 0.05), 80);
}

/** The day turning over: a soft low chime. */
export function soundDay() {
  blip(392, 392, 0.25, 'sine', 0.09);
  setTimeout(() => blip(523, 523, 0.3, 'sine', 0.09), 160);
}

/** A caterpillar squashed: a dull thud. */
export function soundSquash() {
  blip(160, 60, 0.15, 'sawtooth', 0.10);
}
