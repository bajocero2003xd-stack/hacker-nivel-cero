// Para añadir una misión basta con una entrada más: los pasos (steps) usan los minijuegos de js/games.
const D = (v, d) => ({ g: 'decrypt', v, d }), N = (v, d) => ({ g: 'network', v, d }), F = d => ({ g: 'firewall', d });
const C = (c, d) => ({ g: 'forensic', c, d }), T = (h, d) => ({ g: 'terminal', h, d });
export const CHAPTER_LEVEL = [0, 1, 1, 3, 5, 7, 9, 11, 13, 16, 19, 22, 25];
const ch = (n, name, d, client, desc, steps, goals, x = {}) => ({ id: 'ch' + n, ch: n, n: name, d, client, desc, steps, goals, type: 'Historia', req: { level: CHAPTER_LEVEL[n], flag: 'open' + n, why: 'Lee tus mensajes', ...(n > 1 ? { done: ['ch' + (n - 1)] } : {}) }, ...x });
const m = (id, n, type, d, client, desc, steps, goals, req = {}, x = {}) => ({ id, n, type, d, client, desc, steps, goals, req, ...x });

export const MISSIONS = [
  ch(1, 'Primera conexión', 1, 'Zero', 'Zero ha dejado un paquete en una máquina de prácticas. Entra, encuéntralo y sácalo.', [T('practicas', 1)], ['Explorar el sistema de prácticas', 'Extraer bienvenida.pkg'], { after: 'z2', fx: { file: 'manual' } }),
  ch(2, 'Trabajo honrado', 1, 'Marcus', 'La panadería Miga perdió la clave de su caja digital. La dueña recuerda alguna pista.', [D('master', 1)], ['Recuperar la clave de la caja'], { after: 'm2' }),
  ch(3, 'Piel de serpiente', 2, 'Marcus', 'Otra persona va detrás del mismo encargo. Llega antes que ella al nodo central.', [N('ruta', 2), D('cipher', 2)], ['Trazar la ruta', 'Leer lo que ha dejado Viper'], { after: 'v1' }),
  ch(4, '03:17', 3, 'Marcus', 'Un archivo corporativo con huecos demasiado limpios. Averigua quién lo recortó.', [C('recorte', 3)], ['Analizar la copia', 'Identificar qué se eliminó'], { after: 'x1', fx: { file: 'recorte' } }),
  ch(5, 'Eco', 4, 'Desconocido', 'Alguien repite tus propias palabras en un canal que no existe.', [D('cipher', 4), D('seq', 4)], ['Descifrar el canal', 'Completar la serie'], { after: 'e2', fx: { file: 'eco' } }),
  ch(6, 'La segunda agenda', 4, 'Echo', 'Marcus lleva dos agendas. En una apareces tú, con fecha anterior a vuestro primer mensaje.', [C('agenda', 4)], ['Comparar las dos agendas', 'Descubrir para quién trabaja'], { after: 'm4', fx: { file: 'agenda' } }),
  ch(7, 'Programa Semilla', 5, 'Echo', 'Un archivo de hace nueve años guarda los nombres de un concurso juvenil de programación.', [T('semilla', 5), D('master', 4)], ['Localizar la lista de participantes', 'Abrir el expediente 0'], { after: 'e3', fx: { file: 'semilla' } }),
  ch(8, 'Tregua', 6, 'Viper', 'El hermano de Viper cargó con un robo que no cometió. La prueba está tras una red compartida.', [N('tubos', 5), F(5)], ['Restablecer el enlace', 'Superar el cortafuegos'], { after: 'v4', fx: { file: 'dani' } }),
  ch(9, 'Zero no duerme', 7, 'Echo', 'Zero responde siempre en el mismo tiempo exacto. Entra en la máquina desde la que escribe.', [T('zero', 7), D('cipher', 6)], ['Entrar en el equipo de Zero', 'Extraer su registro'], { after: 'e5', fx: { file: 'zero' } }),
  ch(10, 'La Sala Blanca', 8, 'Viper', 'Todos los encargos pasan por una sala sin nombre. Hoy la ves por dentro.', [N('ruta', 8), F(7)], ['Alcanzar la sala', 'Anular sus defensas'], { after: 'n2', fx: { file: 'sala' } }),
  ch(11, 'Irene', 9, 'Echo', 'La fundadora de NEXUS murió hace siete años. Eso dice el informe.', [C('irene', 8), D('seq', 8)], ['Contrastar el informe', 'Reconstruir la fecha real'], { after: 'e7', fx: { file: 'irene' } }),
  ch(12, 'Nivel cero', 10, 'NEXUS', 'El núcleo del Índice. Todo lo que has aprendido, una detrás de otra.', [N('tubos', 9), T('nucleo', 9), F(9)], ['Entrar en el núcleo', 'Localizar el origen', 'Llegar al nivel cero'], { after: 'f1' }),

  m('s1', 'El servidor del abuelo', 'Encargo', 1, 'Familia Arce', 'Las recetas del abuelo están en un equipo al que nadie sabe entrar.', [T('abuelo', 1)], ['Extraer las recetas'], { done: ['ch1'] }),
  m('s2', 'Cartel torcido', 'Descifrado', 1, 'Cine Avenida', 'El panel del cine muestra las letras desplazadas y hay estreno esta noche.', [D('cipher', 1)], ['Enderezar el texto'], { done: ['ch1'] }),
  m('s3', 'Cables cruzados', 'Red', 1, 'Radio Marea', 'Alguien limpió el armario de conexiones de la emisora. A conciencia.', [N('tubos', 1)], ['Devolver la señal al aire'], { done: ['ch2'] }),
  m('s4', 'Notas filtradas', 'Investigación', 2, 'Instituto Lumen', 'Un examen circuló antes de tiempo. Hay tres sospechosos y un reloj mal puesto.', [C('notas', 2)], ['Descubrir quién filtró el examen'], { level: 2 }),
  m('s5', 'Puerta de atrás', 'Seguridad', 2, 'Gimnasio Ancla', 'El gimnasio quiere saber si su sistema de socios aguanta.', [F(2)], ['Superar el cortafuegos de pruebas'], { level: 2 }),
  m('s6', 'Pares sueltos', 'Lógica', 2, 'Relojería Sanz', 'Una máquina de precisión se ha quedado a mitad de su secuencia.', [D('seq', 2)], ['Completar las series'], { level: 2 }),
  m('s7', 'Reparto nocturno', 'Red', 3, 'Mensajería Zorzal', 'Los paquetes de datos dan un rodeo carísimo. Encuentra uno mejor.', [N('ruta', 3)], ['Trazar una ruta eficiente'], { level: 3 }),
  m('s8', 'Copia de medianoche', 'Terminal', 3, 'Clínica Vega', 'La copia automática se guarda, pero nadie sabe dónde.', [T('clinica', 3)], ['Encontrar la última copia válida'], { level: 4 }),
  m('s9', 'El becario invisible', 'Investigación', 3, 'Estudio Norte', 'Una cuenta de becario firma cambios. El estudio no tiene becarios.', [C('becario', 3)], ['Averiguar quién usa la cuenta'], { level: 4 }),
  m('s10', 'Caja fuerte de papel', 'Descifrado', 3, 'Notaría Rey', 'Un testamento digital, una clave y varias pistas en verso.', [D('master', 3)], ['Abrir el documento'], { level: 5 }),
  m('s11', 'Doble capa', 'Combinada', 4, 'Hotel Bruma', 'Las cerraduras del hotel olvidaron a sus huéspedes.', [D('cipher', 3), F(3)], ['Leer el aviso', 'Rearmar las cerraduras'], { level: 6, rep: 60 }),
  m('s12', 'Doble contabilidad', 'Investigación', 4, 'Cooperativa Olmo', 'Faltan tres mil créditos y sobran explicaciones.', [C('olmo', 4)], ['Encontrar el descuadre', 'Señalar al responsable'], { level: 6 }),
  m('s13', 'Biblioteca de Arce', 'Terminal', 4, 'Biblioteca municipal', 'Un manuscrito escaneado se archivó con otro título.', [T('biblio', 4)], ['Extraer el manuscrito'], { level: 7 }),
  m('s14', 'Marea alta', 'Red', 4, 'Puerto de Sal', 'Las boyas dejaron de hablar entre ellas en pleno temporal.', [N('tubos', 4)], ['Reconectar las boyas'], { level: 7 }),
  m('s15', 'El precio del silencio', 'Encargo especial', 5, 'Marcus', 'Marcus paga el doble y no contesta preguntas.', [N('ruta', 5), D('master', 4)], ['Llegar al archivo', 'Abrirlo sin leerlo'], { level: 9, flag: 'marcus_on' }, { pay: 1900, fx: { rel: { marcus: 1, echo: -1 }, file: 'silencio' } }),
  m('s16', 'Veneno lento', 'Encargo especial', 5, 'Viper', 'Viper quiere devolver a su dueño un trabajo que NEXUS se apropió.', [D('seq', 5), F(4)], ['Superar el filtro', 'Recuperar el original'], { level: 9, flag: 'viper_ok' }, { fx: { rel: { viper: 1 } } }),
  m('s17', 'Buzón muerto', 'Terminal', 5, 'Anónimo', 'Un buzón que nadie abre recibe un mensaje cada martes.', [T('buzon', 5)], ['Extraer el mensaje del martes'], { level: 10 }),
  m('s18', 'Turno de noche', 'Organización', 5, 'Colectivo Farola', 'El colectivo protege el alumbrado de un barrio que el ayuntamiento olvidó.', [N('tubos', 5), D('cipher', 5)], ['Encender el barrio', 'Descifrar el aviso'], { level: 10, rep: 180 }),
  m('s19', 'Auditoría hostil', 'Organización', 6, 'Colectivo Farola', 'Quieren que ataques su simulador como si los odiases.', [F(6)], ['Superar todas las capas'], { level: 12, done: ['s18'] }),
  m('s20', 'Subasta ciega', 'Combinada', 6, 'Casa Orión', 'Las pujas llegan cifradas. Una de ellas no es humana.', [D('master', 5), D('seq', 6)], ['Abrir la puja', 'Reconocer el patrón'], { level: 12 }),
  m('s21', 'La línea roja', 'Red', 6, 'Metro de Alba', 'El metro necesita desviar su señal sin parar un solo tren.', [N('ruta', 6), N('tubos', 5)], ['Calcular el desvío', 'Conectar la señal'], { level: 13 }),
  m('s22', 'Humo sin fuego', 'Investigación', 6, 'Aseguradora Tilo', 'Un almacén ardió dos veces, una de ellas solo sobre el papel.', [C('humo', 6)], ['Reconstruir la noche', 'Hallar la contradicción'], { level: 14 }),
  m('s23', 'Contrato en blanco', 'Encargo especial', 7, 'Marcus', 'Marcus quiere borrar su nombre de una lista. Te toca decidir si se lo merece.', [T('lista', 7), F(5)], ['Encontrar la lista', 'Salir limpio'], { level: 15, flag: 'marcus_on' }, { fx: { rel: { marcus: 2 } } }),
  m('s24', 'Nido', 'Organización', 7, 'Viper', 'El grupo de Viper cambia de casa esta noche. Tú llevas las llaves.', [N('ruta', 7), D('cipher', 7)], ['Abrir el camino', 'Entregar las llaves'], { level: 16, flag: 'viper_ok' }, { fx: { rel: { viper: 2 } } }),
  m('s25', 'Partida de ajedrez', 'Lógica', 7, 'Desconocido', 'Alguien te reta con series numéricas. Firma con una torre.', [D('seq', 7), D('master', 6)], ['Responder a las series', 'Dar jaque'], { level: 17 }),
  m('s26', 'Archivo de sombras', 'Organización', 8, 'Archivo Común', 'Copiar un archivo entero antes de que lo «ordenen».', [T('sombras', 8), N('tubos', 8)], ['Encontrar el índice', 'Abrir el canal de copia'], { level: 18, rep: 450 }),
  m('s27', 'Siete cerrojos', 'Seguridad', 9, 'Banco Meridiano', 'Una cámara de pruebas que nadie ha superado. Pagan por intentarlo.', [F(9)], ['Superar la cámara'], { level: 20, rep: 550 }),
  m('s28', 'La otra semilla', 'Investigación', 9, 'Echo', 'Hubo más participantes en Semilla. Alguno no quiere que lo encuentren.', [T('otra', 8), D('master', 8)], ['Seguir el rastro', 'Abrir el expediente'], { level: 21, done: ['ch7'] }, { fx: { secret: 'semilla', file: 'programa' } }),
  m('ep_pub', 'Epílogo: Portada', 'Epílogo', 9, 'El Cable', 'Todo el mundo quiere el Índice. Ayuda a publicarlo sin exponer a nadie.', [D('cipher', 9), N('ruta', 9)], ['Anonimizar los nombres', 'Distribuir las copias'], { flag: 'end_pub' }, { fx: { rep: 60 } }),
  m('ep_off', 'Epílogo: Silencio', 'Epílogo', 9, 'Viper', 'Quedan máquinas que aún preguntan por un núcleo que ya no existe.', [F(8), N('tubos', 9)], ['Desarmar los restos', 'Cerrar el último enlace'], { flag: 'end_off' }, { fx: { rep: 60 } }),
  m('ep_own', 'Epílogo: La silla', 'Epílogo', 9, 'Zero', 'La silla es tuya. Alguien está probando si sabes sentarte en ella.', [D('master', 9), F(8)], ['Cambiar las llaves', 'Rechazar el asalto'], { flag: 'end_own' }, { fx: { money: 8000 } }),
];
export const MISSION = Object.fromEntries(MISSIONS.map(x => [x.id, x]));

/* ---- encargos generados: variedad infinita con el mismo formato ---- */
const P = a => a[Math.floor(Math.random() * a.length)];
const WHO = ['Taller Bielas', 'Floristería Nube', 'Óptica Prado', 'Librería Tinta', 'Ferretería Gil', 'Radio Marea', 'Teatro Ópalo', 'Hostal Brújula', 'Imprenta Rueda', 'Acuario Coral', 'Autoescuela Norte', 'Club de Ajedrez Torre', 'Museo del Cobre', 'Bodega Umbría', 'Laboratorio Quark', 'Naviera Estela'];
const KIND = {
  decrypt: { type: 'Descifrado', t: [['master', 'Clave olvidada', 'Cambiaron la clave un viernes por la tarde. Nadie recuerda más que un par de detalles.', 'Recuperar la clave'], ['cipher', 'Texto revuelto', 'Un aviso interno llegó con las letras desplazadas y corre prisa.', 'Recuperar el texto'], ['seq', 'Serie incompleta', 'Un registro automático perdió valores. El patrón sigue ahí.', 'Completar las series']] },
  network: { type: 'Red', t: [['ruta', 'Ruta económica', 'Pagan por cada salto de su red. Quieren uno más barato, pasando por los repetidores.', 'Trazar la ruta'], ['tubos', 'Armario de cables', 'Cambiaron los muebles de sitio y también las conexiones.', 'Reconectar el circuito']] },
  forensic: { type: 'Investigación', t: [['acceso', 'Alguien miente', 'Hubo un acceso fuera de hora. Las declaraciones no encajan con el registro.', 'Encontrar la contradicción'], ['factura', 'Factura retocada', 'Una de estas facturas se modificó después de firmarse.', 'Encontrar la factura alterada'], ['ruta', 'Dispositivo prestado', 'Un equipo cambió de manos varias veces en una mañana. Falta saber quién lo tenía.', 'Seguir el dispositivo']] },
  terminal: { type: 'Terminal', t: [['gen', 'Archivo perdido', 'El documento está en la máquina, cerrado. La clave también, si sabes mirar.', 'Extraer el documento']] },
  firewall: { type: 'Seguridad', t: [['fw', 'Prueba de resistencia', 'Han montado un cortafuegos de prácticas y quieren saber cuánto aguanta.', 'Superar todas las capas']] },
};
export function makeContract(level, id, daily = false) {
  const d = Math.max(1, Math.min(10, Math.round(level / 2.4 + (Math.random() * 2 - 0.8)) + (daily ? 1 : 0)));
  const keys = Object.keys(KIND), n = d >= 5 && Math.random() < 0.35 ? 2 : 1, steps = [], goals = []; let first, k;
  for (let i = 0; i < n; i++) {
    k = P(keys.filter(x => x !== k)); const t = P(KIND[k].t); first ??= [KIND[k].type, t]; goals.push(t[3]);
    const dd = Math.max(1, d - i); steps.push(k === 'forensic' ? { g: k, c: 'gen:' + t[0], d: dd } : k === 'terminal' ? { g: k, h: 'gen', d: dd } : { g: k, v: t[0], d: dd });
  }
  return { id, n: first[1][1], type: daily ? 'Desafío diario' : n > 1 ? 'Combinada' : first[0], d, client: P(WHO), desc: first[1][2], steps, goals, req: {}, contract: !daily, daily, pay: Math.round(75 * Math.pow(d, 1.5) * (daily ? 1.5 : 1) * (n > 1 ? 1.35 : 1)), xp: Math.round(55 * Math.pow(d, 1.45) * (daily ? 1.5 : 1) * (n > 1 ? 1.35 : 1)) };
}
