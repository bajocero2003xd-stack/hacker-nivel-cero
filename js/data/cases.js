// Casos forenses: docs = documentos, qs = preguntas; a = respuesta correcta, e = documento con la prueba.
export const CASES = {
  recorte: { docs: [
    ['informe_v7.txt', 'PROYECTO: Reparto de encargos\nVersión 7 · 212 líneas\nAutor: M. Salas\n\n§3 Los candidatos se evalúan por [——————].\n§4 El pago lo realiza [——————] mediante un intermediario.\n\nPie: copia para archivo.'],
    ['informe_v6.txt', 'PROYECTO: Reparto de encargos\nVersión 6 · 219 líneas\nAutor: M. Salas\n\n§3 Los candidatos se evalúan por su forma de resolver, no por el resultado.\n§4 El pago lo realiza N—XUS mediante un intermediario.'],
    ['cambios.log', '02:58  msalas   cierra sesión\n03:11  mantenim. abre informe_v6\n03:17  mantenim. guarda informe_v7 (−7 líneas)\n03:18  mantenim. cierra sesión'],
    ['personal.txt', 'M. Salas ....... redacción\nR. Otero ....... sistemas, de baja desde marzo\nCuenta «mantenim.» ... asignada a R. Otero']],
    qs: [['¿Cuántas líneas desaparecieron?', ['3', '7', '12', '19'], 1, 2], ['¿Quién figura como dueño de la cuenta que recortó el informe?', ['M. Salas', 'Marcus', 'R. Otero', 'Nadie'], 2, 3], ['¿Por qué es sospechoso?', ['Salas borró su propio texto', 'Otero estaba de baja: alguien usó su cuenta', 'El informe nunca existió', 'La hora del registro es imposible'], 1, 3], ['¿Qué palabra intentaban ocultar?', ['NORTE', 'NODOS', 'NEXUS', 'ÍNDICE'], 2, 1]] },
  agenda: { docs: [
    ['agenda_A.txt', 'AGENDA · la que enseña\nlun 4   Panadería Miga — clave de caja\nmié 6   Contactar con candidato nuevo\nvie 8   Comida con Vera (cancelada)'],
    ['agenda_B.txt', 'AGENDA · la otra\nvie 1   Recibo ficha del candidato 0. Ya elegido.\nlun 4   Prueba 1: panadería\njue 14  Prueba 2: carrera con V.\nmar 26  Prueba 3: informe recortado'],
    ['cobros.csv', 'fecha;concepto;importe\n01;anticipo N.;2000\n05;prueba 1 superada;500\n15;prueba 2 superada;500\n27;prueba 3 superada;900'],
    ['borrador.txt', 'No enviado.\n«Quiero dejarlo. El último chico acabó en la cárcel por mi culpa y ni siquiera sabía para quién trabajaba. — M.»']],
    qs: [['¿Cuándo recibió Marcus tu ficha?', ['El lunes 4', 'El viernes 1, antes de escribirte', 'El miércoles 6', 'El martes 26'], 1, 1], ['¿Qué eran en realidad tus encargos?', ['Favores a clientes', 'Pruebas de selección', 'Errores de agenda', 'Trabajos de Viper'], 1, 1], ['¿Cuánto cobró en total por ti?', ['1.900', '2.900', '3.900', '4.400'], 2, 2], ['¿Qué revela el borrador?', ['Que Marcus dirige NEXUS', 'Que se arrepiente', 'Que Viper miente', 'Que quiere más dinero'], 1, 3]] },
  irene: { docs: [
    ['informe_defuncion.txt', 'Irene Vidal · fundadora\nFallecida el 12 de octubre en accidente de barco.\nTestigo único: S. Corvo, director adjunto.\nFirmado el 11 de octubre.'],
    ['puerto.log', '12 oct  Puerto de Sal cerrado por temporal.\n        Ninguna salida autorizada.\n13 oct  Reapertura.'],
    ['nominas.csv', 'oct;S. Corvo;director adjunto\nnov;S. Corvo;DIRECTOR\nnov;I. Vidal;baja\ndic;E. C. Ohana;asesora externa'],
    ['correo_E.txt', 'De: E. C. Ohana\n«Mi programa aprende de cómo hablo. Le he puesto Zero, porque es donde empieza todo. Cuidadlo. Encontrará a quien yo no pude avisar.»'],
    ['entrevista.txt', 'Revista Faro, hace 10 años.\nIRENE VIDAL: «Mi primer programa se llamaba Zero. Aprendía de cómo hablo.»']],
    qs: [['¿Qué falla en la firma del informe?', ['No tiene firma', 'Se firmó un día antes del accidente', 'Lo firmó Irene', 'Está fechado en noviembre'], 1, 0], ['¿Pudo zarpar un barco aquel día?', ['Sí, por la noche', 'Sí, con permiso', 'No, el puerto estaba cerrado', 'No consta'], 2, 1], ['¿Quién salió ganando?', ['S. Corvo', 'E. C. Ohana', 'Marcus', 'Nadie'], 0, 2], ['¿Quién es E. C. Ohana?', ['La hermana de Viper', 'Una testigo', 'Irene Vidal: ECHO', 'El director'], 2, 3]] },
  notas: { docs: [
    ['impresora.log', '08:05  examen_final.pdf  usuario: profesora_ruiz\n08:41  examen_final.pdf  usuario: aula_3\n09:30  menu_comedor.pdf  usuario: conserjeria'],
    ['aula3.txt', 'Reserva del aula 3\n07:30–08:00  Club de debate (Hugo)\n08:00–09:00  Refuerzo (Carla)\n09:00–10:00  Teatro (Iván)'],
    ['aviso.txt', 'El reloj de la impresora va 50 minutos ADELANTADO.\nMantenimiento lo corregirá el jueves.']],
    qs: [['¿Desde dónde se imprimió la copia filtrada?', ['Despacho de Ruiz', 'Aula 3', 'Conserjería', 'Biblioteca'], 1, 0], ['¿A qué hora real se imprimió?', ['07:51', '08:41', '09:31', '08:05'], 0, 2], ['¿Quién estaba en el aula?', ['Carla', 'Iván', 'La profesora Ruiz', 'Hugo'], 3, 1]] },
  becario: { docs: [
    ['cambios.txt', 'becario01  mar 19:12  desde equipo E-04\nbecario01  jue 19:20  desde equipo E-04\nbecario01  vie 11:05  desde equipo E-02'],
    ['equipos.txt', 'E-02  sala común (uso libre)\nE-04  despacho de Pilar\nE-07  portátil de Tomás'],
    ['fichajes.txt', 'mar  Pilar sale 17:00 · Tomás sale 19:40 · Nuria sale 18:00\njue  Pilar sale 17:05 · Tomás sale 19:35 · Nuria sale 19:30\nvie  Pilar no viene · Tomás entra 9:00 · Nuria entra 12:00'],
    ['chat.txt', 'Tomás: Pilar, ¿me dejas la llave de tu despacho? El mío no tiene calefacción.\nPilar: Claro, te la quedas esta semana.']],
    qs: [['¿Desde qué despacho se hicieron los cambios nocturnos?', ['El de Tomás', 'El de Pilar', 'La sala común', 'Fuera del estudio'], 1, 1], ['¿Quién estaba presente en los tres momentos?', ['Pilar', 'Nuria', 'Tomás', 'Nadie'], 2, 2], ['¿Cómo pudo entrar?', ['Forzó la puerta', 'Pilar le prestó la llave', 'Con la cuenta de Nuria', 'Por conexión remota'], 1, 3]] },
  olmo: { docs: [
    ['libro_oficial.csv', 'enero;ingresos;18.400\nenero;gastos;15.200\nfebrero;ingresos;19.100\nfebrero;gastos;18.700'],
    ['banco.csv', 'enero;entradas;18.400;salidas;15.200\nfebrero;entradas;19.100;salidas;15.700\nfebrero;transferencia manual;3.000'],
    ['facturas_feb.txt', 'Semillas ...... 6.200\nTransporte .... 5.100\nSalarios ...... 4.400\nMaquinaria .... 3.000 (sin albarán)'],
    ['permisos.txt', 'Transferencias manuales: solo tesorería (Amparo) y presidencia (Gil).\nGil: vacaciones todo febrero, sin acceso remoto.']],
    qs: [['¿En qué mes está el descuadre?', ['Enero', 'Febrero', 'En ambos', 'En ninguno'], 1, 1], ['¿Qué factura es falsa?', ['Semillas', 'Transporte', 'Salarios', 'Maquinaria'], 3, 2], ['¿Quién pudo hacer la transferencia?', ['Gil', 'Amparo', 'Cualquiera', 'El banco'], 1, 3]] },
  humo: { docs: [
    ['parte_1.txt', 'Primer incendio · 3 de mayo · 22:40\nAlmacén Este. Daños leves.\nInventario destruido: 12 palés de tela.'],
    ['parte_2.txt', 'Segundo incendio · 19 de mayo · 02:15\nAlmacén Este. Pérdida total.\nInventario destruido: 40 palés de tela.\nLlamada de aviso: 02:05'],
    ['stock.csv', '2 may;40 palés\n4 may;28 palés\n10 may;salida;25 palés;a Almacén Oeste\n18 may;3 palés'],
    ['bomberos.log', '3 may 22:52  salida a Almacén Este\n19 may 02:31  salida a Almacén Este'],
    ['contratos.txt', 'Póliza ampliada el 9 de mayo a petición de D. Robles, gerente.\nCubre 40 palés.']],
    qs: [['¿Cuántos palés quedaban antes del segundo incendio?', ['40', '28', '15', '3'], 3, 2], ['¿Qué tiene de extraño la llamada?', ['No hubo llamada', 'Es anterior al incendio', 'La hizo un bombero', 'Llegó al día siguiente'], 1, 1], ['¿Adónde fue la mercancía?', ['Se quemó', 'Se vendió', 'Al Almacén Oeste', 'Nunca existió'], 2, 2], ['¿Quién preparó el cobro?', ['El vigilante', 'D. Robles', 'Los bomberos', 'El transportista'], 1, 4]] },
};
/* ---- casos generados ---- */
const R = n => Math.floor(Math.random() * n), sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const NM = ['Alba', 'Bruno', 'Celia', 'Darío', 'Elsa', 'Fermín', 'Greta', 'Hugo', 'Inés', 'Joel', 'Katia', 'Leo', 'Marta', 'Nico'];
const hm = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
export function genCase(kind, d) {
  const n = Math.min(4 + Math.floor(d / 4), 6), ppl = sh(NM).slice(0, n);
  if (kind === 'acceso') {
    const liar = R(n), rooms = sh(['archivo', 'recepción', 'laboratorio', 'almacén', 'cocina', 'garaje']).slice(0, 4), logs = [], st = []; let bad;
    ppl.forEach((p, i) => {
      const a = 1080 + R(60), b = a + 40 + R(60), room = rooms[R(4)]; logs.push([a, `${hm(a)}  ${p} entra en ${room}`], [b, `${hm(b)}  ${p} sale de ${room}`]);
      if (i === liar) { const other = rooms[(rooms.indexOf(room) + 1 + R(3)) % 4]; bad = [room, b]; st.push(`${p}: «Entré en ${other} a las ${hm(a)}${d > 4 ? ` y estuve ${b - a} minutos` : ` y salí a las ${hm(b)}`}.»`); }
      else st.push(`${p}: «Entré en ${room} a las ${hm(a)}${d > 4 ? ` y estuve ${b - a} minutos` : ` y salí a las ${hm(b)}`}.»`);
    });
    const ro = sh(rooms), o = sh(ppl);
    return { docs: [['accesos.log', logs.sort((x, y) => x[0] - y[0]).map(x => x[1]).join('\n')], ['declaraciones.txt', sh(st).join('\n')]], qs: [['¿Quién miente?', o, o.indexOf(ppl[liar]), 1], ['¿Dónde estuvo en realidad?', ro, ro.indexOf(bad[0]), 0]] };
  }
  if (kind === 'factura') {
    const k = 3 + (d > 5), bad = R(k), off = (1 + R(4)) * 10, inv = Array.from({ length: k }, (_, i) => { const l = sh(['Cableado', 'Licencias', 'Montaje', 'Transporte', 'Baterías', 'Soporte']).slice(0, 3 + (d > 3)).map(x => [x, 40 + R(d > 6 ? 90 : 40) * 5]); const s = l.reduce((a, x) => a + x[1], 0); return { id: 'F-' + (201 + i * 7), l, s, t: i === bad ? s + off : s }; });
    const a = inv.map(x => x.id), amt = sh([off, off + 10, off + 25, off + 50]);
    return { docs: inv.map(x => [x.id + '.txt', `FACTURA ${x.id}\n\n${x.l.map(y => y[0].padEnd(14, '.') + ' ' + y[1]).join('\n')}\n\nTOTAL ........ ${x.t}`]), qs: [['¿Qué factura está retocada?', a, bad, bad], ['¿Cuánto añadieron?', amt.map(String), amt.indexOf(off), bad]] };
  }
  const hops = 3 + Math.floor(d / 3), seq = []; let last = -1; for (let i = 0; i <= hops; i++) { let x; do x = R(n); while (x === last); seq.push(last = x); }
  const tm = [540]; for (let i = 0; i < hops; i++) tm.push(tm[i] + 11 + R(20)); const q = 1 + R(hops - 1), ask = tm[q] + 5;
  const notes = seq.slice(1).map((x, i) => `${hm(tm[i + 1])}  ${ppl[seq[i]]} entrega el equipo a ${ppl[x]}`), o = sh(ppl), o2 = sh(ppl);
  return { docs: [['entregas.txt', `09:00  ${ppl[seq[0]]} recoge el equipo\n(las notas se cayeron y están desordenadas)\n\n` + sh(notes).join('\n')], ['incidente.txt', `El archivo se borró a las ${hm(ask)}, desde el equipo compartido.\nQuien lo tenía en ese momento es responsable.`]], qs: [['¿Quién tenía el equipo cuando se borró el archivo?', o, o.indexOf(ppl[seq[q]]), 0], ['¿Quién lo tenía al final?', o2, o2.indexOf(ppl[seq.at(-1)]), 0]] };
}
