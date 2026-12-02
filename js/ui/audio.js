// Tiny synthesized ASMR-ish sounds (no audio files → small, offline build) + haptics.
let ctx = null;
let enabled = { sound: true, haptics: true };

export function setAudioSettings(s) {
  enabled = { ...enabled, ...s };
}

function ac() {
  if (!enabled.sound) return null;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, { type = 'sine', vol = 0.15, at = 0, slide = 0 } = {}) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(dur, { vol = 0.12, from = 600, to = 2200, at = 0 } = {}) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + at;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
}

export function vibrate(p) {
  if (enabled.haptics && navigator.vibrate) navigator.vibrate(p);
}

export const sfx = {
  tap: () => tone(520, 0.06, { type: 'triangle', vol: 0.08 }),
  pour: (dur = 0.35) => noise(dur, { vol: 0.1, from: 500, to: 1800 }),
  pop: () => { tone(880, 0.08, { vol: 0.12, slide: 500 }); vibrate(15); },
  clink: () => { tone(2400, 0.12, { vol: 0.07 }); tone(3100, 0.1, { vol: 0.05, at: 0.03 }); },
  perfect: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, { vol: 0.09, at: i * 0.06 })); vibrate([10, 30, 10]); },
  chaching: () => { tone(1320, 0.08, { type: 'square', vol: 0.05 }); tone(1760, 0.2, { type: 'square', vol: 0.05, at: 0.08 }); },
  spill: () => { noise(0.4, { vol: 0.12, from: 2000, to: 300 }); vibrate(60); },
  fail: () => { tone(330, 0.25, { type: 'sawtooth', vol: 0.05, slide: -150 }); vibrate([40, 40, 40]); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { vol: 0.1, at: i * 0.1 })); vibrate([20, 40, 20]); },
  steam: () => noise(0.6, { vol: 0.05, from: 3000, to: 5000 }),
  wrong: () => tone(200, 0.2, { type: 'square', vol: 0.05 }),
};
