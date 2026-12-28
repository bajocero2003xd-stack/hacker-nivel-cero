import { Shell, mountConsole } from '../shell.js';
import { HOSTS, genHost } from '../data/hosts.js';
import { S } from '../core.js';
export const INFO = { host: ['Terminal', 'Explora la máquina, encuentra el archivo objetivo y sácalo con «extraer». Cada comando deja rastro: si llega al límite, te expulsan. Puedes escribir o usar los botones.'] };
function run(x) {
  const h = x.p.h === 'gen' ? genHost(x.d) : HOSTS[x.p.h], max = h.limit + x.st.stealth * 2, got = new Set(); let used = 0, hints = 0, over = false;
  x.el.innerHTML = `<div class="gauge"><span></span><i></i></div><div class="tm"></div>`; const lab = x.el.querySelector('span'), bar = x.el.querySelector('i');
  const upd = () => { lab.textContent = `Rastreo ${Math.min(used, max)} de ${max}`; bar.style.setProperty('--p', Math.max(0, 1 - used / max)); };
  const sh = new Shell({ fs: h.fs, host: h.host, user: S.name.toLowerCase().replace(/\s+/g, ''), onRun: n => { if (over) return; used += n; upd(); if (used >= max) { over = true; x.done(false, 0, 'Rastreo completo: te han expulsado de la máquina.'); } }, cmds: {
    extraer: { d: 'sacar el archivo objetivo', f: (a, s) => { const p = s.path(a[0]), n = s.node(p), name = p.at(-1); if (!a[0] || n === undefined) { s.out('No existe ese archivo', 'err'); return 1; } if (s.text(p, n) === null) { s.out('Está cerrado. Ábrelo antes.', 'warn'); return 1; } if (!h.goal.includes(name)) { s.out('Ese no es el objetivo. El tráfico ha llamado la atención.', 'err'); return 3; } got.add(name); s.out(name + ' extraído.', 'ok'); if (got.size === h.goal.length) { over = true; x.done(true, Math.max(45, 100 - hints * 12 - Math.max(0, used - h.sol.length - 5) * 3)); } return 1; } },
    pista: { d: 'pedir una pista (baja la nota)', f: (a, s) => { hints++; s.out(h.hint, 'warn'); return 0; } }, limpiar: { d: 'limpiar la pantalla', f: (a, s) => { s.out(null); return 0; } } } });
  mountConsole(x.el.querySelector('.tm'), sh, () => ['ls', 'cd', 'cat', 'buscar', 'abrir', 'extraer', 'pista', 'ayuda'], x); sh.out(h.intro + '\nObjetivo: extraer ' + h.goal.join(', '), 'ok'); upd();
}
export default { host: run };
