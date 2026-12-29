// Datos del juego: categorías, niveles, tablero y mazo original.
// Los textos son originales del proyecto (voz rioplatense, voseo).
// Contenido +18, sugerente y no explícito: lo explícito lo agregan las parejas en sus propias cartas.

export const CATEGORIAS = {
  verdad: {
    nombre: 'Confesión',
    descripcion: 'Una pregunta para responder con sinceridad y sin apuro.',
  },
  reto: {
    nombre: 'Desafío',
    descripcion: 'Algo para hacer, ahora, con quien te acompaña.',
  },
  beso: {
    nombre: 'Beso',
    descripcion: 'Un beso con instrucciones. El resto lo ponen ustedes.',
  },
  caricia: {
    nombre: 'Caricia',
    descripcion: 'Manos, piel y tiempo. Sin apuro.',
  },
  charla: {
    nombre: 'Brindis',
    descripcion: 'Una pausa para hablar, escucharse y levantar la copa.',
  },
  sorpresa: {
    nombre: 'Sorpresa',
    descripcion: 'Comodín: lo que pase acá lo deciden entre los dos.',
  },
  encuentro: {
    nombre: 'Encuentro',
    descripcion: 'Cuando las dos fichas caen en la misma casilla, se juega de a dos.',
  },
  final: {
    nombre: 'La noche es nuestra',
    descripcion: 'La carta de cierre, cuando alguien llega al final del tablero.',
  },
};

export const NIVELES = [
  {
    n: 1,
    nombre: 'Coqueto',
    resumen: 'Miradas, palabras y besos. Todo con ropa puesta.',
  },
  {
    n: 2,
    nombre: 'Picante',
    resumen: 'Más contacto, prendas que sobran, masajes y desafíos atrevidos.',
  },
  {
    n: 3,
    nombre: 'Íntimo',
    resumen: 'Muy cerca, sin apuro. Sugerente, para cuando la noche ya es de ustedes.',
  },
];

// 36 casillas: 0 = Inicio, 35 = Final. El resto se reparte entre las seis categorías jugables.
export const TABLERO = [
  'inicio',
  'verdad', 'reto', 'beso', 'charla', 'caricia', 'sorpresa',
  'verdad', 'reto', 'beso', 'verdad', 'charla', 'reto',
  'caricia', 'beso', 'sorpresa', 'verdad', 'reto', 'charla',
  'beso', 'caricia', 'reto', 'verdad', 'sorpresa', 'beso',
  'charla', 'reto', 'verdad', 'caricia', 'beso', 'reto',
  'sorpresa', 'verdad', 'caricia', 'charla',
  'final',
];

const c = (id, tipo, nivel, texto, segundos) => (
  segundos ? { id, tipo, nivel, texto, segundos } : { id, tipo, nivel, texto }
);

// 93 cartas originales: cada categoría tiene al menos dos cartas por nivel.
export const CARTAS = [
  // ── Confesión (verdad) ──────────────────────────────────────────────
  c('ver-1-01', 'verdad', 1, '¿Qué fue lo primero que te llamó la atención de tu pareja? No vale decir «todo».'),
  c('ver-1-02', 'verdad', 1, 'Contá cómo fue el primer beso que se dieron. ¿Quién lo buscó y qué dijiste después?'),
  c('ver-1-03', 'verdad', 1, '¿Qué canción te hace pensar en ustedes aunque no hable de amor?'),
  c('ver-1-04', 'verdad', 1, 'Si pudieran escaparse un fin de semana sin avisarle a nadie, ¿a dónde irían y qué harían primero?'),
  c('ver-1-05', 'verdad', 1, '¿Qué parte de su cara mirás primero cuando entra a la habitación?'),
  c('ver-2-01', 'verdad', 2, '¿Qué prenda mía te cuesta más dejar de mirar cuando me la pongo?'),
  c('ver-2-02', 'verdad', 2, '¿Qué lugar de la casa te parece tentador para un beso largo? ¿Y por qué nunca lo hicimos ahí?'),
  c('ver-2-03', 'verdad', 2, '¿Qué gesto mío te prende más de lo que estás dispuesto o dispuesta a reconocer?'),
  c('ver-2-04', 'verdad', 2, 'Contá algo que probaste por mí y volverías a probar sin dudar.'),
  c('ver-2-05', 'verdad', 2, '¿Cuál fue la noche en que más ganas tuviste de mí? ¿Qué estaba pasando?'),
  c('ver-3-01', 'verdad', 3, '¿Qué parte de mi cuerpo te gusta besar más? Describí el recorrido que harías.'),
  c('ver-3-02', 'verdad', 3, '¿Qué fantasía te da pudor pedirme? ¿Qué necesitarías para animarte a decirla en voz alta?'),
  c('ver-3-03', 'verdad', 3, '¿Qué palabras te gustaría escucharme en la habitación? Un ruego, un halago, una orden... lo que sea.'),
  c('ver-3-04', 'verdad', 3, 'Si esta noche yo hiciera todo lo que vos quieras, ¿qué me pedirías primero?'),
  c('ver-3-05', 'verdad', 3, '¿Qué recuerdo nuestro todavía te eriza la piel?'),

  // ── Desafío (reto) ──────────────────────────────────────────────────
  c('ret-1-01', 'reto', 1, 'Decile al oído a tu pareja, en cinco palabras exactas, lo que le harías si no hubiera nadie en casa.'),
  c('ret-1-02', 'reto', 1, 'Imitá cómo te miraba la primera vez que se gustaron. Que adivine qué momento es.'),
  c('ret-1-03', 'reto', 1, 'Hablen como dos personajes de telenovela durante la próxima ronda entera. El que se ría, pierde.'),
  c('ret-1-04', 'reto', 1, 'Llevá a tu pareja a un rincón donde nunca se hayan besado. El camino lo hacés con los ojos cerrados, guiado por su voz.'),
  c('ret-1-05', 'reto', 1, 'Escribile un mensaje a tu pareja que no le mandarías con su jefe mirando. Después leelo en voz alta.'),
  c('ret-2-01', 'reto', 2, 'Sacate una prenda que elijas vos. Tu pareja elige cuál te ponés en su lugar.'),
  c('ret-2-02', 'reto', 2, 'Dale un masaje de hombros y nuca durante dos minutos. Después, uno de yemas de los dedos en la espalda baja.', 120),
  c('ret-2-03', 'reto', 2, 'Desabrochá y volvé a abrochar el primer botón de tu pareja con una sola mano. Sin apuro.'),
  c('ret-2-04', 'reto', 2, 'Bailen una canción lenta pegados, sin mover los pies. Lo demás hace lo que quiera.', 60),
  c('ret-2-05', 'reto', 2, 'Apoyá la mano en su pecho. Mientras cuenta hasta diez en voz alta, vos no hacés nada más que eso.', 10),
  c('ret-3-01', 'reto', 3, 'Llevalo o llevala a la pared más cercana y besala como si hiciera semanas que no se ven. Diez segundos que cuente el otro.', 10),
  c('ret-3-02', 'reto', 3, 'Vendale los ojos con una bufanda o una corbata. Durante el próximo minuto sólo podés usar las yemas de los dedos.', 60),
  c('ret-3-03', 'reto', 3, 'Elegí una parte del cuerpo de tu pareja. Describila en voz alta primero; después demostrá que tenías razón.'),
  c('ret-3-04', 'reto', 3, 'Sentate detrás de tu pareja, abrazalo o abrazala por la espalda y susurrale al oído todo lo que le harías si la casa fuera sólo de ustedes. Sin tocar.'),
  c('ret-3-05', 'reto', 3, 'Pidale a tu pareja que elija una prenda tuya para que te la saques. Después, elegí vos una de ella para sacársela.'),

  // ── Beso ────────────────────────────────────────────────────────────
  c('bes-1-01', 'beso', 1, 'Un beso de despedida en el aeropuerto: tres segundos más largo de lo normal.'),
  c('bes-1-02', 'beso', 1, 'Besala o besalo en la frente, despacio, como cuando algo te importa mucho.'),
  c('bes-1-03', 'beso', 1, 'Un beso sobre el párpado cerrado. Después pedile que abra los ojos y te mire.'),
  c('bes-1-04', 'beso', 1, 'Un beso en la punta de la nariz y otro justo al lado de la boca. Sin llegar.'),
  c('bes-2-01', 'beso', 2, 'Un beso de película: manos en la nuca y el mundo desaparece. Diez segundos.', 10),
  c('bes-2-02', 'beso', 2, 'Empezá por el cuello, sin apuro. Terminá donde te indique tu pareja con un dedo.'),
  c('bes-2-03', 'beso', 2, 'Un beso en la clavícula. Después otro. Después, el que te pida.'),
  c('bes-2-04', 'beso', 2, 'Bésense como si acabaran de pelear y volver. Con ese hambre.'),
  c('bes-3-01', 'beso', 3, 'Recorré su cuello hasta la mandíbula y volvé a la boca. Que tu pareja no se acuerde del reloj.'),
  c('bes-3-02', 'beso', 3, 'Elegí un lunar o una cicatriz de su cuerpo que te guste. Besala y preguntale su historia.'),
  c('bes-3-03', 'beso', 3, 'Un beso en la parte interna del brazo, subiendo hasta el hombro. Después dejá que te devuelva el favor.'),
  c('bes-3-04', 'beso', 3, 'Frente con frente. Respiren tres veces juntos y después bésense como si fuera la primera vez.'),

  // ── Caricia ─────────────────────────────────────────────────────────
  c('car-1-01', 'caricia', 1, 'Un masaje de manos: entrelacen los dedos, aprieten, suelten. Diez segundos.', 10),
  c('car-1-02', 'caricia', 1, 'Acariciá su espalda por encima de la ropa, de arriba abajo, muy despacio. Cinco veces.'),
  c('car-1-03', 'caricia', 1, 'Jugá con su pelo durante un minuto entero. Nada más.', 60),
  c('car-1-04', 'caricia', 1, 'Dibujá con el dedo la inicial de su nombre en la palma de su mano. Que adivine.'),
  c('car-2-01', 'caricia', 2, 'Un masaje de pies o de cuello, a elección de tu pareja. Dos minutos completos, sin quejarse.', 120),
  c('car-2-02', 'caricia', 2, 'Con los ojos cerrados, dejate tocar los brazos y las manos. Vos sólo respirás.'),
  c('car-2-03', 'caricia', 2, 'Recorré con las yemas sus hombros, su nuca y su mandíbula. Muy lento, como si aprendieras el camino de memoria.'),
  c('car-2-04', 'caricia', 2, 'Acostados uno al lado del otro, acariciá sólo su cintura y su cadera, por encima de la ropa, durante un minuto.', 60),
  c('car-3-01', 'caricia', 3, 'Sentá a tu pareja y hacele un masaje en la nuca con los pulgares mientras le susurrás algo que te guste de su cuerpo.'),
  c('car-3-02', 'caricia', 3, 'Con los ojos cerrados, recorré con la punta de los dedos una parte de su cuerpo y nombrala. Si acertás, hay premio; si no, lo tenés vos.'),
  c('car-3-03', 'caricia', 3, 'Sentados frente a frente, desabrochale una prenda sin usar las manos. El resto de la prenda lo decide quien la lleva puesta.'),
  c('car-3-04', 'caricia', 3, 'Un masaje con crema o aceite en la espalda, sin apuro. Media espalda cada uno; la otra mitad queda para después.'),

  // ── Brindis (charla) ────────────────────────────────────────────────
  c('cha-1-01', 'charla', 1, 'Cada uno dice una cosa buena de la semana del otro. Sin interrumpir.'),
  c('cha-1-02', 'charla', 1, 'Levanten la copa, o el vaso de agua, por la primera vez que se vieron. Cuenten esa historia otra vez.'),
  c('cha-1-03', 'charla', 1, 'Preguntale a tu pareja: «¿qué necesitás esta semana?». Sólo escuchá, sin dar consejos.'),
  c('cha-1-04', 'charla', 1, 'Un abrazo de veinte segundos, en silencio. El tiempo lo lleva quien mire.', 20),
  c('cha-1-05', 'charla', 1, 'Cuenten cómo se imaginan un feriado cualquiera dentro de diez años.'),
  c('cha-2-01', 'charla', 2, 'Cuenten una fantasía que les dé un poquito de vergüenza. La del otro no se juzga ni se comenta.'),
  c('cha-2-02', 'charla', 2, 'Cada uno completa tres veces: «Lo que más me dan ganas de vos es...». Sin repetir.'),
  c('cha-2-03', 'charla', 2, 'Elijan juntos un plan para la próxima salida sin pantallas. Pónganle día y hora.'),
  c('cha-2-04', 'charla', 2, 'Pregúntense: ¿qué cosa nueva te gustaría probar conmigo, dentro o fuera de la cama? Cada uno propone una.'),
  c('cha-3-01', 'charla', 3, 'Cuenten, cada uno, una escena que quieran repetir pronto. Dónde, cómo empieza y quién da el primer paso.'),
  c('cha-3-02', 'charla', 3, 'Díganse una cosa que quieran escucharse en la habitación y que nunca se lo hayan dicho. Después repítanla más despacio.'),
  c('cha-3-03', 'charla', 3, 'Cada uno propone una regla para esta noche. Se vota y hacen falta dos síes.'),

  // ── Sorpresa ────────────────────────────────────────────────────────
  c('sor-1-01', 'sorpresa', 1, 'Elegí por tu pareja: un brindis, un beso o una confesión. Lo que elijas, lo cumplen juntos.'),
  c('sor-1-02', 'sorpresa', 1, 'Tu pareja elige dónde sentarse. Vos elegís cómo besarla. Diez segundos.', 10),
  c('sor-1-03', 'sorpresa', 1, 'Tu pareja elige una canción. Bailen abrazados hasta que termine.'),
  c('sor-1-04', 'sorpresa', 1, 'Sorteo: 1 o 2. Si sale 1, un beso; si sale 2, un halago al oído. Que tu pareja tire.'),
  c('sor-2-01', 'sorpresa', 2, 'Tu pareja elige: masaje de pies, de hombros o un beso de diez segundos. Vos obedecés sin protestar.'),
  c('sor-2-02', 'sorpresa', 2, 'Intercambien una prenda del ropero. Quedan así hasta que a alguno le toque otra carta.'),
  c('sor-2-03', 'sorpresa', 2, 'Tu pareja te da tres besos en tres lugares distintos. Adiviná en qué orden.'),
  c('sor-2-04', 'sorpresa', 2, 'Treinta segundos de beso, sin separarse. La risa no cuenta como separarse.', 30),
  c('sor-3-01', 'sorpresa', 3, 'Tu pareja elige cuál de sus ganas de esta noche se cumple. Si no se puede hoy, queda anotada para la próxima.'),
  c('sor-3-02', 'sorpresa', 3, 'Turno invertido: tu pareja elige la caricia y el lugar del cuerpo. Vos cerrás los ojos y sólo sentís.'),
  c('sor-3-03', 'sorpresa', 3, 'Cada uno besa al otro donde quiera, diez segundos por lado. Única regla: no usar las manos.', 10),
  c('sor-3-04', 'sorpresa', 3, 'Tu pareja elige una prenda tuya. Te la sacás despacio, como si costara, sin dejar de mirarlo o mirarla.'),

  // ── Encuentro ───────────────────────────────────────────────────────
  c('enc-1-01', 'encuentro', 1, 'Se encontraron en la misma casilla: choquen las copas y brinden por eso.'),
  c('enc-1-02', 'encuentro', 1, 'Un abrazo de diez segundos por haber coincidido. Y un beso, por si no vuelven a coincidir en un rato.', 10),
  c('enc-1-03', 'encuentro', 1, 'Los dos caminan tomados de la mano hasta un lugar de la casa que elijan. El recorrido vale como viaje.'),
  c('enc-2-01', 'encuentro', 2, 'El que llegó último paga: un beso de veinte segundos. El que llegó primero pone las manos donde quiera.', 20),
  c('enc-2-02', 'encuentro', 2, 'Un beso de a tres: tres segundos, tres veces. Una mano en la cintura y la otra en la nuca.'),
  c('enc-2-03', 'encuentro', 2, 'Masaje de a dos: cada uno le sostiene una mano al otro y se turnan para acariciar el brazo. Un minuto.', 60),
  c('enc-3-01', 'encuentro', 3, 'Un beso lento con las manos entrelazadas. Si alguno se suelta, vuelven a empezar.'),
  c('enc-3-02', 'encuentro', 3, 'Con las dos manos y por encima de la ropa, recorran la espalda del otro, muy despacio. Primero uno, después el otro.'),
  c('enc-3-03', 'encuentro', 3, 'Cada uno le susurra al oído la próxima cosa que quiere hacerle. Después se dan un beso por la promesa.'),

  // ── La noche es nuestra (final) ─────────────────────────────────────
  c('fin-1-01', 'final', 1, 'Elijan juntos el lugar más cómodo de la casa y terminen la noche abrazados. ¿Se quedan a dormir? Se quedan.'),
  c('fin-1-02', 'final', 1, 'Cada uno le dice al otro una cosa que se lleva de esta noche. Después, un beso largo. Después, lo que salga.'),
  c('fin-2-01', 'final', 2, 'Bajen las luces, elijan música lenta y bailen hasta donde aguanten. Nadie más existe.'),
  c('fin-2-02', 'final', 2, 'Turnos de cinco minutos para dar y recibir masaje. Empieza quien tiró el último dado.'),
  c('fin-3-01', 'final', 3, 'La noche es de ustedes. Una ducha o un baño juntos, luces bajas y sin apuro. El resto lo escriben ustedes.'),
  c('fin-3-02', 'final', 3, 'Apaguen el celular, la luz y el reloj. Lo que sigue no se juega: se vive. Si quieren, mañana cuentan cómo salió.'),
];

// ── Mazo a distancia (52 cartas) ──────────────────────────────────────────
// Lógica remota: nada de cuerpo presente. Toda carta se cumple AHORA por
// mensaje, audio, foto acordada o videollamada — y su carga erótica viene de
// anticipar el encuentro: imaginarlo y contarlo con detalle, darse órdenes a
// distancia, prohibirse cosas hasta verse y planear el regreso minuto a minuto.
// Cada carta espera una respuesta de la otra persona (el chat es el escenario).
export const CARTAS_REMOTAS = [
  // Confesión (verdad): deseo y memoria contados, nunca actuados en presente
  c('rem-ver-1-01', 'verdad', 1, 'Escribile qué es lo primero que le vas a hacer cuando se vean. Una frase sola, sin vueltas. Que le quede sonando todo el día.'),
  c('rem-ver-1-02', 'verdad', 1, 'Mandale un audio contando qué fue lo último que soñaste con tu pareja. Como si lo recordaras ahora mismo.'),
  c('rem-ver-1-03', 'verdad', 1, 'Contale en tres mensajes, con un minuto entre cada uno, el momento en que más deseaste a tu pareja. La espera entre mensajes también cuenta.'),
  c('rem-ver-2-01', 'verdad', 2, 'Confesale un deseo que nunca te animaste a decir en voz alta. Escribilo y mandalo: que retumbe.'),
  c('rem-ver-2-02', 'verdad', 2, 'Describile qué es lo que más extrañás de su cuerpo, con una sola frase que no puedas decir sin sonreír.'),
  c('rem-ver-2-03', 'verdad', 2, 'Proponele algo para probar cuando se vean y nunca te animaste a sugerir. Cerrá con pregunta: tu pareja decide si va.'),
  c('rem-ver-3-01', 'verdad', 3, 'Grabale un audio de un minuto describiendo, detalle por detalle, cómo imaginás que será su próximo encuentro. No te saltees la parte que más te gusta imaginar.'),
  c('rem-ver-3-02', 'verdad', 3, 'Contale en primera persona una fantasía compartida, como si ya estuviera pasando. Que lo lea despacio.'),
  c('rem-ver-3-03', 'verdad', 3, 'Escribile la cosa más íntima que todavía no le contaste a nadie. Primero pensala; después mandala entera, sin achicarla.'),

  // Desafío (reto): órdenes que se obedecen desde lejos y se reportan por el chat
  c('rem-ret-1-01', 'reto', 1, 'Mandale un audio de veinte segundos diciendo su nombre como te gusta escucharlo. Después, silencio hasta su respuesta.'),
  c('rem-ret-1-02', 'reto', 1, 'Escribile un halago tan específico que tenga que releerlo dos veces para creértelo.'),
  c('rem-ret-1-03', 'reto', 1, 'Mandale una foto acordada de algo que estés usando ahora y que le guste. Sin contexto: que adivine para qué es.', 60),
  c('rem-ret-2-01', 'reto', 2, 'Nada de tocarse hasta que se vean: esa es la consigna. Grabale un audio contando qué prenda querés sacarle —o que te saque— primero, y por qué esa.'),
  c('rem-ret-2-02', 'reto', 2, 'Orden remota: cada uno manda un audio de treinta segundos describiendo el último beso que se dieron. El otro califica del 1 al 10.', 30),
  c('rem-ret-2-03', 'reto', 2, 'Mandale una foto acordada de un detalle tuyo y esperá su reacción antes de seguir. En remoto, la espera también calienta.'),
  c('rem-ret-3-01', 'reto', 3, 'Videollamada de tres minutos: se miran en silencio y, por turnos, cada uno ordena en voz alta una cosa que va a pasar cuando se vean. El otro acepta o negocia.', 180),
  c('rem-ret-3-02', 'reto', 3, 'Escribile una escena en segunda persona («vos estás…, yo estoy…») cortada justo antes de lo mejor. Que la termine de imaginar tu pareja… y te cuente cómo sigue.'),
  c('rem-ret-3-03', 'reto', 3, 'Cada uno elige una prenda para el próximo encuentro y manda la foto. La otra persona decide si se usa, cuándo y en qué orden.'),

  // Beso: el beso no se da, se narra, se graba y se imagina entre los dos
  c('rem-bes-1-01', 'beso', 1, 'Mandale por audio el sonido de un beso, bien cerca del micrófono. Silencio antes, como si viniera de verdad.'),
  c('rem-bes-1-02', 'beso', 1, 'Escribile el lugar exacto donde querés que te bese cuando se vean. Preciso, sin vueltas.'),
  c('rem-bes-2-01', 'beso', 2, 'Narrale por mensaje ese beso que están imaginando: dónde están parados, cómo empieza y cómo termina. Lento.'),
  c('rem-bes-2-02', 'beso', 2, 'Audio de treinta segundos al oído del teléfono: contale cómo le darías ese beso que te da vueltas hace días.', 30),
  c('rem-bes-3-01', 'beso', 3, 'Escribile ese beso en presente y con todo el detalle de tu imaginación, sin cortar la escena. Que tu pareja la siga donde vos la dejaste.'),
  c('rem-bes-3-02', 'beso', 3, 'Videollamada: mírense en silencio diez segundos imaginando que se besan. Después, cada uno cuenta qué sintió en el cuerpo.', 10),

  // Caricia: caricias con palabras — mapas hablados del próximo encuentro
  c('rem-car-1-01', 'caricia', 1, 'Escribile dónde querés que te acaricie cuando se vean. Empezá por lo más suave.'),
  c('rem-car-1-02', 'caricia', 1, 'Mandale un audio acariciando con la voz: lento, bajo, como si estuvieras a su lado ahora mismo.'),
  c('rem-car-2-01', 'caricia', 2, 'Dibujale con palabras el recorrido de una mano sobre su cuerpo: dónde empieza, dónde se demora, dónde se apura. Envialo en dos mensajes.'),
  c('rem-car-2-02', 'caricia', 2, 'Cada uno le describe a la otra la caricia que más extraña, y la otra la repite en voz alta imaginando que la siente.'),
  c('rem-car-3-01', 'caricia', 3, 'Audio de un minuto: guiá con la voz, como un mapa hablado, dónde querés que te toquen la próxima vez. Paso a paso.', 60),
  c('rem-car-3-02', 'caricia', 3, 'Escribile qué harían tus manos si pudieran estar ahí ahora mismo. Sin censurar la primera idea que se te ocurra.'),

  // Brindis (charla): la conversación que prepara el reencuentro
  c('rem-cha-1-01', 'charla', 1, '¿Cuál es nuestro recuerdo favorito para volver a contar? Que lo cuente uno y el otro agregue lo que faltó… y lo que faltó por hacer.'),
  c('rem-cha-1-02', 'charla', 1, 'Pregunta de a dos por mensaje: ¿qué repetirían palabra por palabra de su última salida, y qué parte todavía les queda debiendo?'),
  c('rem-cha-1-03', 'charla', 1, 'Armá el plan mínimo del próximo encuentro —lugar, hora y primera cosa que van a hacer— y mandalo. Tu pareja confirma o le sube el tono.'),
  c('rem-cha-2-01', 'charla', 2, 'Preguntas rápidas por mensaje: ¿cuál fue su lugar favorito para besarse? ¿Y cuál es el que todavía no probaron? Respondan sin pensar demasiado.'),
  c('rem-cha-2-02', 'charla', 2, 'Cada uno cuenta una fantasía de viaje de a dos sin nombrarla todavía. El otro adivina el lugar… y propone cuándo.'),
  c('rem-cha-3-01', 'charla', 3, 'Cuenten, en turnos de audio, lo que nunca se dijeron de su última noche juntos: lo que más les gustó y lo que se quedaron con ganas de repetir.'),
  c('rem-cha-3-02', 'charla', 3, 'Planeen por mensaje, detalle por detalle, los primeros cinco minutos del próximo encuentro. El otro corrige, sube la apuesta o acepta todo.'),

  // Sorpresa: gestos que viajan por el teléfono y dejan algo sonando
  c('rem-sor-1-01', 'sorpresa', 1, 'Mandale ahora un mensaje sorpresa de una sola frase, pensado para dejarle una frase sonando todo el día. Nada de contexto.'),
  c('rem-sor-1-02', 'sorpresa', 1, 'Elegí una canción y mandásela con «esto suena a vos». Nada más, sin explicar.'),
  c('rem-sor-1-03', 'sorpresa', 1, 'Foto sorpresa de algo lindo que tengas a mano ahora —un detalle, un rincón, un objeto de ustedes—. Sin texto.'),
  c('rem-sor-2-01', 'sorpresa', 2, 'Grabá quince segundos con tu mejor voz de «vení» y mandalos sin avisar.', 15),
  c('rem-sor-2-02', 'sorpresa', 2, 'Tu pareja te pone una condición para la próxima carta (tono, detalle o espera). Aceptala por mensaje y cumplila.'),
  c('rem-sor-3-01', 'sorpresa', 3, 'Sorpresa íntima acordada: cada uno elige una foto para enviarse cuando estén los dos solos en la llamada. Primero se confirma; después se manda.'),
  c('rem-sor-3-02', 'sorpresa', 3, 'Grabá un audio con un secreto que todavía no le dijiste y mandalo. Después, silencio hasta su respuesta.'),

  // Encuentro: cuando coinciden en la casilla, la cercanía es por pantalla
  c('rem-enc-1-01', 'encuentro', 1, 'Coincidieron a distancia: choquen las copas con lo que tengan a mano y digan «este brindis es por lo que viene cuando estemos en el mismo cuarto».'),
  c('rem-enc-1-02', 'encuentro', 1, 'Videollamada de un minuto sin hablar: se miran, se sonríen y cada uno hace el gesto que más le gusta del otro.', 60),
  c('rem-enc-2-01', 'encuentro', 2, 'Encuentro de voces: cada uno manda un audio diciendo el apodo que más le gusta escuchar. El otro lo repite en voz baja.'),
  c('rem-enc-2-02', 'encuentro', 2, 'Dos minutos de cámara en silencio, como si estuvieran en el mismo cuarto. El que se ríe primero propone la próxima pregunta.', 120),
  c('rem-enc-3-01', 'encuentro', 3, 'Videollamada íntima: luces bajas, cámara cerca y diez minutos para contarse, sin apuro, lo primero que van a hacer al verse.', 600),
  c('rem-enc-3-02', 'encuentro', 3, 'Cada uno describe en voz alta el lugar exacto donde quiere que sea el próximo encuentro. El otro elige entre las dos propuestas… y empiezan a prepararlo.'),

  // Cierre a distancia: la noche termina, la anticipación sigue
  c('rem-fin-1-01', 'final', 1, 'Cierre a distancia: cada uno dice una cosa que se lleva de esta noche y se despiden mirándose por videollamada, con la promesa del próximo encuentro ya en palabras.'),
  c('rem-fin-2-01', 'final', 2, 'Escriban juntos, mensaje a mensaje, el primer minuto del próximo encuentro. Detalle por detalle, hasta que dé sueño.'),
  c('rem-fin-3-01', 'final', 3, 'La noche es de ustedes, cada uno en su cama y en la misma videollamada. El último que se duerme apaga la cámara.'),
];
