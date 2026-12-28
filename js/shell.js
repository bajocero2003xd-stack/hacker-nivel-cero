// Intérprete de comandos ficticio: lo usan la Terminal y las misiones de terminal.
const isDir = n => n && typeof n === 'object' && !('$' in n);
export class Shell {
  constructor({ fs, host, user = 'anon', out, cmds = {}, onRun }) { Object.assign(this, { fs, host, user, out, cmds, onRun }); this.cwd = []; this.hist = []; this.open = new Set(); }
  get prompt() { return `${this.user}@${this.host}:/${this.cwd.join('/')}$`; }
  path(p = '') { const r = p.startsWith('/') ? [] : [...this.cwd]; for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') r.pop(); else r.push(s); } return r; }
  node(p) { let n = this.fs; for (const s of p) { if (!isDir(n) || !Object.hasOwn(n, s)) return undefined; n = n[s]; } return n; }
  names() { const n = this.node(this.cwd); return Object.keys(n).filter(k => !k.startsWith('.')).map(k => k + (isDir(n[k]) ? '/' : '')); }
  text(p, n) { const k = p.join('/'); return typeof n === 'string' ? n : this.open.has(k) ? n.$ : null; }
  run(line) {
    line = line.trim(); if (!line) return; this.out(this.prompt + ' ' + line, 'in'); this.hist.push(line);
    const [c0, ...a] = line.split(/\s+/), c = { dir: 'ls', help: 'ayuda', type: 'cat', leer: 'cat', grep: 'buscar', open: 'abrir', clear: 'limpiar', exit: 'salir' }[c0.toLowerCase()] || c0.toLowerCase(), o = this.out;
    let cost = 1;
    if (this.cmds[c]) cost = this.cmds[c].f(a, this) ?? 0;
    else if (c === 'ayuda') { cost = 0; o('ls [-a]            ver el contenido\ncd <carpeta>       entrar («cd ..» para volver)\ncat <archivo>      leer\nbuscar <texto>     buscar desde aquí\nabrir <archivo> <clave>\n' + Object.entries(this.cmds).filter(x => x[1].d).map(([k, v]) => k.padEnd(19) + v.d).join('\n')); }
    else if (c === 'ls') { const t = a.find(x => x[0] !== '-'), p = this.path(t), n = this.node(p); if (!isDir(n)) o('No es una carpeta: ' + (t || ''), 'err'); else o(Object.keys(n).filter(k => a.includes('-a') || !k.startsWith('.')).map(k => isDir(n[k]) ? k + '/' : k + (typeof n[k] === 'object' && !this.open.has([...p, k].join('/')) ? '  [cerrado]' : '')).join('\n') || '(vacío)'); }
    else if (c === 'cd') { const p = this.path(a[0] || '/'); isDir(this.node(p)) ? this.cwd = p : o('No existe esa carpeta', 'err'); }
    else if (c === 'cat') { const p = this.path(a[0]), n = this.node(p); if (!a[0]) o('Uso: cat <archivo>', 'err'); else if (n === undefined) o('No existe ese archivo', 'err'); else if (isDir(n)) o('Es una carpeta. Entra con cd.', 'err'); else { const t = this.text(p, n); t === null ? o('Archivo cerrado. Usa: abrir ' + a[0] + ' <clave>', 'warn') : o(t || '(vacío)'); } }
    else if (c === 'buscar') { const q = a.join(' ').toLowerCase(); if (!q) o('Uso: buscar <texto>', 'err'); else { const r = []; const walk = (n, p) => { for (const k in n) { if (k.startsWith('.')) continue; const pp = [...p, k]; if (isDir(n[k])) walk(n[k], pp); else { const t = this.text(pp, n[k]); if (k.toLowerCase().includes(q)) r.push(pp.join('/')); if (t) for (const l of t.split('\n')) if (l.toLowerCase().includes(q)) r.push(pp.join('/') + ': ' + l.trim()); } } }; walk(this.node(this.cwd), this.cwd); o(r.join('\n') || 'Sin resultados', r.length ? '' : 'warn'); } }
    else if (c === 'abrir') { const p = this.path(a[0]), n = this.node(p); if (!a[0]) o('Uso: abrir <archivo> <clave>', 'err'); else if (n === undefined || isDir(n)) o('No existe ese archivo', 'err'); else if (typeof n === 'string') o('Ese archivo no está cerrado. Usa cat.', 'warn'); else if (!a[1]) { cost = 0; o('Falta la clave', 'err'); } else if (a[1].toLowerCase() === n.k) { this.open.add(p.join('/')); o('Abierto.\n' + n.$, 'ok'); } else { cost = 2; o('Clave incorrecta', 'err'); } }
    else { cost = 0; o(`«${c0}» no es un comando. Escribe «ayuda».`, 'err'); }
    this.onRun?.(cost, c);
  }
}
/* Consola visual con botones de ayuda para escribir menos en el móvil. */
export function mountConsole(el, sh, chips, x = {}) {
  el.innerHTML = '<div class="term"><div class="lines" aria-live="polite"></div><div class="chips"></div><form><label><span><bdi dir="ltr"></bdi></span><input autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" aria-label="Comando"></label><button aria-label="Ejecutar">↵</button></form></div>';
  const L = el.querySelector('.lines'), ch = el.querySelector('.chips'), inp = el.querySelector('input'), pr = el.querySelector('form bdi'); let hi = -1;
  sh.out = (t, k = '') => { if (t === null) { L.innerHTML = ''; return; } const p = document.createElement('p'); p.className = k; p.textContent = t; L.append(p); while (L.children.length > 200) L.firstChild.remove(); L.scrollTop = L.scrollHeight; };
  const draw = () => {
    pr.textContent = sh.prompt; const v = inp.value, w = v.trimStart().split(/\s+/); let o;
    if (!v.includes(' ')) o = chips().filter(c => c.startsWith(v)).map(c => [c, ['ls', 'ayuda', 'pista', 'limpiar', 'salir', 'sistema', 'estado', 'hora', 'ls -a'].includes(c) ? 'run' : 'fill']);
    else { const c = w[0], last = w.at(-1); o = c === 'abrir' && w.length > 2 || c === 'buscar' ? [] : [...(c === 'cd' && sh.cwd.length ? ['../'] : []), ...sh.names()].filter(n => (c === 'cd' ? n.endsWith('/') : c === 'ls' || !n.endsWith('/')) && n.startsWith(last)).map(n => [n.replace(/\/$/, ''), c === 'abrir' ? 'arg' : 'go']); if (['cd', 'cat', 'abrir', 'extraer', 'ls', 'buscar'].includes(c)) o.push(['⌫', 'clr']); }
    ch.replaceChildren(...o.map(([t, a]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { if (a === 'run') go(t); else if (a === 'fill') { inp.value = t + ' '; if (t === 'buscar') inp.focus(); draw(); } else if (a === 'go') go(w[0] + ' ' + t); else if (a === 'arg') { inp.value = w[0] + ' ' + t + ' '; inp.focus(); draw(); } else { inp.value = ''; draw(); } }; return b; }));
  };
  const go = t => { inp.value = ''; hi = -1; sh.run(t); x.sfx?.('key'); if (el.isConnected) draw(); };
  el.querySelector('form').onsubmit = e => { e.preventDefault(); go(inp.value); }; inp.oninput = draw;
  inp.onkeydown = e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(-1, Math.min(sh.hist.length - 1, hi + (e.key === 'ArrowUp' ? 1 : -1))); inp.value = hi < 0 ? '' : sh.hist.at(-1 - hi); draw(); } if (e.key === 'Tab') { e.preventDefault(); const p = inp.value.split(' '), l = p.pop(), m = (p.length ? sh.names() : chips()).find(n => n.startsWith(l)); if (m) { inp.value = [...p, m.replace(/\/$/, '')].join(' ') + (p.length ? '' : ' '); draw(); } } };
  L.onclick = () => { if (!getSelection().toString()) inp.focus(); }; draw(); return { draw, focus: () => inp.focus() };
}
