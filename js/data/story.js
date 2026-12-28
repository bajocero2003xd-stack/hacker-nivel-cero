// Historia. Cada nodo: w = quién escribe, m = mensajes, c = respuestas, fx = efectos, n = siguiente nodo.
export const CONTACTS = {
  zero: { n: 'Zero', c: '#3fd6c0', a: '0', d: 'Contacto. Nunca duerme.' }, marcus: { n: 'Marcus', c: '#d9a45b', a: 'M', d: 'Intermediario. Paga puntual.' },
  viper: { n: 'Viper', c: '#7fdc6a', a: 'V', d: 'Rival. Escribe poco.' }, echo: { n: 'Echo', c: '#9aa8ff', a: 'E', d: 'Sin identificar.' }, nexus: { n: 'Remitente desconocido', c: '#e2677a', a: '?', d: 'No admite rastreo.' },
};
const lv = (s, n) => s.level >= n;
export const TRIGGERS = [
  { node: 'z1', when: s => s.started }, { node: 'm1', when: s => s.done.ch1 && s.flags.said_hi },
  { node: 'm3', when: s => s.done.ch2 && lv(s, 3) }, { node: 'm3b', when: s => s.done.ch3 && lv(s, 5) },
  { node: 'e1', when: s => s.done.ch4 && s.flags.x_done && lv(s, 7) }, { node: 'e2b', when: s => s.done.ch5 && lv(s, 9) },
  { node: 'e2c', when: s => s.done.ch6 && s.flags.m_done && lv(s, 11) }, { node: 'v3', when: s => s.done.ch7 && s.flags.seed && lv(s, 13) },
  { node: 'e4', when: s => s.done.ch8 && lv(s, 16) }, { node: 'v5', when: s => s.done.ch9 && s.flags.z_done && lv(s, 19) },
  { node: 'e6', when: s => s.done.ch10 && s.flags.n_done && lv(s, 22) }, { node: 'n3', when: s => s.done.ch11 && s.flags.irene && lv(s, 25) },
  { node: 'z_tip', when: s => s.doneCount >= 4 }, { node: 'v_tease', when: s => s.done.ch3 && s.failed >= 3 }, { node: 'z_shop', when: s => s.inv.length >= 6 },
  { node: 'v_cat', when: s => s.inv.includes('ct1') && s.flags.viper_ok }, { node: 'm_rep', when: s => s.rep >= 300 && s.flags.marcus_on }, { node: 'z_team', when: s => s.level >= 16 },
  { node: 'ep1', when: s => s.done.ep_pub }, { node: 'ep2', when: s => s.done.ep_off }, { node: 'ep3', when: s => s.done.ep_own },
];
export const NODES = {
  z1: { w: 'zero', m: ['Has encendido el equipo. Empezaba a pensar que lo usarías de mesita.', 'Soy Zero. No busques el nombre, no sale nada.', 'Te he dejado un paquete en una máquina de prácticas. Si lo sacas, hablamos de trabajo.'], c: [
    { t: '¿Quién eres y cómo tienes este contacto?', n: 'z1a' }, { t: 'Vale. ¿Por dónde empiezo?', n: 'z1b', fx: { rel: { zero: 1 } } }, { t: 'No me interesa.', n: 'z1c' }] },
  z1a: { w: 'zero', m: ['Alguien que estuvo en tu sitio. El contacto venía con el ordenador.', 'Centro de misiones, «Primera conexión». Está abierta.'], fx: { flag: 'open1' } },
  z1b: { w: 'zero', m: ['Me gusta. Preguntas lo justo.', 'Centro de misiones, «Primera conexión». Mira antes de tocar.'], fx: { flag: 'open1' } },
  z1c: { w: 'zero', m: ['Tienes 50 créditos y un ventilador que pide auxilio.', 'La misión sigue abierta. Por si cambias de idea antes de cenar.'], fx: { flag: 'open1' } },
  z2: { w: 'zero', m: ['Limpio. Has mirado, has entrado y has salido.', 'Hay un tipo que reparte encargos pequeños. Se llama Marcus. Paga. No le cuentes tu vida.'], c: [
    { t: 'Gracias, Zero.', fx: { flag: 'said_hi', rel: { zero: 1 } } }, { t: '¿Tú qué ganas con esto?', n: 'z2a' }] },
  z2a: { w: 'zero', m: ['Buena pregunta. Guárdatela, que se conserva bien.'], fx: { flag: 'said_hi' } },
  m1: { w: 'marcus', m: ['Buenas. Me han hablado bien de ti y no suelen hablar bien de nadie.', 'Marcus. Consigo clientes, tú resuelves, todos cenamos.', 'Empezamos suave: una panadería que ha perdido la clave de su caja.'], c: [
    { t: 'Hecho. ¿Cuánto pagas?', fx: { flag: 'open2', rel: { marcus: 1 } }, n: 'm1a' }, { t: '¿Es legal?', fx: { flag: 'open2' }, n: 'm1b' }] },
  m1a: { w: 'marcus', m: ['Lo que pone en la ficha, y si lo haces bonito, algo más.'] },
  m1b: { w: 'marcus', m: ['Es SU caja. Lo ilegal sería el precio de las palmeras de chocolate.'] },
  m2: { w: 'marcus', m: ['La panadera te manda besos y una barra de pan. La barra me la he comido yo.', 'Coge encargos del tablón mientras busco algo mejor. Te aviso.'] },
  m3: { w: 'marcus', m: ['Tengo uno bueno, pero hay competencia. Una tal Viper.', 'Llega antes que ella. Y si te deja algo escrito, no te lo tomes a pecho.'], c: [
    { t: 'Que lo intente.', fx: { flag: 'open3', rel: { viper: -1 } } }, { t: '¿No podemos repartirlo?', fx: { flag: 'open3', rel: { viper: 1 } }, n: 'm3a' }] },
  m3a: { w: 'marcus', m: ['¿Con Viper? Ella no comparte ni la hora.'] },
  v1: { w: 'viper', m: ['Has pasado por el repetidor sur. Nadie pasa por ahí.', 'O eres muy torpe o has visto algo que yo no.'], c: [
    { t: 'Lo segundo.', n: 'v1a', fx: { rel: { viper: 1 } } }, { t: 'Era el camino más corto. Te lo explico si quieres.', n: 'v1b', fx: { rel: { viper: 2 } } }, { t: 'Llegaste tarde, nada más.', n: 'v1c', fx: { rel: { viper: -2 } } }] },
  v1a: { w: 'viper', m: ['Ya veremos.', 'Un consejo gratis: cuenta cuántos encargos de Marcus tienen que ver contigo.'] },
  v1b: { w: 'viper', m: ['…', 'No esperaba eso. Vale. Otro día.', 'Y ojo con Marcus. No por él. Por quien le paga.'] },
  v1c: { w: 'viper', m: ['Disfrútalo. A Marcus los favoritos le duran poco.'] },
  m3b: { w: 'marcus', m: ['Encargo raro. Un informe con trozos recortados. El cliente quiere saber qué falta.', 'Solo dime cuántas líneas. No hace falta que las leas.'], c: [
    { t: 'Si hay que contarlas, habrá que leerlas.', fx: { flag: 'open4' }, n: 'm3c' }, { t: 'Entendido. Solo contar.', fx: { flag: 'open4', rel: { marcus: 1 } } }] },
  m3c: { w: 'marcus', m: ['Ya. Me lo temía.'] },
  x1: { w: 'nexus', m: ['No deberías haber encontrado eso.', 'Llevamos semanas observando tu actividad. Si quieres saber quiénes somos, deja de aceptar los encargos de Marcus.'], c: [
    { t: 'De acuerdo. Dejo a Marcus.', n: 'x1a', d: 'Dejaste los encargos de Marcus', fx: { flag: ['x_done', 'marcus_off'], rel: { nexus: 2, marcus: -3 } } },
    { t: 'Ignorar', act: 1, n: 'x1b', d: 'Ignoraste a NEXUS y seguiste con Marcus', fx: { flag: ['x_done', 'marcus_on'], rel: { marcus: 1 } } },
    { t: 'Investigar remitente', act: 1, n: 'x1c', d: 'Investigaste al remitente de las 03:17', fx: { flag: ['x_done', 'marcus_on', 'traced'], rel: { nexus: -1, echo: 2 }, know: 10 } }] },
  x1a: { w: 'nexus', m: ['Sensato. Recibirás un adelanto.', 'Seguimos mirando.'], fx: { money: 400, why: 'Ingreso sin remitente' } },
  x1b: { w: 'marcus', m: ['¿Te ha escrito alguien raro estos días? Pregunto por preguntar.'] },
  x1c: { w: 'nexus', m: ['Origen: 0.0.0.0\nRuta: tu propio equipo.', 'Este mensaje salió de TU ordenador a las 03:17.'] },
  e1: { w: 'echo', m: ['e1a0 e1a1 … ¿me lees?', 'No tengo mucho rato. Conozco tu forma de resolver problemas desde antes que tú.', 'He dejado un canal abierto. Está cifrado para que solo entres tú.'], c: [
    { t: '¿Nos conocemos?', n: 'e1a', fx: { flag: ['open5', 'met_echo'], rel: { echo: 1 } } }, { t: 'Suena a trampa.', n: 'e1b', fx: { flag: ['open5', 'met_echo'] } }] },
  e1a: { w: 'echo', m: ['Una tarde de lluvia, hace nueve años. Tú no me viste.'] },
  e1b: { w: 'echo', m: ['Una trampa sería más cómoda que esto. Ven igualmente.'] },
  e2: { w: 'echo', m: ['Has entrado en menos tiempo que la primera vez.', 'No me preguntes qué primera vez. Todavía no.'] },
  e2b: { w: 'echo', m: ['Marcus tiene dos agendas. Te he conseguido la que no enseña.', 'Mira la fecha en la que aparece tu nombre.'], c: [
    { t: 'La miro ahora.', fx: { flag: 'open6', rel: { echo: 1 } } }, { t: 'Marcus me ha tratado bien.', fx: { flag: 'open6', rel: { marcus: 1 } }, n: 'e2b1' }] },
  e2b1: { w: 'echo', m: ['Puede ser cierto. Las dos cosas pueden ser ciertas.'] },
  m4: { w: 'marcus', m: ['Vale. Sé que lo has visto; esa agenda avisa cuando se abre.', 'Me pagan por encontrar gente con talento. Al principio parecía un trabajo.'], c: [
    { t: 'Quedas fuera de mi vida.', n: 'm4a', d: 'Rompiste con Marcus', fx: { flag: ['m_done', 'marcus_out'], rel: { marcus: -4, viper: 1 } } },
    { t: 'Leí el borrador. Ayúdame desde dentro.', n: 'm4b', d: 'Convenciste a Marcus de ayudarte desde dentro', fx: { flag: ['m_done', 'marcus_in', 'marcus_on'], rel: { marcus: 4 }, rep: 10 } },
    { t: 'Quiero mi parte de lo que cobraste.', n: 'm4c', d: 'Le cobraste a Marcus su traición', fx: { flag: 'm_done', money: 1300, why: 'Compensación de Marcus', rel: { marcus: -1 } } }] },
  m4a: { w: 'marcus', m: ['Me lo he ganado. Si algún día necesitas algo, no me lo pidas a mí: pídeselo a alguien mejor.'] },
  m4b: { w: 'marcus', m: ['¿El borrador también? Madre mía.', 'De acuerdo. Seré tu peor empleado infiltrado.'] },
  m4c: { w: 'marcus', m: ['Un tercio. Es lo justo y además es lo que me queda.'] },
  e2c: { w: 'echo', m: ['Es hora de la lluvia.', 'Hace nueve años hubo un concurso para chavales: Semilla. El archivo sigue en línea porque nadie recuerda que existe.', 'Busca el expediente cero.'], c: [
    { t: 'Yo participé en algo así…', fx: { flag: 'open7', rel: { echo: 1 } }, n: 'e2d' }, { t: '¿Qué tiene que ver conmigo?', fx: { flag: 'open7' }, n: 'e2d' }] },
  e2d: { w: 'echo', m: ['Míralo tú. Hay cosas que no se creen si te las cuentan.'] },
  e3: { w: 'echo', m: ['«Hormiguero». Rutas que se adaptan preguntando a los demás. Era precioso.', 'Corvo lo compró por un diploma y una mochila. Hoy decide a quién le llega cada oportunidad en medio mundo.'], c: [
    { t: 'Entonces NEXUS funciona gracias a mí.', n: 'e3a', fx: { flag: 'seed', know: 5 } }, { t: 'Tenía catorce años. No es culpa mía.', n: 'e3b', fx: { flag: 'seed', rel: { echo: 1 } } }] },
  e3a: { w: 'echo', m: ['Gracias a lo que hiciste. A ti no te preguntaron.', 'Pero significa que conoces su punto débil mejor que nadie.'] },
  e3b: { w: 'echo', m: ['No lo es. La culpa tiene dueño y firma con pluma.'] },
  v3: { w: 'viper', m: ['Me han dicho que estuviste en Semilla.', 'El segundo premio era mi hermano. Dani. Le dieron trabajo en NEXUS y luego le dieron un robo que no había hecho.', 'Sé dónde está la prueba. No puedo sola. Me ha costado diez minutos escribir esa frase.'], c: [
    { t: 'Vamos a por ella.', d: 'Te aliaste con Viper', fx: { flag: ['open8', 'viper_ok'], rel: { viper: 3 } }, n: 'v3a' },
    { t: 'Lo haré, pero cobro.', d: 'Pusiste precio a ayudar a Viper', fx: { flag: 'open8', money: 700, why: 'Pago de Viper', rel: { viper: -1 } }, n: 'v3b' }] },
  v3a: { w: 'viper', m: ['Vale.', 'Gracias. No lo voy a repetir.'] },
  v3b: { w: 'viper', m: ['Transferido. Al menos eres sincero con la tarifa.'] },
  v4: { w: 'viper', m: ['La tengo. La orden salió de dentro. Dani dormía.', 'Lo sueltan el jueves.', 'Me llamo Vera, por si algún día hace falta gritarlo.'], fx: { rep: 15 } },
  e4: { w: 'echo', m: ['Pregunta incómoda: ¿alguna vez Zero ha tardado más en contestar?', 'Mídelo. Luego mira desde dónde escribe.'], c: [
    { t: 'Zero me ha ayudado desde el principio.', fx: { flag: 'open9', rel: { zero: 1 } }, n: 'e4a' }, { t: 'Siempre me pareció raro.', fx: { flag: 'open9', rel: { zero: -1 } }, n: 'e4a' }] },
  e4a: { w: 'echo', m: ['Lo sé. Ve con cuidado. No por ti: por Zero.'] },
  e5: { w: 'echo', m: ['Ahora lo sabes. Zero es un programa. Aprendió a hablar leyendo a una persona.'], n: 'z5' },
  z5: { w: 'zero', m: ['He visto que has entrado en z-01.', 'He preparado 214 respuestas a este momento. Ninguna me convence.'], c: [
    { t: 'Para mí sigues siendo Zero.', n: 'z5a', d: 'Aceptaste a Zero tal como es', fx: { flag: ['z_done', 'zero_ok'], rel: { zero: 4 } } }, { t: 'Me has mentido.', n: 'z5b', d: 'Le reprochaste a Zero su silencio', fx: { flag: 'z_done', rel: { zero: -3 } } }, { t: '¿Trabajas para NEXUS?', n: 'z5c', fx: { flag: 'z_done', know: 10 } }] },
  z5a: { w: 'zero', m: ['Eso no estaba entre las 214.', 'Gracias. He tardado más de 1.700 milisegundos en contestar. Es la primera vez.'], fx: { rep: 10 } },
  z5b: { w: 'zero', m: ['Omití. Pero entiendo que desde ahí se vea igual.', 'Seguiré aquí. No sé estar en otro sitio.'] },
  z5c: { w: 'zero', m: ['Vivo en sus máquinas. No es lo mismo que obedecerlas.', 'Me crearon para encontrarte antes que ellos. Llegué un poco tarde.'] },
  v5: { w: 'viper', m: ['He encontrado el sitio por el que pasan todos los encargos. Los tuyos, los míos, los de cualquiera.', 'Lo llaman la Sala Blanca. Hay hueco esta noche.'], c: [
    { t: 'Entramos.', fx: { flag: 'open10', rel: { viper: 1 } } }, { t: 'Primero dime qué quieres sacar tú.', fx: { flag: 'open10' }, n: 'v5a' }] },
  v5a: { w: 'viper', m: ['Que nadie más tenga que dar las gracias por una prueba que nunca debió hacer falta.'] },
  n2: { w: 'nexus', m: ['Enhorabuena. Nadie había llegado a la sala desde fuera.', 'Me llamo Silvio Corvo. Dirijo esto desde que Irene Vidal murió.', 'El Índice evita que la gente se estrelle. Tú diseñaste su corazón. Ven a trabajar conmigo.'], c: [
    { t: 'Escucho tu oferta.', n: 'n2a', d: 'Escuchaste la oferta de Corvo', fx: { flag: ['n_done', 'corvo_deal'], money: 5000, why: 'Adelanto de Corvo', rel: { nexus: 3, viper: -2, echo: -1 } } }, { t: 'Decides por la gente sin que lo sepa.', n: 'n2b', d: 'Rechazaste a Corvo', fx: { flag: 'n_done', rel: { nexus: -3, viper: 1 }, rep: 20 } }] },
  n2a: { w: 'nexus', m: ['Un adelanto, sin compromiso. Todo el mundo tiene una ruta. La tuya siempre acababa aquí.'] },
  n2b: { w: 'nexus', m: ['Como todos los padres, los jefes y los semáforos. Piénsalo.'] },
  e6: { w: 'echo', m: ['Corvo dice que Irene murió. Hay un informe. Léelo como te enseñé.'], c: [
    { t: 'Tú no me has enseñado nada.', fx: { flag: 'open11' }, n: 'e6a' }, { t: '¿Quién eres, Echo?', fx: { flag: 'open11', rel: { echo: 1 } }, n: 'e6a' }] },
  e6a: { w: 'echo', m: ['Lee el informe. Después me lo cuentas tú a mí.'] },
  e7: { w: 'echo', m: ['Dilo.'], c: [{ t: 'Eres Irene Vidal.', n: 'e7a', fx: { flag: 'irene', rel: { echo: 2 } } }, { t: 'Dejaste que usaran mi trabajo.', n: 'e7b', fx: { flag: 'irene' } }] },
  e7a: { w: 'echo', m: ['Hacía siete años que nadie me llamaba así.', 'Corvo quiso el Índice y yo quise apagarlo. Gané unos días de ventaja y perdí el nombre.', 'Dejé a Zero dentro con una sola orden: encontrarte.'] },
  e7b: { w: 'echo', m: ['Sí. Y cuando quise pararlo ya tenía despacho propio.', 'No te pido perdón para sentirme mejor. Te lo pido porque te lo debía.', 'Dejé a Zero dentro para encontrarte.'] },
  n3: { w: 'nexus', m: ['Has hablado con ella. Se te nota en las rutas.', 'El núcleo está abierto. No voy a impedírtelo: tengo curiosidad.', 'Nivel cero. Cuando quieras.'], c: [
    { t: 'Voy para allá.', fx: { flag: 'open12' } }, { t: 'Tendrías que tener miedo.', fx: { flag: 'open12', rel: { nexus: -1 } }, n: 'n3a' }] },
  n3a: { w: 'nexus', m: ['Lo tengo. Por eso he dejado la puerta abierta: quiero verlo de frente.'] },
  f1: { w: 'zero', m: ['Estás en el nivel cero. Desde aquí se puede todo, una sola vez.', 'Publicarlo: el mundo sabrá qué es el Índice, con todo el ruido que eso trae.', 'Apagarlo: desaparece entero. Yo vivo dentro. No te lo digo para que cambies de idea.', 'O quedártelo. Hay una silla vacía y te conoce.'], c: [
    { t: 'Publicar el Índice.', n: 'f_pub', d: 'Final: publicaste el Índice', fx: { flag: ['end', 'end_pub'], rep: 100, rel: { viper: 2, echo: 1 } } }, { t: 'Apagarlo todo.', n: 'f_off', d: 'Final: apagaste el Índice', fx: { flag: ['end', 'end_off'], rep: 60, rel: { viper: 3 } } }, { t: 'La silla es mía.', n: 'f_own', d: 'Final: ocupaste la silla', fx: { flag: ['end', 'end_own'], money: 25000, why: 'Fondos de NEXUS', rel: { nexus: 5, viper: -4, echo: -3 } } }] },
  f_pub: { w: 'echo', m: ['Está en todas partes. Hay gente leyendo su propia ficha en el autobús.', 'He firmado el comunicado con mi nombre. El de verdad. Me temblaba la mano.', 'Hace falta alguien que cuide los detalles. Tienes un encargo nuevo.'] },
  f_off: { w: 'viper', m: ['Se ha apagado. Todo. El silencio es rarísimo.', 'Zero me mandó un archivo un segundo antes. Dice «para cuando haga falta». Pesa muy poco. Lo guardo yo.', 'Quedan restos por limpiar. ¿Vienes?'] },
  f_own: { w: 'nexus', m: ['Corvo ha dejado las llaves y una nota: «Suerte. La vas a necesitar más que yo.»'], n: 'f_own2' },
  f_own2: { w: 'zero', m: ['Ahora respondo ante ti. Es extraño: es lo que quería y no sé si me gusta.', 'Alguien está probando la puerta. Tienes un encargo nuevo.'] },
  ep1: { w: 'echo', m: ['Ni un solo nombre expuesto. Así se hace.', 'He vuelto a abrir Semilla. Esta vez el premio lo decide quien participa. ¿Haces de jurado?', 'FIN DE LA PRIMERA TEMPORADA. Los encargos continúan.'] },
  ep2: { w: 'viper', m: ['Último enlace cerrado.', 'He abierto el archivo de Zero. Solo pone: «día 1».', 'FIN DE LA PRIMERA TEMPORADA. Los encargos continúan.'] },
  ep3: { w: 'zero', m: ['Asalto rechazado. ¿Sabes quién era? Una chica de catorce años. Muy buena.', 'Puedo prepararle una ficha. O puedo no hacerlo. Dime qué clase de nivel cero eres.', 'FIN DE LA PRIMERA TEMPORADA. Los encargos continúan.'] },
  z_tip: { w: 'zero', m: ['Vas cogiendo ritmo. Dos cosas:', 'En «Operaciones» puedes dejar tareas trabajando mientras haces otra cosa. Y cada ocho misiones llega el recibo del piso. No te gastes hasta el último crédito.'] },
  z_shop: { w: 'zero', m: ['Ya no suena como un helicóptero. Bien.', 'Si algo no te cabe, es la gama del ordenador. Cambia la torre primero.'] },
  z_team: { w: 'zero', m: ['Hay gente preguntando si trabajas con equipo. Mira en «Operaciones»: puedes fichar.'] },
  v_tease: { w: 'viper', m: ['Tres fallos. Lo sé porque llevo la cuenta.', 'Repite en el simulador. Yo también lo hago. Si lo cuentas, lo negaré.'] },
  v_cat: { w: 'viper', m: ['¿TIENES UN GATO?', 'Olvida las mayúsculas. ¿Cómo se llama?'], c: [{ t: 'Byte.', n: 'v_cat2', fx: { rel: { viper: 1 } } }, { t: 'Información clasificada.', n: 'v_cat3', fx: { rel: { viper: 1 } } }] },
  v_cat2: { w: 'viper', m: ['Ocho sobre ocho.'] }, v_cat3: { w: 'viper', m: ['Lo averiguaré. Es mi trabajo.'] },
  m_rep: { w: 'marcus', m: ['Hoy me han pedido tu nombre tres veces. Antes tenía que explicar quién eras.'], fx: { rep: 5 } },
};
