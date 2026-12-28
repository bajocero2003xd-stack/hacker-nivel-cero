import { rnd, pick, shuffle } from '../core.js';
export const INFO = { fw: ['Cortafuegos', 'Supera cada capa antes de que se agote el tiempo. Los errores cuestan vidas; las vidas se comparten entre todas las capas.'] };
/* ---- capa: puertas lógicas ---- */
export function genGates(d) {
  const k = d < 4 ? 3 : d < 8 ? 4 : 5, sol = Array.from({ length: k }, () => rnd(2)), L = 'ABCDE';
  const ev = (e, v) => typeof e === 'number' ? v[e] : e[0] === 'NO' ? 1 - ev(e[1], v) : e[0] === 'Y' ? ev(e[1], v) & ev(e[2], v) : e[0] === 'O' ? ev(e[1], v) | ev(e[2], v) : ev(e[1], v) ^ ev(e[2], v);
  const lit = () => { const a = rnd(k); return Math.random() < 0.35 ? ['NO', a] : a; }, op = () => pick(d < 3 ? ['Y', 'O'] : ['Y', 'O', 'XO']);
  const vars = e => typeof e === 'number' ? [e] : e.slice(1).flatMap(vars), all = Array.from({ length: 2 ** k }, (_, n) => Array.from({ length: k }, (_, i) => n >> i & 1));
  let ex; do { ex = []; let g = 0; while (ex.length < k && g++ < 500) { const e = [op(), lit(), Math.random() < d / 14 ? [op(), lit(), lit()] : lit()]; if (new Set(vars(e)).size === vars(e).length && ev(e, sol)) ex.push(e); } } while (ex.length < k || new Set(ex.flatMap(vars)).size < k || all.filter(v => ex.every(e => ev(e, v))).length > (d < 4 ? 2 : 3));
  const str = (e, p) => typeof e === 'number' ? L[e] : e[0] === 'NO' ? 'no ' + str(e[1], 1) : (p ? '(' : '') + str(e[1], 1) + ` <em>${{ Y: 'y', O: 'o', XO: 'o bien' }[e[0]]}</em> ` + str(e[2], 1) + (p ? ')' : '');
  return { k, sol, ex: ex.map(e => str(e)), check: v => ex.map(e => ev(e, v)) };
}
function gates(x, d, el, ok, bad) {
  const g = genGates(d), v = Array(g.k).fill(0); let seen = null;
  const draw = () => { el.innerHTML = `<p>Activa los interruptores para que se cumplan todas las reglas.${d >= 3 ? ' «o bien» exige que se cumpla solo una de las dos.' : ''}</p><ul class="rules">${g.ex.map((e, i) => `<li class="${seen ? (seen[i] ? 'ok' : 'no') : ''}">${e}</li>`).join('')}</ul><div class="sw">${v.map((a, i) => `<button data-s="${i}" class="${a ? 'on' : ''}" aria-pressed="${!!a}">${'ABCDE'[i]}<small>${a ? 'ON' : 'OFF'}</small></button>`).join('')}</div><button class="btn main wide" data-v>Verificar</button>`; };
  draw(); el.onclick = e => { const s = e.target.closest('[data-s]'); if (s) { v[+s.dataset.s] ^= 1; seen = null; x.sfx('key'); draw(); } else if (e.target.closest('[data-v]')) { seen = g.check(v); draw(); seen.every(Boolean) ? ok() : bad('Reglas sin cumplir: ' + seen.filter(q => !q).length); } };
}
/* ---- capa: luces ---- */
export const cross = (i, n) => [i, i % n && i - 1, i % n < n - 1 && i + 1, i >= n && i - n, i < n * n - n && i + n].filter((v, j) => j === 0 || (v !== false && !(v === 0 && j === 1 && i % n === 0)));
export function genLights(d) { const n = d < 7 ? 3 : 4, a = Array(n * n).fill(0), sol = shuffle([...a.keys()]).slice(0, Math.min(2 + Math.floor(d / 2), n * n - 3)); for (const i of sol) for (const j of cross(i, n)) a[j] ^= 1; if (!a.some(Boolean)) return genLights(d); return { n, a, sol }; }
function lights(x, d, el, ok) {
  const g = genLights(d), init = [...g.a]; const draw = () => { el.innerHTML = `<p>Apaga todas las celdas. Cada toque cambia la celda y sus vecinas.</p><div class="lights" style="--w:${g.n}">${g.a.map((v, i) => `<button data-i="${i}" class="${v ? 'on' : ''}" aria-label="Celda ${i + 1} ${v ? 'encendida' : 'apagada'}"></button>`).join('')}</div><button class="btn" data-r>Volver al inicio</button>`; };
  draw(); el.onclick = e => { if (e.target.closest('[data-r]')) { g.a = [...init]; return draw(); } const b = e.target.closest('[data-i]'); if (!b) return; for (const j of cross(+b.dataset.i, g.n)) g.a[j] ^= 1; x.sfx('key'); draw(); if (!g.a.some(Boolean)) ok(); };
}
/* ---- capa: memoria ---- */
function memory(x, d, el, ok, bad) {
  const len = Math.min(3 + Math.ceil(d / 2), 8), s = []; while (s.length < len) { const v = rnd(9); if (v !== s.at(-1)) s.push(v); } let at = 0, busy = true, ts = [];
  el.innerHTML = `<p>Memoriza el orden de los ${len} destellos y repítelo.</p><div class="lights mem" style="--w:3">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}" aria-label="Celda ${i + 1}"></button>`).join('')}</div><p class="dim" data-m></p>`;
  const bs = [...el.querySelectorAll('[data-i]')], say = t => { el.querySelector('[data-m]').textContent = t; }, sp = Math.max(330, 640 - d * 32);
  const play = () => { ts.forEach(clearTimeout); ts = []; busy = true; at = 0; say('Observa…'); s.forEach((v, i) => { ts.push(setTimeout(() => { bs[v].classList.add('on'); x.sfx('key'); }, 600 + i * sp), setTimeout(() => bs[v].classList.remove('on'), 600 + i * sp + sp * 0.65)); }); ts.push(setTimeout(() => { busy = false; say('Tu turno'); }, 600 + len * sp)); };
  play(); x.clean(() => ts.forEach(clearTimeout)); el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || busy) return; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 160); if (+b.dataset.i === s[at]) { x.sfx('key'); say(`${++at} de ${len}`); if (at === len) { busy = true; ok(); } } else if (bad('Orden incorrecto')) play(); };
}
/* ---- capa: matriz ---- */
export function genBreach(d) {
  const n = d < 6 ? 4 : 5, H = ['1C', '55', 'BD', 'E9', '7A'], m = Array.from({ length: n * n }, () => pick(H)), len = d < 5 ? 3 : 4, buf = len + (d < 4 ? 2 : 1), path = []; let line = 0;
  for (let i = 0; i < len; i++) { const c = Array.from({ length: n }, (_, j) => i % 2 ? j * n + line : line * n + j).filter(q => !path.includes(q)); const p = pick(c); path.push(p); line = i % 2 ? Math.floor(p / n) : p % n; } return { n, m, goal: path.map(p => m[p]), buf, path };
}
export const hasSeq = (p, g) => p.some((_, i) => g.every((v, j) => p[i + j] === v));
function breach(x, d, el, ok, bad) {
  const g = genBreach(d); let used = [];
  const line = () => used.length ? (used.length % 2 ? used.at(-1) % g.n : Math.floor(used.at(-1) / g.n)) : 0, free = i => !used.includes(i) && (used.length % 2 ? i % g.n : Math.floor(i / g.n)) === line();
  const draw = () => { const b = used.map(i => g.m[i]); el.innerHTML = `<p>Introduce la secuencia seguida. Eliges primero en la fila marcada, después en la columna, y vas alternando.</p><div class="goal"><span>Objetivo</span>${g.goal.map(c => `<b>${c}</b>`).join('')}</div><div class="goal buf"><span>Memoria</span>${Array.from({ length: g.buf }, (_, i) => `<b class="${b[i] ? 'on' : ''}">${b[i] || ''}</b>`).join('')}</div><div class="matrix" style="--w:${g.n}">${g.m.map((c, i) => `<button data-i="${i}" ${free(i) ? '' : 'disabled'} class="${used.includes(i) ? 'used' : ''}">${c}</button>`).join('')}</div>`; };
  draw(); el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; used.push(+b.dataset.i); x.sfx('key'); if (hasSeq(used.map(i => g.m[i]), g.goal)) { draw(); return ok(); } const dead = used.length >= g.buf || !g.m.some((_, i) => free(i)); if (dead) { used = []; bad('Memoria llena sin la secuencia'); } draw(); };
}
function fw(x) {
  const n = Math.min(2 + Math.floor(x.d / 3), 5), kinds = []; while (kinds.length < n) kinds.push(...shuffle([['Lógica', gates], ['Celdas', lights], ['Memoria', memory], ['Matriz', breach]])); kinds.length = n;
  const max = 3 + x.st.sec; let lives = max, i = 0, dead = false; const tm = x.timer(45 + n * 42);
  const go = () => {
    x.el.innerHTML = `<div class="layers">${kinds.map((k, j) => `<span class="${j < i ? 'ok' : j === i ? 'now' : ''}">${k[0]}</span>`).join('')}<b aria-label="${lives} vidas">${'▮'.repeat(lives)}${'▯'.repeat(max - lives)}</b></div><div data-l></div>`;
    const el = x.el.querySelector('[data-l]'); let past = false;
    kinds[i][1](x, x.d, el, () => { if (past || dead) return; past = true; x.sfx('ok'); setTimeout(() => { if (dead) return; if (++i >= n) { dead = true; x.done(true, 45 + 30 * tm.frac() + 25 * lives / max); } else go(); }, 420); },
      t => { if (past || dead) return false; lives--; x.sfx('err'); x.flash(t); x.el.querySelector('.layers b').textContent = '▮'.repeat(Math.max(0, lives)) + '▯'.repeat(max - Math.max(0, lives)); if (lives <= 0) { dead = true; x.done(false, 0, 'El cortafuegos ha cortado la conexión.'); return false; } return true; });
  }; go();
}
export default { fw };
