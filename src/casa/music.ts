// The record. No file: the browser plays it, four bars that never repeat exactly. It only starts when somebody asks.
const CHORDS = [
  [50, 57, 60, 65, 69], // D minor
  [43, 55, 59, 64, 69], // G
  [48, 55, 59, 64, 67], // C
  [45, 52, 60, 64, 67], // A minor
];
const SCALE = [62, 64, 65, 67, 69, 72, 74, 76];
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export function play(): () => void {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 2600;
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 1.2);
  soft.connect(master).connect(ctx.destination);

  const note = (type: OscillatorType, n: number, at: number, len: number, vol: number, attack = 0.01, detune = 0) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = hz(n);
    o.detune.value = detune;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g).connect(soft);
    o.start(at);
    o.stop(at + len + 0.05);
  };
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 6;
  const hat = (at: number, vol: number) => {
    const s = ctx.createBufferSource();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6000;
    s.buffer = noise;
    g.gain.value = vol;
    s.connect(f).connect(g).connect(master);
    s.start(at);
  };
  const kick = (at: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(120, at);
    o.frequency.exponentialRampToValueAtTime(42, at + 0.12);
    g.gain.setValueAtTime(0.9, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.28);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + 0.3);
  };

  const step = 60 / 84 / 2; // eighths at 84 beats a minute
  let next = ctx.currentTime + 0.35;
  let i = 0;
  let where = 4;
  const run = () => {
    while (next < ctx.currentTime + 0.3) {
      const bar = Math.floor(i / 8) % CHORDS.length;
      const beat = i % 8;
      const at = next + (beat % 2 ? step * 0.16 : 0);
      if (beat === 0) CHORDS[bar].slice(1).forEach((n, k) => { note('triangle', n, at, step * 9, 0.13, 0.5, k * 4 - 6); note('sine', n + 12, at, step * 8, 0.03, 0.7, 5); });
      if (beat === 0 || beat === 5) note('sine', CHORDS[bar][0] - 12, at, step * 2.6, 0.55, 0.02);
      if (beat === 0 || beat === 4 || (beat === 7 && bar === 3)) kick(at);
      if (beat % 2 === 1) hat(at, 0.16);
      if (Math.random() < (beat % 2 ? 0.28 : 0.5)) {
        where = Math.min(SCALE.length - 1, Math.max(0, where + Math.floor(Math.random() * 5) - 2));
        note('triangle', SCALE[where], at, 0.7, 0.24, 0.006);
      }
      next += step;
      i++;
    }
  };
  run();
  const timer = setInterval(run, 90);
  return () => {
    clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => ctx.close(), 700);
  };
}
