import { rnd, shuffle } from '../core.js';
export const INFO = {
  ruta: ['Conexiones: ruta', 'Traza un camino desde el origen hasta el núcleo pasando por todos los repetidores (◆). Cada nodo gasta la energía que indica. Toca nodos contiguos para avanzar y uno ya recorrido para volver.'],
  tubos: ['Conexiones: circuito', 'Toca cada pieza para girarla. Todas deben recibir señal desde la fuente, sin extremos sueltos.'],
};
/* ---- ruta con energía limitada ---- */
export function genRuta(d, bonus = 0) {
  const w = 5, h = Math.min(5 + Math.floor(d / 3), 7), N = w * h, start = w * (h - 1) + rnd(w), end = rnd(w), nk = d < 3 ? 1 : d < 7 ? 2 : 3;
  const nb = i => [i % w && i - 1, i % w < w - 1 && i + 1, i >= w && i - w, i < N - w && i + w].filter(v => v !== false && v !== 0 || v === 0 && (i === 1 || i === w));
  for (;;) {
    const cost = Array.from({ length: N }, () => 1 + rnd(Math.min(3 + Math.floor(d / 3), 6))), wall = new Set(shuffle([...Array(N).keys()].filter(i => i !== start && i !== end)).slice(0, Math.round(N * (0.12 + d * 0.012))));
    const keys = shuffle([...Array(N).keys()].filter(i => i !== start && i !== end && !wall.has(i))).slice(0, nk); cost[start] = 0;
    const sol = solveRuta({ start, end, keys, cost, wall, nb }); if (!sol) continue;
    const slack = Math.max(1, Math.round(6 - d * 0.5)) + bonus, hid = new Set(d >= 5 ? shuffle([...Array(N).keys()].filter(i => !wall.has(i) && i !== start && i !== end)).slice(0, d) : []);
    return { w, h, start, end, keys, cost, wall, nb, energy: sol.cost + slack, best: sol.cost, sol: sol.path, hid };
  }
}
// Búsqueda exacta de camino simple con poda (el tablero es pequeño).
function solveRuta({ start, end, keys, cost, wall, nb }) {
  const K = keys.length, id = new Map(keys.map((k, i) => [k, i])), dist = new Map([[start + '|0', 0]]), q = [[0, start, 0, [start]]];
  let n = 0; while (q.length && n++ < 9000) {
    q.sort((a, b) => a[0] - b[0]); const [c, v, m, p] = q.shift(); if (v === end) { if (m === (1 << K) - 1) return { cost: c, path: p }; continue; }
    for (const u of nb(v)) { if (wall.has(u) || p.includes(u)) continue; const mm = id.has(u) ? m | 1 << id.get(u) : m, k = u + '|' + mm, cc = c + cost[u]; if (dist.get(k) <= cc) continue; dist.set(k, cc); q.push([cc, u, mm, [...p, u]]); }
  } return null;
}
function ruta(x) {
  const g = genRuta(x.d, x.st.net), tm = x.timer(100 + g.h * 6), see = Math.max(0, x.st.screen - 1), hid = new Set([...g.hid].slice(see * 2)); let path = [g.start], used = 0;
  const pos = i => [(i % g.w + 0.5) * 100 / g.w, (Math.floor(i / g.w) + 0.5) * 100 / g.h];
  const draw = () => {
    const last = path.at(-1), can = g.nb(last).filter(i => !g.wall.has(i) && !path.includes(i));
    x.el.innerHTML = `<div class="gauge"><span>Energía ${g.energy - used} de ${g.energy}</span><i style="--p:${(g.energy - used) / g.energy}"></i></div>
    <div class="net" style="--w:${g.w};--h:${g.h}"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline vector-effect="non-scaling-stroke" points="${path.map(i => pos(i).join()).join(' ')}"/></svg>
    ${g.cost.map((c, i) => { const p = path.includes(i); return g.wall.has(i) ? '<span class="nd wall" aria-label="Bloqueado"></span>' : `<button data-i="${i}" class="nd ${p ? 'in' : ''} ${i === last ? 'last' : ''} ${can.includes(i) ? 'can' : ''} ${g.keys.includes(i) ? 'key' : ''} ${i === g.end ? 'end' : ''} ${i === g.start ? 'start' : ''}">${i === g.start ? 'IN' : i === g.end ? `OUT<small>${c}</small>` : g.keys.includes(i) ? `◆<small>${hid.has(i) && !p ? '?' : c}</small>` : hid.has(i) && !p ? '?' : c}</button>`; }).join('')}</div>
    <div class="row"><span class="dim">Repetidores ${g.keys.filter(k => path.includes(k)).length}/${g.keys.length}</span><button class="btn" data-r>Empezar de nuevo</button></div>`;
  };
  draw(); x.el.onclick = e => {
    if (e.target.closest('[data-r]')) { path = [g.start]; used = 0; return draw(); }
    const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, at = path.indexOf(i);
    if (at >= 0) path = path.slice(0, at === path.length - 1 && at > 0 ? at : at + 1);
    else if (g.nb(path.at(-1)).includes(i) && path.at(-1) !== g.end) { if (used + g.cost[i] > g.energy) { x.sfx('err'); x.flash('No queda energía para ese nodo'); return; } if (i === g.end && !g.keys.every(k => path.includes(k))) { x.sfx('err'); x.flash('Faltan repetidores antes del núcleo'); return; } path.push(i); x.sfx('key'); } else return;
    used = path.reduce((a, v) => a + g.cost[v], 0); draw();
    if (path.at(-1) === g.end) x.done(true, 50 + 25 * tm.frac() + 25 * Math.max(0, 1 - (used - g.best) / 6));
  };
}
/* ---- circuito girable ---- bits: 1 N, 2 E, 4 S, 8 O */
export const spin = b => (b << 1 | b >> 3) & 15;
export function genTubos(d) {
  const w = Math.min(3 + Math.floor((d + 1) / 3), 6), h = Math.min(w + (d % 3 === 0 ? 1 : 0), 7), N = w * h, t = Array(N).fill(0), src = Math.floor(h / 2) * w + Math.floor(w / 2), seen = new Set([src]), st = [src];
  while (st.length) {
    const i = st[Math.random() < 0.7 ? st.length - 1 : rnd(st.length)], o = [[i >= w, -w, 1, 4], [i % w < w - 1, 1, 2, 8], [i < N - w, w, 4, 1], [i % w > 0, -1, 8, 2]].filter(q => q[0] && !seen.has(i + q[1]));
    if (!o.length) { st.splice(st.indexOf(i), 1); continue; } const [, dd, a, b] = o[rnd(o.length)]; t[i] |= a; t[i + dd] |= b; seen.add(i + dd); st.push(i + dd);
  }
  const mix = t.map(b => { for (let k = rnd(4); k--;) b = spin(b); return b; }); if (lit(mix, w, h, src).size === N) mix[0] = spin(mix[0]);
  return { w, h, src, t: mix, sol: t };
}
export function lit(t, w, h, src) {
  const s = new Set([src]), q = [src]; while (q.length) { const i = q.pop(); for (const [ok, dd, a, b] of [[i >= w, -w, 1, 4], [i % w < w - 1, 1, 2, 8], [i < w * h - w, w, 4, 1], [i % w > 0, -1, 8, 2]]) if (ok && t[i] & a && t[i + dd] & b && !s.has(i + dd)) { s.add(i + dd); q.push(i + dd); } } return s;
}
function tubos(x) {
  const g = genTubos(x.d), N = g.w * g.h, tm = x.timer(30 + N * 4.5), turn = Array(N).fill(0); let over = false;
  const arm = b => [[1, '50,50 50,0'], [2, '50,50 100,50'], [4, '50,50 50,100'], [8, '50,50 0,50']].filter(a => b & a[0]).map(a => `<polyline points="${a[1]}"/>`).join('');
  x.el.innerHTML = `<div class="pipes" style="--w:${g.w}">${g.t.map((b, i) => `<button data-i="${i}" class="${i === g.src ? 'src' : ''}" aria-label="Pieza ${i + 1}"><svg viewBox="0 0 100 100">${arm(b)}<circle cx="50" cy="50" r="${i === g.src ? 20 : [1, 2, 4, 8].includes(b) ? 15 : 7}"/></svg></button>`).join('')}</div><p class="dim" data-c></p>`;
  const bs = [...x.el.querySelectorAll('[data-i]')], upd = () => { const l = lit(g.t, g.w, g.h, g.src); bs.forEach((b, i) => { b.classList.toggle('lit', l.has(i)); b.firstChild.style.transform = `rotate(${turn[i] * 90}deg)`; }); x.el.querySelector('[data-c]').textContent = `Con señal: ${l.size} de ${N}`; if (l.size === N) { over = true; setTimeout(() => x.done(true, 55 + 45 * tm.frac()), 350); } };
  upd(); x.el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || over) return; const i = +b.dataset.i; g.t[i] = spin(g.t[i]); turn[i]++; x.sfx('key'); upd(); };
}
export default { ruta, tubos };
