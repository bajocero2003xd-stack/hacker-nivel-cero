import { S, stats, note } from './core.js'; import { sfx } from './audio.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (q, r = document) => r.querySelector(q);
const P = { terminal: 'M4 5h16v14H4zM7 9l3 3-3 3M12 15h5', navegador: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18', mensajes: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5', archivos: 'M3 6h6l2 2h10v11H3z', misiones: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 7a5 5 0 100 10 5 5 0 000-10z', tienda: 'M4 8h16l-1 12H5zM8 8a4 4 0 018 0', hardware: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4', perfil: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-9 15-9 16 0', historial: 'M12 4a8 8 0 11-7 4M5 4v4h4M12 8v4l3 2', config: 'M4 7h10M18 7h2M4 12h2M10 12h10M4 17h8M16 17h4M16 5v4M8 10v4M14 15v4', habitacion: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', operacion: 'M13 3L5 14h6l-1 7 8-11h-6z', inicio: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', min: 'M6 17h12', x: 'M6 6l12 12M18 6L6 18', max: 'M6 6h12v12H6z' };
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.max}"/></svg>`;
export const mobile = () => innerWidth < 760;
export function confirmBox(t, b, yes = 'Aceptar', no = 'Cancelar') { return new Promise(res => { const d = document.createElement('dialog'); d.innerHTML = `<h3>${t}</h3><p>${b}</p><div class="row"><button class="btn" value="0">${no}</button><button class="btn main" value="1">${yes}</button></div>`; document.body.append(d); let v = false; d.onclick = e => { const q = e.target.closest('button'); if (q) { v = q.value === '1'; d.close(); } }; d.onclose = () => { d.remove(); res(v); }; d.showModal(); }); }
/* ---- avisos emergentes ---- */
const wait = [];
export function toast(n, open) {
  const box = $('#toasts'), { t, b = '', k = 'info', app } = n; if (box.children.length >= (mobile() ? 1 : 3)) { if (wait.length < 5) wait.push([n, open]); return; } const d = document.createElement('button'); d.className = 'toast ' + k; d.innerHTML = `<b>${esc(t)}</b><span>${esc(b)}</span>`; box.prepend(d); sfx(k === 'err' ? 'err' : 'note');
  const kill = () => { d.classList.add('out'); setTimeout(() => { if (!d.isConnected) return; d.remove(); const q = wait.shift(); if (q) toast(...q); }, 250); }; d.onclick = () => { kill(); if (app) open(app); }; setTimeout(kill, wait.length || mobile() ? 2400 : 4400);
}
/* ---- gestor de ventanas ---- */
export const APPS = {}; const wins = new Map(); let z = 10; export const openWins = () => wins; export const top = () => [...wins.values()].filter(w => !w.min).sort((a, b) => b.z - a.z)[0];
let bar = () => { }; export const onBar = f => { bar = f; };
export function render(w) { const b = w.body, sc = b.scrollTop, inner = b.querySelector('[data-keep]')?.scrollTop; w.app.render(b, w); b.scrollTop = sc; if (inner !== undefined) { const k = b.querySelector('[data-keep]'); if (k) k.scrollTop = inner; } }
export const refresh = () => { for (const w of wins.values()) if (w.app.live && !w.min) render(w); };
export function focus(w) { w.min = false; w.el.hidden = false; w.z = w.el.style.zIndex = ++z; for (const o of wins.values()) o.el.classList.toggle('act', o === w); if (w.app.live) render(w); bar(); }
export function minimize(w) { w.el.classList.add('leave'); sfx('close'); w.min = true; setTimeout(() => { w.el.classList.remove('leave'); if (w.min) w.el.hidden = true; }, 180); bar(); }
export function showDesk() { for (const w of [...wins.values()]) if (!w.min) minimize(w); }
export async function close(w) { if (w.app.guard && !(await w.app.guard(w))) return; wins.delete(w.id); w.app.close?.(w); w.el.classList.add('leave'); sfx('close'); setTimeout(() => w.el.remove(), 180); bar(); const t = top(); if (t) focus(t); }
export function openApp(id, arg) {
  const app = APPS[id]; let w = wins.get(id); if (w) { if (arg !== undefined) { w.arg = arg; app.arg?.(w, arg); } focus(w); return w; }
  const vis = [...wins.values()].filter(v => !v.min), max = 1 + stats().screen; if (!mobile() && vis.length >= max) { const old = vis.sort((a, b) => a.z - b.z)[0]; minimize(old); note('Pantalla llena', `Tu pantalla muestra ${max} ventanas. He minimizado «${old.app.n}».`); }
  const el = document.createElement('section'); el.className = 'win w-' + id; el.setAttribute('aria-label', app.n); const n = wins.size % 6, W = Math.min(app.w || 640, innerWidth - 40), H = Math.min(app.h || 520, innerHeight - 130); el.style.cssText = `--wx:${Math.max(12, Math.min(innerWidth - W - 12, 150 + (n % 3) * Math.max(34, (innerWidth - W - 170) / 2) + (n > 2 ? 30 : 0)))}px;--wy:${56 + n * 30}px;--ww:${W}px;--hh:${H}px`;
  el.innerHTML = `<header>${icon(id)}<h2>${app.n}</h2><button data-m aria-label="Minimizar">${icon('min')}</button><button data-f class="dk" aria-label="Maximizar">${icon('max')}</button><button data-x aria-label="Cerrar">${icon('x')}</button></header><div class="body"></div>`; $('#wins').append(el);
  w = { id, app, el, body: $('.body', el), arg }; wins.set(id, w); const hd = $('header', el); hd.onclick = e => { if (e.target.closest('[data-m]')) minimize(w); else if (e.target.closest('[data-x]')) close(w); else if (e.target.closest('[data-f]')) el.classList.toggle('full'); };
  el.addEventListener('pointerdown', () => { if (top() !== w && wins.has(id)) { w.z = el.style.zIndex = ++z; for (const o of wins.values()) o.el.classList.toggle('act', o === w); bar(); } }); hd.ondblclick = e => { if (!e.target.closest('button')) el.classList.toggle('full'); };
  let d = null; hd.onpointerdown = e => { if (e.target.closest('button')) return; const r = el.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; hd.setPointerCapture(e.pointerId); };
  hd.onpointermove = e => { if (!d) return; if (mobile()) { const y = Math.max(0, e.clientY - d.y); el.style.transform = `translateY(${y}px)`; } else if (!el.classList.contains('full')) { el.style.setProperty('--wx', Math.max(-r2(el) + 90, Math.min(innerWidth - 90, d.l + e.clientX - d.x)) + 'px'); el.style.setProperty('--wy', Math.max(44, Math.min(innerHeight - 90, d.t + e.clientY - d.y)) + 'px'); } };
  const end = e => { if (!d) return; el.style.transform = ''; if (mobile() && e.clientY - d.y > 90) minimize(w); d = null; }; hd.onpointerup = end; hd.onpointercancel = () => { d = null; el.style.transform = ''; };
  app.open?.(w); sfx('open'); focus(w); if (!app.live) render(w); return w;
}
const r2 = el => el.offsetWidth;
