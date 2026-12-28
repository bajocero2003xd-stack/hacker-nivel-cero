import { ITEM } from './items.js';
const A = (id, n, d, test, r = 0) => ({ id, n, d, test, r });
const own = (s, c) => s.inv.filter(i => ITEM[i]?.cat === c && i !== 'pc0').length;
export const ACHS = [
  A('m1', 'Primer encargo', 'Completa una misión', s => s.doneCount >= 1, 25), A('m10', 'Rutina nocturna', 'Completa 10 misiones', s => s.doneCount >= 10, 150),
  A('m25', 'Agenda llena', 'Completa 25 misiones', s => s.doneCount >= 25, 400), A('m50', 'Medio centenar', 'Completa 50 misiones', s => s.doneCount >= 50, 1000),
  A('m100', 'Profesional', 'Completa 100 misiones', s => s.doneCount >= 100, 3000), A('m250', 'Insomnio', 'Completa 250 misiones', s => s.doneCount >= 250, 9000),
  A('e1', 'Primeros mil', 'Gana 1.000 créditos en total', s => s.earned >= 1000, 100), A('e2', 'Cinco cifras', 'Gana 10.000 créditos en total', s => s.earned >= 10000, 500),
  A('e3', 'Imperio', 'Gana 100.000 créditos en total', s => s.earned >= 100000, 5000), A('sp', 'Cliente habitual', 'Gasta 5.000 créditos', s => s.spent >= 5000, 250),
  A('l5', 'Operador', 'Alcanza el nivel 5', s => s.level >= 5, 200), A('l10', 'Especialista', 'Alcanza el nivel 10', s => s.level >= 10, 500),
  A('l16', 'Arquitecto', 'Alcanza el nivel 16', s => s.level >= 16, 1500), A('l23', 'Leyenda', 'Alcanza el nivel 23', s => s.level >= 23, 4000),
  A('pc', 'Adiós, Cenicero', 'Compra un ordenador nuevo', s => own(s, 'pc') >= 1, 100), A('pc5', 'Raíz', 'Consigue el prototipo «Raíz»', s => s.inv.includes('pc5')),
  A('it10', 'Coleccionista', 'Ten 10 objetos', s => s.inv.length >= 11, 200), A('it25', 'Trastero de lujo', 'Ten 25 objetos', s => s.inv.length >= 26, 1500),
  A('sw', 'Caja de herramientas', 'Ten 5 programas', s => own(s, 'soft') >= 5, 500), A('rm', 'Hogar', 'Ten 6 mejoras de habitación', s => own(s, 'room') >= 6, 400),
  A('cat', 'Byte', 'Adopta al gato', s => s.inv.includes('ct1')), A('c1', 'Prólogo', 'Completa el primer capítulo', s => s.done.ch1, 50),
  A('c4', 'No deberías haberlo encontrado', 'Descubre el nombre NEXUS', s => s.done.ch4, 200), A('c8', 'Tregua', 'Trabaja con Viper', s => s.done.ch8, 600),
  A('c12', 'Nivel cero', 'Termina la primera temporada', s => s.flags.end, 5000), A('echo', 'Voz en la línea', 'Habla con Echo', s => s.flags.met_echo, 100),
  A('sec1', 'Curiosidad', 'Descubre un secreto', s => s.secrets.length >= 1), A('sec', 'Nada que ocultar', 'Descubre los seis secretos', s => s.secrets.length >= 6, 3000),
  A('rep', 'Intocable', 'Alcanza la reputación máxima', s => s.rep >= 1000, 5000), A('s1', 'Impecable', 'Consigue una calificación S', s => s.sGrades >= 1, 75),
  A('s25', 'Perfeccionista', 'Consigue 25 calificaciones S', s => s.sGrades >= 25, 2000), A('st', 'En racha', 'Encadena 10 misiones sin fallar', s => s.bestStreak >= 10, 500),
  A('dy', 'Puntual', 'Completa los tres desafíos de un día', s => s.daily.done.length >= 3, 150), A('k5', 'Todoterreno', 'Supera los cinco tipos de reto', s => ['decrypt', 'network', 'forensic', 'terminal', 'firewall'].every(k => s.kinds[k]), 200),
  A('op', 'Mientras duermes', 'Cobra 20 operaciones en segundo plano', s => s.opsDone >= 20, 600), A('tm', 'Organización propia', 'Ficha a los cuatro colaboradores', s => s.team.length >= 4, 4000),
  A('fl', 'Levantarse', 'Falla una misión y completa otra después', s => s.failed >= 1 && s.streak >= 1, 30), A('kn', 'Biblioteca andante', 'Alcanza 150 de conocimiento', s => s.know >= 150, 800),
];
