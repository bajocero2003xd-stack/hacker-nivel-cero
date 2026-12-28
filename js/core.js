// Motor del juego: estado, guardado, progresión, economía. Sin DOM (se puede probar en Node).
import { ITEMS, ITEM } from './data/items.js';
import { MISSIONS, MISSION, makeContract, CHAPTER_LEVEL } from './data/missions.js';
import { NODES, TRIGGERS, CONTACTS } from './data/story.js';
import { ACHS } from './data/achievements.js';

const KEY = 'hnc.save.v1', BACKUP = 'hnc.save.bak';
const store = globalThis.localStorage;

export const rnd = n => Math.floor(Math.random() * n);
export const pick = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const fresh = () => ({
  v: 1, started: false, name: 'anon', money: 50, earned: 0, spent: 0, xp: 0, level: 1, rep: 0, know: 0,
  done: {}, doneCount: 0, contracts: 0, failed: 0, streak: 0, bestStreak: 0, sGrades: 0, playtime: 0,
  inv: ['pc0'], equip: { pc: 'pc0' }, theme: 'nexus', themes: ['nexus'],
  active: [], board: [], serial: 0, daily: { date: '', list: [], done: [] }, dailyDone: 0, dailyStreak: 0, dailyLast: '',
  ops: [], opsDone: 0, team: [], sinceBill: 0, billsPaid: 0,
  ach: {}, flags: {}, trig: {}, rel: { zero: 0, viper: 0, marcus: 0, echo: 0, nexus: 0 },
  conv: {}, pend: {}, queue: {}, unread: {}, secrets: [], read: [], files: [], scores: {}, kinds: {},
  log: [], notes: [], created: Date.now(), savedAt: 0,
  set: { sound: true, music: false, fx: true, type: true, big: false },
});

export let S = fresh();
const subs = {};
export const on = (e, f) => { (subs[e] ??= new Set()).add(f); return () => subs[e].delete(f); };
export const emit = (e, d) => subs[e]?.forEach(f => f(d));

/* ---------- guardado ---------- */
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
function hydrate(raw) {
  const base = fresh();
  if (!isObj(raw) || raw.v !== 1 || !Number.isFinite(raw.money) || !Number.isFinite(raw.xp) || !Number.isFinite(raw.level)) throw new Error('Archivo no válido');
  for (const k in base) {
    if (raw[k] === undefined || raw[k] === null) continue;
    if (Array.isArray(base[k]) !== Array.isArray(raw[k]) || typeof base[k] !== typeof raw[k]) continue;
    base[k] = isObj(base[k]) ? { ...base[k], ...raw[k] } : raw[k];
  }
  base.inv = base.inv.filter(i => ITEM[i]);
  if (!base.inv.includes('pc0')) base.inv.unshift('pc0');
  for (const s in base.equip) if (!base.inv.includes(base.equip[s])) delete base.equip[s];
  base.equip.pc ??= 'pc0';
  return base;
}
export function save() {
  if (!store) return;
  S.savedAt = Date.now();
  try {
    const old = store.getItem(KEY);
    store.setItem(KEY, JSON.stringify(S));
    if (old && Date.now() - (save.bak || 0) > 60000) { store.setItem(BACKUP, old); save.bak = Date.now(); }
    save.warned = false;
  } catch { if (!save.warned) { save.warned = true; emit('note', { t: 'No se pudo guardar', b: 'El dispositivo no deja almacenar datos. Exporta la partida desde Configuración.', k: 'err' }); } }
}
export function load() {
  for (const k of [KEY, BACKUP]) {
    try { const t = store?.getItem(k); if (t) { S = hydrate(JSON.parse(t)); return true; } } catch { /* prueba la copia */ }
  }
  S = fresh(); return false;
}
export function reset() { S = fresh(); store?.removeItem(KEY); store?.removeItem(BACKUP); }
export const exportSave = () => JSON.stringify(S);
export function importSave(txt) { S = hydrate(JSON.parse(txt)); save(); }
let changing = false;
export function changed() {
  if (changing) return;
  changing = true;
  checkTriggers(); checkAchs(); changing = false;
  save(); emit('change');
}

/* ---------- registros ---------- */
export function log(k, t, v = '') { S.log.unshift({ k, t, v, at: Date.now() }); S.log.length = Math.min(S.log.length, 250); }
export function note(t, b = '', k = 'info', app = '') {
  S.notes.unshift({ t, b, k, at: Date.now() }); S.notes.length = Math.min(S.notes.length, 40);
  emit('note', { t, b, k, app });
}

/* ---------- estadísticas del equipo ---------- */
const BASE = { cpu: 0, ram: 1, disk: 3, screen: 1, gpu: 0, net: 0, sec: 0, stealth: 0, xp: 0, pay: 0, rep: 0, ops: 0, tier: 1 };
export function stats(s = S) {
  const r = { ...BASE };
  const own = s.inv.filter(id => { const i = ITEM[id]; return !i.slot || s.equip[i.slot] === id; });
  for (const id of own) for (const k in ITEM[id].fx) k === 'tier' ? r.tier = Math.max(r.tier, ITEM[id].fx.tier) : r[k] += ITEM[id].fx[k];
  return r;
}
export const timeMul = st => 1 + st.cpu * 0.08;

/* ---------- niveles, etapas y rangos ---------- */
export const xpNeed = l => Math.round(80 * Math.pow(l, 1.5) / 10) * 10;
export const STAGES = [
  { n: 'Principiante', l: 1, u: 'Encargos básicos y simulador' }, { n: 'Operador', l: 5, u: 'Encargos privados y gama media' },
  { n: 'Especialista', l: 10, u: 'Misiones combinadas y organizaciones' }, { n: 'Arquitecto', l: 16, u: 'Tu propio equipo de colaboradores' },
  { n: 'Leyenda', l: 23, u: 'La red exclusiva de NEXUS' }];
export const stage = (l = S.level) => STAGES.filter(s => l >= s.l).length;
export const RANKS = [[0, 'Desconocido'], [60, 'Rumor'], [150, 'Alias'], [300, 'De fiar'], [480, 'Respetado'], [680, 'Temido'], [850, 'Mítico'], [1000, 'Intocable']];
export const rank = (r = S.rep) => RANKS.filter(x => r >= x[0]).at(-1)[1];

export function addMoney(n, why) {
  n = Math.round(n); if (!n) return;
  S.money = Math.max(0, S.money + n); if (n > 0) S.earned += n; else S.spent -= n;
  if (why) log('money', why, (n > 0 ? '+' : '−') + fmt(Math.abs(n)) + ' cr');
}
export const addRep = n => { S.rep = clamp(S.rep + Math.round(n), 0, 1000); };
export function addXp(n) {
  S.xp += Math.round(n);
  while (S.xp >= xpNeed(S.level)) {
    const before = stage();
    S.xp -= xpNeed(S.level); S.level++;
    if (stage() > before) { const e = STAGES[stage() - 1]; log('story', `Etapa ${stage()}: ${e.n}`); note(`Etapa ${stage()} · ${e.n}`, e.u, 'level'); }
    else note(`Nivel ${S.level}`, 'Hay contenido nuevo en misiones y tienda', 'level');
    emit('sfx', 'level');
  }
}
export function applyFx(fx) {
  if (!fx) return;
  if (fx.money) addMoney(fx.money, fx.why || 'Mensajes');
  if (fx.xp) addXp(fx.xp);
  if (fx.rep) addRep(fx.rep);
  if (fx.know) S.know += fx.know;
  if (fx.flag) for (const f of [].concat(fx.flag)) S.flags[f] = 1;
  if (fx.rel) for (const k in fx.rel) S.rel[k] = clamp((S.rel[k] || 0) + fx.rel[k], -10, 10);
  if (fx.file) for (const f of [].concat(fx.file)) if (!S.files.includes(f)) S.files.push(f);
  if (fx.secret) findSecret(fx.secret);
}

/* ---------- secretos ---------- */
export const SECRETS = { nota: 'La nota bajo el teclado', sotano: 'El sótano', codigo: 'La frase de Irene', hora: '03:17', fuente: 'Letra pequeña', semilla: 'Tu primer programa' };
export function findSecret(id) {
  if (S.secrets.includes(id)) return false;
  S.secrets.push(id); S.know += 15; addMoney(150, 'Secreto: ' + SECRETS[id]);
  note('Secreto descubierto', SECRETS[id] + ' · +150 cr, +15 conocimiento', 'ach'); log('story', 'Secreto: ' + SECRETS[id]);
  return true;
}

/* ---------- conversaciones ---------- */
export function deliver(id) {
  const n = NODES[id]; const w = n.w;
  if (S.pend[w]) { (S.queue[w] ??= []).push(id); return; }
  const c = (S.conv[w] ??= []);
  for (const t of n.m) c.push({ f: w, t, at: Date.now() });
  S.unread[w] = (S.unread[w] || 0) + n.m.length;
  applyFx(n.fx);
  if (n.c) S.pend[w] = id;
  note(CONTACTS[w].n, n.m[0], 'msg', 'mensajes:' + w); emit('msg', w);
  if (n.n) deliver(n.n);
  if (!n.c) flush(w);
}
function flush(w) { const q = S.queue[w]; if (q?.length && !S.pend[w]) deliver(q.shift()); }
export function choose(w, i) {
  const c = NODES[S.pend[w]]?.c?.[i]; if (!c) return;
  delete S.pend[w];
  S.conv[w].push(c.act ? { f: 'sys', t: c.t, at: Date.now() } : { f: 'me', t: c.t, at: Date.now() });
  if (c.d) log('decision', c.d);
  applyFx(c.fx);
  if (c.n) deliver(c.n);
  flush(w); changed();
}
function checkTriggers() {
  for (const t of TRIGGERS) if (!S.trig[t.node] && t.when(S)) { S.trig[t.node] = 1; deliver(t.node); }
}
function checkAchs() {
  for (const a of ACHS) if (!S.ach[a.id] && a.test(S)) {
    S.ach[a.id] = Date.now();
    if (a.r) addMoney(a.r, 'Logro: ' + a.n);
    note('Logro: ' + a.n, a.d + (a.r ? ` · +${fmt(a.r)} cr` : ''), 'ach'); emit('sfx', 'ach');
  }
}

/* ---------- misiones ---------- */
export const payOf = m => Math.round((m.pay ?? 85 * Math.pow(m.d, 1.5)) / 5) * 5;
export const xpOf = m => Math.round((m.xp ?? 65 * Math.pow(m.d, 1.45)) * (m.ch ? 2 : 1));
export const repOf = m => m.rep ?? 5 + m.d * 2;
export const knowOf = m => m.know ?? 1 + Math.ceil(m.d / 2);
export function missing(m, s = S) {
  const r = m.req || {}, out = [];
  if (r.level > s.level) out.push('Nivel ' + r.level);
  if (r.rep > s.rep) out.push('Reputación ' + r.rep);
  if (r.know > s.know) out.push('Conocimiento ' + r.know);
  for (const d of r.done || []) if (!s.done[d]) out.push('«' + MISSION[d].n + '»');
  if (r.flag && !s.flags[r.flag]) out.push(r.why || 'Contacto pendiente');
  return out;
}
export const hidden = m => !!(m.req?.flag && !S.flags[m.req.flag] && !m.ch) || !!(m.req?.not && S.flags[m.req.not] && !S.done[m.id]);
export const chapterDone = () => MISSIONS.filter(m => m.ch && S.done[m.id]).length;
export const nextChapter = () => MISSIONS.find(m => m.ch && !S.done[m.id]);
export { CHAPTER_LEVEL };
export function ensureBoards() {
  while (S.board.length < 5) S.board.push(makeContract(S.level, 'c' + ++S.serial));
  const k = dateKey();
  if (S.daily.date !== k) S.daily = { date: k, done: [], list: [0, 1, 2].map(i => makeContract(S.level, `d${k}-${i}`, true)) };
}
export function rerollBoard() {
  const cost = 10 + S.level * 5; if (S.money < cost) return false;
  addMoney(-cost, 'Renovar tablón'); S.board = []; ensureBoards(); changed(); return true;
}
export const getMission = id => MISSION[id] || S.active.find(m => m.id === id) || S.daily.list.find(m => m.id === id) || S.board.find(m => m.id === id);
export const isActive = id => S.active.some(m => m.id === id);
export function accept(id) {
  const m = getMission(id); if (!m || isActive(id) || missing(m).length) return 'No disponible';
  if (S.active.length >= stats().disk) return `Almacenamiento lleno: solo caben ${stats().disk} proyectos activos`;
  S.active.push(MISSION[id] ? { id } : m); S.board = S.board.filter(b => b.id !== id); ensureBoards(); changed(); return '';
}
export function drop(id) { S.active = S.active.filter(m => m.id !== id); changed(); }
export const grade = s => s >= 90 ? 'S' : s >= 72 ? 'A' : s >= 50 ? 'B' : 'C';

export function completeMission(id, score) {
  const m = getMission(id), st = stats(), prev = S.done[id], repeat = !!prev;
  const q = 0.85 + score / 100 * 0.35, r = repeat ? 0.35 : 1;
  const pay = Math.round(payOf(m) * q * r * (1 + st.pay / 100)), xp = Math.round(xpOf(m) * q * r * (1 + st.xp / 100));
  const rep = repeat ? 1 : Math.round(repOf(m) * (1 + st.rep / 100)), know = repeat ? 0 : knowOf(m);
  S.active = S.active.filter(a => a.id !== id);
  S.doneCount++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); if (grade(score) === 'S') S.sGrades++;
  for (const p of m.steps) S.kinds[p.g] = (S.kinds[p.g] || 0) + 1;
  if (MISSION[id]) S.done[id] = { s: Math.max(score, prev?.s || 0), n: (prev?.n || 0) + 1 };
  else S.contracts++;
  if (m.daily && !S.daily.done.includes(id)) {
    S.daily.done.push(id); S.dailyDone++;
    if (S.daily.done.length === 3) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      S.dailyStreak = S.dailyLast === dateKey(y) ? S.dailyStreak + 1 : 1; S.dailyLast = dateKey();
      const b = 100 * stage() + 50 * Math.min(S.dailyStreak, 7); addMoney(b, 'Bono diario'); note('Desafíos diarios completados', `Racha de ${S.dailyStreak} · +${fmt(b)} cr`, 'ach');
    }
  }
  log('mission', m.n, grade(score)); addMoney(pay, m.n); S.know += know; addRep(rep); addXp(xp);
  if (!repeat) { applyFx(m.fx); if (m.after) deliver(m.after); }
  let bill = 0;
  if (++S.sinceBill >= 8) {
    S.sinceBill = 0; bill = [30, 120, 320, 650, 1100][stage() - 1];
    if (S.money >= bill) { addMoney(-bill, 'Alquiler, luz y conexión'); S.billsPaid++; note('Recibo cobrado', `Alquiler, luz y conexión: −${fmt(bill)} cr`, 'info'); }
    else { addMoney(-S.money, 'Recibo impagado'); addRep(-15); note('Recibo impagado', 'No te llegaba el dinero: −15 reputación', 'err'); }
  }
  changed(); return { pay, xp, rep, know, grade: grade(score) };
}
export function failMission(id) {
  S.failed++; S.streak = 0; const l = Math.min(S.rep, 4); addRep(-l);
  log('fail', getMission(id)?.n || 'Misión', '−' + l + ' rep'); changed(); return l;
}

/* ---------- tienda ---------- */
export function cantBuy(i) {
  if (i.cat === 'tema' ? S.themes.includes(i.theme) : S.inv.includes(i.id)) return 'En propiedad';
  if (i.lvl > S.level) return 'Requiere nivel ' + i.lvl;
  if (i.know > S.know) return 'Requiere conocimiento ' + i.know;
  if (i.rep > S.rep) return 'Requiere reputación ' + i.rep;
  if (i.tier > stats().tier) return 'Requiere ordenador de gama ' + i.tier;
  if (i.price > S.money) return `Faltan ${fmt(i.price - S.money)} cr`;
  return '';
}
export function buy(id) {
  const i = ITEM[id], no = cantBuy(i); if (no) return no;
  addMoney(-i.price, i.n);
  if (i.cat === 'tema') { S.themes.push(i.theme); S.theme = i.theme; } else { S.inv.push(id); if (i.slot) S.equip[i.slot] = id; }
  changed(); return '';
}
export function equip(id) { const i = ITEM[id]; if (S.inv.includes(id) && i.slot && !(i.tier > stats().tier)) { S.equip[i.slot] = id; changed(); } }
export function sell(id) {
  const i = ITEM[id]; if (!S.inv.includes(id) || id === 'pc0' || (i.slot && S.equip[i.slot] === id)) return;
  S.inv = S.inv.filter(x => x !== id); addMoney(i.price * 0.4, 'Venta: ' + i.n); changed();
}

/* ---------- operaciones en segundo plano ---------- */
export const OPS = [
  { id: 'copias', n: 'Copias de seguridad nocturnas', min: 3, pay: 25, l: 1 }, { id: 'foros', n: 'Moderar el foro Subsuelo', min: 10, pay: 75, l: 3 },
  { id: 'index', n: 'Indexar archivos antiguos', min: 30, pay: 220, l: 6 }, { id: 'render', n: 'Alquilar potencia de cálculo', min: 60, pay: 520, l: 10 },
  { id: 'vigia', n: 'Vigilancia de infraestructuras', min: 180, pay: 1500, l: 15 }, { id: 'malla', n: 'Mantener la malla clandestina', min: 480, pay: 4200, l: 20 }];
export const TEAM = [
  { id: 'lia', n: 'Lía «Tándem»', d: 'Coordina dos cosas a la vez y no se queja de ninguna.', price: 3500, ops: 20 }, { id: 'bruno', n: 'Bruno «Plomo»', d: 'Hardware, café y silencio.', price: 6000, ops: 30 },
  { id: 'sami', n: 'Sami «Índice»', d: 'Recuerda cada archivo que ha visto.', price: 9500, ops: 40 }, { id: 'noa', n: 'Noa «Faro»', d: 'Encuentra clientes donde solo hay niebla.', price: 15000, ops: 60 }];
export const opPay = o => Math.round(o.pay * (1 + (stats().ops + S.team.reduce((a, t) => a + TEAM.find(x => x.id === t).ops, 0)) / 100));
export function startOp(id) {
  const o = OPS.find(x => x.id === id); if (o.l > S.level) return 'Nivel insuficiente';
  if (S.ops.length >= stats().ram) return `La memoria no da para más de ${stats().ram} a la vez`;
  S.ops.push({ id, k: ++S.serial, end: Date.now() + o.min * 60000, min: o.min }); changed(); return '';
}
export function claimOp(k) {
  const x = S.ops.find(o => o.k === k); if (!x || x.end > Date.now()) return;
  const o = OPS.find(y => y.id === x.id); S.ops = S.ops.filter(y => y !== x); S.opsDone++;
  addMoney(opPay(o), o.n); addXp(o.pay * 0.15); emit('sfx', 'coin'); changed();
}
export function hire(id) {
  const t = TEAM.find(x => x.id === id); if (stage() < 4 || S.team.includes(id) || S.money < t.price) return false;
  addMoney(-t.price, 'Fichaje: ' + t.n); S.team.push(id); changed(); return true;
}
export function practiceDone(g, d, score) {
  const first = score > (S.scores[g] || 0), k = g.split('.')[0]; if (first) S.scores[g] = score;
  S.kinds[k] = (S.kinds[k] || 0) + 1; const xp = Math.round(6 * d); addXp(xp); changed(); return { xp, record: first };
}
export { ITEMS, ITEM, MISSIONS, MISSION, CONTACTS, NODES, ACHS };
