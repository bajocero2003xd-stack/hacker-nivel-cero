import { CASES, genCase } from '../data/cases.js';
export const INFO = { case: ['Análisis forense', 'Lee los documentos, relaciónalos y contesta. Solo puedes equivocarte una vez.'] };
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function run(x) {
  const c = x.p.c.startsWith('gen:') ? genCase(x.p.c.slice(4), x.d) : CASES[x.p.c]; let doc = 0, q = 0, miss = 0, msg = '', hints = Math.min(4, Math.floor(x.st.screen / 2)), mark = -1; const seen = new Set([0]), marks = new Set();
  const draw = () => {
    const Q = c.qs[q]; x.el.innerHTML = `<div class="tabs" role="tablist">${c.docs.map((d, i) => `<button role="tab" data-d="${i}" aria-selected="${i === doc}" class="${mark === i ? 'hint' : ''}">${d[0]}</button>`).join('')}</div>
    <pre class="doc" data-doc>${esc(c.docs[doc][1]).split('\n').map((l, i) => `<span data-n="${i}" class="${marks.has(doc + ':' + i) ? 'mk' : ''}">${l || ' '}</span>`).join('')}</pre>
    <div class="ask"><p class="dim">Pregunta ${q + 1} de ${c.qs.length} · toca una línea para subrayarla</p><h4>${Q[0]}</h4><div class="opts">${Q[1].map((o, i) => `<button class="btn" data-o="${i}">${esc(o)}</button>`).join('')}</div>
    ${hints ? `<button class="btn quiet" data-h>Señalar el documento clave (${hints})</button>` : ''}<p class="msg">${msg}</p></div>`;
  }; draw();
  x.el.onclick = e => {
    const d = e.target.closest('[data-d]'), o = e.target.closest('[data-o]'), n = e.target.closest('[data-n]');
    if (d) { doc = +d.dataset.d; seen.add(doc); const sc = x.el.querySelector('.tabs').scrollLeft; draw(); x.el.querySelector('.tabs').scrollLeft = sc; }
    else if (n) { const k = doc + ':' + n.dataset.n; marks.has(k) ? marks.delete(k) : marks.add(k); n.classList.toggle('mk'); }
    else if (e.target.closest('[data-h]')) { hints--; mark = c.qs[q][3]; msg = 'Mira en ' + c.docs[mark][0]; draw(); }
    else if (o) { if (+o.dataset.o === c.qs[q][2]) { x.sfx('ok'); msg = 'Encaja con las pruebas.'; mark = -1; if (++q >= c.qs.length) return x.done(true, 100 - miss * 35); } else { x.sfx('err'); if (++miss > 1) return x.done(false, 0, 'Demasiadas conclusiones sin pruebas.'); msg = 'No encaja. Otro error y el caso se cierra.'; } draw(); }
  };
}
export default { case: run };
