// Letter Market — tiny sound effects made with WebAudio oscillators.
// No audio files, no network: every beep is synthesized in the browser.
let audioContext = null;
let muted = false;

function context() {
  if (!audioContext) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone(freq, when, duration, type = 'sine', volume = 0.12) {
  const ctx = context();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + duration + 0.02);
}

export const sfx = {
  get muted() {
    return muted;
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  click() {
    tone(660, 0, 0.06, 'triangle', 0.08);
  },
  sell() {
    tone(523, 0, 0.1, 'sine', 0.12);
    tone(659, 0.09, 0.1, 'sine', 0.12);
    tone(784, 0.18, 0.16, 'sine', 0.12);
  },
  error() {
    tone(160, 0, 0.18, 'sawtooth', 0.08);
  },
  round() {
    tone(392, 0, 0.08, 'triangle', 0.1);
    tone(523, 0.08, 0.12, 'triangle', 0.1);
  },
  win() {
    [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.12, 0.2, 'sine', 0.12));
  },
  lose() {
    [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.15, 0.22, 'sine', 0.1));
  },
};
