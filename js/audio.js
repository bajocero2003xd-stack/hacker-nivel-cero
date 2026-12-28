// Sonido sintetizado: sin archivos. Solo arranca tras un gesto del jugador.
import { S } from './core.js';
let ac, master, mus, timer;
export function unlock() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (!master) { master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); } if (ac.state !== 'running') ac.resume(); music(); } catch { /* sin audio */ } }
function tone(f, t = 0, d = 0.08, v = 0.12, type = 'sine', to = f, out = master) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + 0.02); }
const FX = {
  key: () => tone(1400 + Math.random() * 500, 0, 0.025, 0.035, 'square'), open: () => tone(320, 0, 0.12, 0.07, 'sine', 640), close: () => tone(560, 0, 0.1, 0.06, 'sine', 260),
  ok: () => { tone(660, 0, 0.09); tone(990, 0.08, 0.14); }, err: () => { tone(190, 0, 0.16, 0.1, 'sawtooth', 120); }, note: () => { tone(880, 0, 0.07, 0.08); tone(1175, 0.07, 0.12, 0.08); }, coin: () => { tone(1050, 0, 0.06); tone(1580, 0.06, 0.16); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.26, 0.1, 'triangle')), lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 0.1, 'triangle')), level: () => [440, 554, 659, 880].forEach((f, i) => tone(f, 0.25 + i * 0.09, 0.3, 0.09)), ach: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.15 + i * 0.08, 0.3, 0.08)),
  boot: () => { tone(60, 0, 1.6, 0.16, 'sawtooth', 110); tone(220, 0.9, 0.9, 0.08); tone(330, 1.1, 0.9, 0.08); tone(440, 1.3, 1.1, 0.08); },
};
export const sfx = n => { if (S.set.sound && ac?.state === 'running') FX[n]?.(); };
const CH = [[110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [98, 146.8, 196, 246.9], [82.4, 123.5, 164.8, 196]];
export function music() {
  const want = S.set.music && ac; if (!want) { clearInterval(timer); timer = null; if (mus) { mus.gain.linearRampToValueAtTime(0, ac.currentTime + 0.5); mus = null; } return; } if (timer) return;
  mus = ac.createGain(); mus.gain.value = 0.35; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; mus.connect(lp).connect(master); let i = 0;
  const bar = () => { if (document.hidden || ac.state !== 'running') return; const c = CH[i++ % 4]; c.forEach((f, j) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + 0.05; o.type = j ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = j * 4 - 6; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.07, s + 2.5); g.gain.linearRampToValueAtTime(0, s + 8.4); o.connect(g).connect(mus); o.start(s); o.stop(s + 8.5); }); for (let k = 0; k < 4; k++) if (Math.random() < 0.6) tone(c[1 + Math.floor(Math.random() * 3)] * 4, 1 + k * 1.7, 1.4, 0.03, 'sine', undefined, mus); }; bar(); timer = setInterval(bar, 7000);
}
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
