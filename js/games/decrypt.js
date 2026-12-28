import { rnd, pick, shuffle } from '../core.js';
const el = (h) => { const t = document.createElement('div'); t.innerHTML = h.trim(); return t.firstChild; };
export const INFO = {
  master: ['Descifrado: clave', 'Encuentra la combinación. Tras cada intento: ● símbolo correcto en su sitio, ○ símbolo correcto en otro sitio. Usa las pistas.'],
  cipher: ['Descifrado: texto', 'Cada palabra tiene sus letras desplazadas en el alfabeto. Gira cada una con las flechas hasta que se lea.'],
  seq: ['Descifrado: series', 'Averigua la regla de cada serie y elige el número que falta.'],
};
/* ---- clave tipo mastermind ---- */
export function genMaster(d, extra = 0) {
  const len = d >= 6 ? 5 : d >= 3 ? 4 : 3, k = Math.min(6 + Math.floor(d / 2), 10), rep = d >= 5;
  const code = rep ? Array.from({ length: len }, () => rnd(k)) : shuffle([...Array(k).keys()]).slice(0, len);
  const s = code.reduce((a, b) => a + b, 0), i = rnd(len), j = rnd(len), un = [...Array(k).keys()].filter(x => !code.includes(x));
  const cl = shuffle([`Las cifras suman ${s}.`, `La posición ${i + 1} es ${code[i] % 2 ? 'impar' : 'par'}.`, `El ${pick(un)} no aparece.`, `La cifra más alta es ${Math.max(...code)}.`, code[j] >= k / 2 ? `La posición ${j + 1} vale ${Math.ceil(k / 2)} o más.` : `La posición ${j + 1} vale menos de ${Math.ceil(k / 2)}.`]).slice(0, d < 3 ? 3 : d < 7 ? 2 : 1);
  return { code, k, len, rep, tries: 8 + extra, clues: cl };
}
export function mark(code, g) { let a = 0, b = 0; const c = [...code], h = [...g]; h.forEach((x, i) => { if (x === c[i]) { a++; c[i] = h[i] = null; } }); h.forEach(x => { if (x !== null) { const i = c.indexOf(x); if (i >= 0) { b++; c[i] = null; } } }); return [a, b]; }
function master(x) {
  const g = genMaster(x.d, x.st.gpu); let cur = [], hist = []; const tm = x.d >= 4 ? x.timer(260 - x.d * 8) : null;
  const draw = () => {
    x.el.innerHTML = `<div class="clues">${g.clues.map(c => `<p>${c}</p>`).join('')}<p class="dim">Cifras del 0 al ${g.k - 1}${g.rep ? '. Pueden repetirse' : ', sin repetir'}.</p></div>
    <div class="slots">${Array.from({ length: g.len }, (_, i) => `<b class="${cur[i] === undefined ? '' : 'on'}">${cur[i] ?? ''}</b>`).join('')}</div>
    <div class="pad">${Array.from({ length: g.k }, (_, i) => `<button data-k="${i}" ${!g.rep && cur.includes(i) ? 'disabled' : ''}>${i}</button>`).join('')}<button data-k="del" aria-label="Borrar">⌫</button></div>
    <button class="btn main wide" data-k="ok" ${cur.length < g.len ? 'disabled' : ''}>Probar clave · quedan ${g.tries - hist.length}</button>
    <ol class="hist">${hist.map(h => `<li><span>${h[0].join(' ')}</span><i>${'●'.repeat(h[1][0])}${'○'.repeat(h[1][1])}${'·'.repeat(g.len - h[1][0] - h[1][1])}</i></li>`).reverse().join('')}</ol>`;
  };
  draw();
  const key = k => {
    if (k === 'del') cur.pop(); else if (k === 'ok') {
      if (cur.length < g.len) return; const r = mark(g.code, cur); hist.push([cur, r]); cur = [];
      if (r[0] === g.len) return x.done(true, 100 - Math.max(0, hist.length - 3) * (60 / g.tries)); x.sfx('err');
      if (hist.length >= g.tries) return x.done(false, 0, 'La clave era ' + g.code.join(' ') + '.');
    } else if (cur.length < g.len && (g.rep || !cur.includes(+k))) { cur.push(+k); x.sfx('key'); } draw();
  };
  x.el.onclick = e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) key(b.dataset.k); };
  x.keys(e => { if (/^\d$/.test(e.key) && +e.key < g.k) key(e.key); if (e.key === 'Backspace') key('del'); if (e.key === 'Enter') { e.preventDefault(); key('ok'); } });
}
/* ---- texto desplazado ---- */
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const PH = [['ESTRENO ESTA NOCHE', 'CIERRE POR INVENTARIO', 'LLAVES EN RECEPCION', 'CAMBIO DE TURNO'], ['LA PUERTA SUR SIGUE ABIERTA', 'NADIE VIGILA EL PUENTE VIEJO', 'EL TREN SALE SIN LUCES', 'GUARDA UNA COPIA EN PAPEL'], ['LA SALA NO TIENE NOMBRE NI VENTANAS', 'QUIEN PREGUNTA PRIMERO LLEGA DESPUES', 'EL MAPA CAMBIA CUANDO ALGUIEN LO MIRA', 'DEJA LA LUZ ENCENDIDA PARA LOS DEMAS']];
export const rot = (w, n) => [...w].map(c => AB[(AB.indexOf(c) + n + 260) % 26]).join('');
function cipher(x) {
  const words = pick(PH[x.d < 3 ? 0 : x.d < 6 ? 1 : 2]).split(' '), one = 1 + rnd(25);
  const off = words.map(() => x.d < 2 ? one : 1 + rnd(25)), T = 40 + words.length * Math.max(16, 26 - x.d), tm = x.timer(T); let sel = 0;
  const draw = () => { x.el.innerHTML = `<div class="wheels">${words.map((w, i) => `<div class="wheel ${off[i] % 26 === 0 ? 'ok' : ''}"><button data-w="${i}" data-n="-1" aria-label="Letra anterior">◀</button><b>${rot(w, off[i])}</b><button data-w="${i}" data-n="1" aria-label="Letra siguiente">▶</button></div>`).join('')}</div><p class="dim">${x.d < 2 ? 'Todas las palabras llevan el mismo desplazamiento y giran juntas.' : 'Cada palabra lleva su propio desplazamiento. Empieza por las cortas.'} Mantén pulsado para girar deprisa.</p>`; };
  draw(); let rep, over = false;
  const turn = (i, n) => { if (over) return; if (x.d < 2) off.forEach((_, j) => off[j] += n); else off[i] += n; x.sfx('key');[...x.el.querySelectorAll('.wheel')].forEach((w, j) => { w.querySelector('b').textContent = rot(words[j], off[j]); w.classList.toggle('ok', off[j] % 26 === 0); }); if (off.every(o => o % 26 === 0)) { over = true; clearInterval(rep); x.done(true, 55 + 45 * tm.frac()); } };
  x.el.onpointerdown = e => { const b = e.target.closest('[data-w]'); if (!b) return; e.preventDefault(); const go = () => turn(+b.dataset.w, +b.dataset.n); go(); clearInterval(rep); let t = 0; rep = setInterval(() => { if (++t > 3) go(); }, 110); };
  const stop = () => clearInterval(rep); x.el.onpointerup = x.el.onpointerleave = x.el.onpointercancel = stop; x.clean(stop);
  x.el.onclick = e => { if (e.detail === 0) { const b = e.target.closest('[data-w]'); if (b) turn(+b.dataset.w, +b.dataset.n); } };
}
/* ---- series ---- */
export function genSeq(d) {
  const a = 1 + rnd(9), b = 2 + rnd(7), t = [
    () => [Array.from({ length: 6 }, (_, i) => a + b * i), `Suma ${b} cada vez.`],
    () => [Array.from({ length: 6 }, (_, i) => (a % 4 + 1) * 2 ** i), 'Se duplica.'],
    () => { const s = [a]; for (let i = 0; i < 5; i++) s.push(s[i] + b + i); return [s, 'La diferencia crece de uno en uno.']; },
    () => [Array.from({ length: 6 }, (_, i) => (i + a % 4 + 1) ** 2), 'Son cuadrados.'],
    () => { const s = [a, a + b]; while (s.length < 7) s.push(s.at(-1) + s.at(-2)); return [s, 'Cada número suma los dos anteriores.']; },
    () => [Array.from({ length: 7 }, (_, i) => i % 2 ? 50 - b * (i >> 1) : a + b * (i >> 1)), 'Hay dos series intercaladas.'],
    () => { const s = [a]; for (let i = 0; i < 5; i++) s.push(s[i] * 2 + (b % 3 + 1)); return [s, `Se duplica y suma ${b % 3 + 1}.`]; },
    () => { const s = [20 + a]; for (let i = 0; i < 6; i++) s.push(s[i] + (i % 2 ? -b : b + 5)); return [s, `Suma ${b + 5}, resta ${b}.`]; }];
  const [s, why] = t[rnd(Math.min(t.length, 3 + Math.floor(d * 0.7)))](), hole = d > 5 ? s.length - 1 - rnd(2) : s.length - 1, ans = s[hole], o = new Set([ans]); while (o.size < 4) o.add(ans + pick([-10, -b, -3, -2, -1, 1, 2, 3, b, 10])); return { s, hole, ans, why, opts: shuffle([...o]) };
}
function seq(x) {
  const n = 3 + Math.floor(x.d / 3); let i = 0, lives = 2 + Math.floor(x.st.gpu / 2), miss = 0, q, msg = ''; const tm = x.timer(35 + n * 24);
  const next = () => { q = genSeq(x.d); draw(); };
  const draw = () => { x.el.innerHTML = `<p class="dim">Serie ${i + 1} de ${n} · fallos permitidos: ${lives}</p><div class="series">${q.s.map((v, j) => `<b class="${j === q.hole ? 'q' : ''}">${j === q.hole ? '?' : v}</b>`).join('')}</div><div class="opts">${q.opts.map(o => `<button class="btn" data-o="${o}">${o}</button>`).join('')}</div><p class="msg">${msg}</p>`; };
  next(); x.el.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; if (+b.dataset.o === q.ans) { x.sfx('ok'); msg = 'Correcto. ' + q.why; if (++i >= n) return x.done(true, 60 + 40 * tm.frac() - miss * 12); } else { x.sfx('err'); miss++; msg = `Era ${q.ans}. ${q.why}`; if (--lives < 0) return x.done(false, 0, msg); } next(); };
}
export default { master, cipher, seq };
