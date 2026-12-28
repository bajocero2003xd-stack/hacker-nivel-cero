import { S } from './core.js';
export function applyLook() { const r = document.documentElement; r.dataset.theme = S.theme; r.classList.toggle('nofx', !S.set.fx); r.classList.toggle('big', S.set.big); }
