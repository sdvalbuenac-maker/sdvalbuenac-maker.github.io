/* Kit de Eventos VRF — catálogo del motor de juegos (baby shower, bodas, cumpleaños, empresas).
   Tipos de juego:
     trivia : opción múltiple con respuesta correcta; puntos por acertar y por rapidez
     poll   : votación sin respuesta correcta (¿quién es más probable?, juego del zapato, premios)
     guess  : predicción numérica; gana el más cercano (si el anfitrión pone la respuesta)
     tap    : toques colectivos (globo, piñata, brindis, cohete) — solo evento completo
     wall   : muro de mensajes en la TV — solo evento completo
   {n} en un texto se reemplaza por el nombre de los homenajeados. e:1 = "personalízala". */

const PARTY_TYPES = ['baby', 'boda', 'cumple', 'empresa'];
const FREE_QS = 5;                                   // preguntas que se juegan en la versión gratis
const PRO_KINDS = ['tap', 'wall'];

const EV = {
  baby: {icon: '🍼', theme: 'baby', tapIcon: '🎈', tapEnd: '💥', confetti: ['#FFC2D6', '#BFE3FF', '#E8D9FF', '#F2DDA0', '#fff']},
  boda: {icon: '💍', theme: 'boda', tapIcon: '🥂', tapEnd: '🍾', confetti: ['#F3C766', '#FFF1C4', '#FFFFFF', '#E9D7B0', '#C8902E']},
  cumple: {icon: '🎂', theme: 'cumple', tapIcon: '🪅', tapEnd: '🍬', confetti: ['#FFD56B', '#B98CFF', '#FF7EB6', '#7FD0FF', '#6DFFB0']},
  empresa: {icon: '🏆', theme: 'empresa', tapIcon: '🚀', tapEnd: '🌟', confetti: ['#F3C766', '#7FB6FF', '#FFFFFF', '#9FE0FF', '#C8902E']},
};

/* textos por evento */
const EVT = {
  es: {
    baby: {name: 'Baby shower', kick: 'Te invitamos a nuestro', title: 'Baby shower', honor: 'Nombre de los papás', honorPh: 'Ana y Luis', wall: 'Deja un consejo para los papás', tap: '¡Inflen el globo entre todos!', tapS: 'Toca el globo lo más rápido que puedas', tapDone: '¡El globo explotó!', welcome: '¡Bienvenido al baby shower!'},
    boda: {name: 'Boda', kick: 'Te invitamos a la boda de', title: 'Nuestra boda', honor: 'Nombre de los novios', honorPh: 'Carla y Bruno', wall: 'Escribe un mensaje para los novios', tap: '¡Brindis! Llenen la copa', tapS: 'Toca la copa lo más rápido que puedas', tapDone: '¡Salud por los novios!', welcome: '¡Bienvenido a la boda!'},
    cumple: {name: 'Cumpleaños', kick: 'Te invitamos al cumpleaños de', title: '¡Mi cumpleaños!', honor: 'Nombre del cumpleañero', honorPh: 'Luisa', wall: 'Escribe tu deseo de cumpleaños', tap: '¡Rompan la piñata!', tapS: 'Dale golpes a la piñata tocando rápido', tapDone: '¡La piñata se rompió!', welcome: '¡Bienvenido a la fiesta!'},
    empresa: {name: 'Fiesta de empresa', kick: 'Te invitamos a la fiesta de', title: 'Fiesta de fin de año', honor: 'Nombre de la empresa', honorPh: 'Acme Brasil', wall: 'Reconoce a un compañero', tap: '¡Lancen el cohete del equipo!', tapS: 'Toca rápido para darle potencia a tu equipo', tapDone: '¡Despegamos!', welcome: '¡Bienvenido a la fiesta!'},
  },
  pt: {
    baby: {name: 'Chá de bebê', kick: 'Convidamos você para o nosso', title: 'Chá de bebê', honor: 'Nome dos papais', honorPh: 'Ana e Luís', wall: 'Deixe um conselho para os papais', tap: 'Encham o balão juntos!', tapS: 'Toque no balão o mais rápido que puder', tapDone: 'O balão estourou!', welcome: 'Bem-vindo ao chá de bebê!'},
    boda: {name: 'Casamento', kick: 'Convidamos você para o casamento de', title: 'Nosso casamento', honor: 'Nome dos noivos', honorPh: 'Carla e Bruno', wall: 'Escreva uma mensagem para os noivos', tap: 'Brinde! Encham a taça', tapS: 'Toque na taça o mais rápido que puder', tapDone: 'Saúde aos noivos!', welcome: 'Bem-vindo ao casamento!'},
    cumple: {name: 'Aniversário', kick: 'Convidamos você para o aniversário de', title: 'Meu aniversário!', honor: 'Nome do aniversariante', honorPh: 'Luísa', wall: 'Escreva seu desejo de aniversário', tap: 'Quebrem a piñata!', tapS: 'Bata na piñata tocando rápido', tapDone: 'A piñata quebrou!', welcome: 'Bem-vindo à festa!'},
    empresa: {name: 'Festa da empresa', kick: 'Convidamos você para a festa da', title: 'Festa de fim de ano', honor: 'Nome da empresa', honorPh: 'Acme Brasil', wall: 'Reconheça um colega', tap: 'Lancem o foguete da equipe!', tapS: 'Toque rápido para dar potência à sua equipe', tapDone: 'Decolamos!', welcome: 'Bem-vindo à festa!'},
  },
  en: {
    baby: {name: 'Baby shower', kick: 'You are invited to our', title: 'Baby shower', honor: "Parents' names", honorPh: 'Ana & Luis', wall: 'Leave some advice for the parents', tap: 'Inflate the balloon together!', tapS: 'Tap the balloon as fast as you can', tapDone: 'The balloon popped!', welcome: 'Welcome to the baby shower!'},
    boda: {name: 'Wedding', kick: 'You are invited to the wedding of', title: 'Our wedding', honor: "Couple's names", honorPh: 'Carla & Bruno', wall: 'Write a message for the couple', tap: 'Cheers! Fill the glass', tapS: 'Tap the glass as fast as you can', tapDone: 'Cheers to the couple!', welcome: 'Welcome to the wedding!'},
    cumple: {name: 'Birthday', kick: "You are invited to the birthday of", title: 'My birthday!', honor: "Birthday person's name", honorPh: 'Luisa', wall: 'Write your birthday wish', tap: 'Break the piñata!', tapS: 'Hit the piñata by tapping fast', tapDone: 'The piñata broke!', welcome: 'Welcome to the party!'},
    empresa: {name: 'Company party', kick: 'You are invited to the party of', title: 'Year-end party', honor: 'Company name', honorPh: 'Acme Inc.', wall: 'Give a shout-out to a coworker', tap: "Launch your team's rocket!", tapS: 'Tap fast to power up your team', tapDone: 'Lift-off!', welcome: 'Welcome to the party!'},
  },
};

/* preguntas de ejemplo (el anfitrión las edita en el panel) */
const Q = (k, q, o, a, x = {}) => ({k, q, o, a, ...x});
const TPL = {
  es: {
    baby: [
      Q('trivia', '¿Cuántas semanas dura un embarazo completo?', ['30', '36', '40', '52'], 2),
      Q('poll', '¿A quién se parecerá el bebé?', ['A mamá', 'A papá', 'A los abuelos', '¡A nadie, será único!']),
      Q('trivia', '¿Cuántos pañales usa un recién nacido al día, más o menos?', ['2 o 3', '4 o 5', '8 a 12', 'Más de 20'], 2),
      Q('guess', '¿Cuánto pesará el bebé al nacer?', null, null, {unit: 'kg'}),
      Q('poll', '¿Quién va a cambiar más pañales?', ['Mamá', 'Papá']),
      Q('trivia', '¿Qué sentido está MENOS desarrollado al nacer?', ['La vista', 'El oído', 'El olfato', 'El tacto'], 0),
      Q('trivia', '¿Cuántas horas duerme un recién nacido al día?', ['6 a 8', '10 a 12', '14 a 17', '20 a 22'], 2),
      Q('guess', '¿Cuántos centímetros mide la barriga de mamá?', null, null, {unit: 'cm', e: 1}),
      Q('poll', '¿Quién va a llorar más el día del parto?', ['Mamá', 'Papá', 'Los abuelos']),
      Q('tap', ''), Q('wall', ''),
    ],
    boda: [
      Q('trivia', '¿Dónde fue la primera cita de {n}?', ['En el cine', 'En un restaurante', 'En la playa', 'En una fiesta'], 1, {e: 1}),
      Q('poll', 'Juego del zapato: ¿quién cocina mejor?', ['La novia', 'El novio']),
      Q('trivia', '¿En qué dedo se usa tradicionalmente el anillo de boda?', ['Índice', 'Medio', 'Anular', 'Meñique'], 2),
      Q('poll', 'Juego del zapato: ¿quién tarda más en arreglarse?', ['La novia', 'El novio']),
      Q('trivia', '¿Cuántos años llevan juntos {n}?', ['1 o 2', '3 a 5', '6 a 9', 'Más de 10'], 1, {e: 1}),
      Q('poll', 'Juego del zapato: ¿quién se queda dormido primero?', ['La novia', 'El novio']),
      Q('trivia', '¿Qué aniversario de casados son las bodas de plata?', ['10 años', '25 años', '40 años', '50 años'], 1),
      Q('poll', 'Juego del zapato: ¿quién manda el control remoto?', ['La novia', 'El novio']),
      Q('guess', '¿Cuántos invitados vinieron hoy?', null, null, {unit: '', e: 1}),
      Q('tap', ''), Q('wall', ''),
    ],
    cumple: [
      Q('trivia', '¿Cuál es la comida favorita de {n}?', ['Pizza', 'Arepas', 'Sushi', 'Hamburguesa'], 1, {e: 1}),
      Q('poll', '¿Qué superpoder tendría {n}?', ['Volar', 'Ser invisible', 'Teletransportarse', 'Leer mentes']),
      Q('trivia', '¿Qué animal del horóscopo chino correspondió al año 2024?', ['Tigre', 'Dragón', 'Serpiente', 'Caballo'], 1),
      Q('guess', '¿Cuántos años cumple {n}?', null, null, {unit: '', e: 1}),
      Q('trivia', '¿En qué país se compuso la melodía de "Happy Birthday"?', ['Inglaterra', 'Estados Unidos', 'Alemania', 'México'], 1),
      Q('poll', '¿Quién de la fiesta baila mejor?', ['Invitado 1', 'Invitado 2', 'Invitado 3', '¡Todos!'], null, {e: 1}),
      Q('trivia', '¿Cuál es el color favorito de {n}?', ['Azul', 'Rojo', 'Verde', 'Morado'], 3, {e: 1}),
      Q('tap', ''), Q('wall', ''),
    ],
    empresa: [
      Q('trivia', '¿Cuál es el planeta más grande del sistema solar?', ['Saturno', 'Júpiter', 'Neptuno', 'La Tierra'], 1),
      Q('poll', '🏆 Premio de la noche: compañero del año', ['Nombre 1', 'Nombre 2', 'Nombre 3', 'Nombre 4'], null, {e: 1}),
      Q('trivia', '¿Cuántos huesos tiene el cuerpo humano adulto?', ['186', '206', '226', '256'], 1),
      Q('trivia', '¿En qué año se fundó {n}?', ['2005', '2010', '2015', '2020'], 1, {e: 1}),
      Q('poll', '🏆 Premio de la noche: el alma de la fiesta', ['Nombre 1', 'Nombre 2', 'Nombre 3', 'Nombre 4'], null, {e: 1}),
      Q('trivia', '¿Cuál es el océano más grande del mundo?', ['Atlántico', 'Índico', 'Pacífico', 'Ártico'], 2),
      Q('guess', '¿Cuántos cafés se toman en la oficina por semana?', null, null, {unit: '', e: 1}),
      Q('trivia', '¿En qué año salió el primer iPhone?', ['2005', '2007', '2009', '2010'], 1),
      Q('tap', ''), Q('wall', ''),
    ],
  },
  pt: {
    baby: [
      Q('trivia', 'Quantas semanas dura uma gravidez completa?', ['30', '36', '40', '52'], 2),
      Q('poll', 'Com quem o bebê vai se parecer?', ['Com a mamãe', 'Com o papai', 'Com os avós', 'Com ninguém, vai ser único!']),
      Q('trivia', 'Quantas fraldas um recém-nascido usa por dia, mais ou menos?', ['2 ou 3', '4 ou 5', '8 a 12', 'Mais de 20'], 2),
      Q('guess', 'Quanto o bebê vai pesar ao nascer?', null, null, {unit: 'kg'}),
      Q('poll', 'Quem vai trocar mais fraldas?', ['Mamãe', 'Papai']),
      Q('trivia', 'Qual sentido é o MENOS desenvolvido ao nascer?', ['A visão', 'A audição', 'O olfato', 'O tato'], 0),
      Q('trivia', 'Quantas horas um recém-nascido dorme por dia?', ['6 a 8', '10 a 12', '14 a 17', '20 a 22'], 2),
      Q('guess', 'Quantos centímetros mede a barriga da mamãe?', null, null, {unit: 'cm', e: 1}),
      Q('poll', 'Quem vai chorar mais no dia do parto?', ['Mamãe', 'Papai', 'Os avós']),
      Q('tap', ''), Q('wall', ''),
    ],
    boda: [
      Q('trivia', 'Onde foi o primeiro encontro de {n}?', ['No cinema', 'Num restaurante', 'Na praia', 'Numa festa'], 1, {e: 1}),
      Q('poll', 'Jogo do sapato: quem cozinha melhor?', ['A noiva', 'O noivo']),
      Q('trivia', 'Em que dedo se usa tradicionalmente a aliança?', ['Indicador', 'Médio', 'Anelar', 'Mindinho'], 2),
      Q('poll', 'Jogo do sapato: quem demora mais para se arrumar?', ['A noiva', 'O noivo']),
      Q('trivia', 'Há quantos anos {n} estão juntos?', ['1 ou 2', '3 a 5', '6 a 9', 'Mais de 10'], 1, {e: 1}),
      Q('poll', 'Jogo do sapato: quem dorme primeiro?', ['A noiva', 'O noivo']),
      Q('trivia', 'Bodas de prata comemoram quantos anos de casados?', ['10 anos', '25 anos', '40 anos', '50 anos'], 1),
      Q('poll', 'Jogo do sapato: quem manda no controle remoto?', ['A noiva', 'O noivo']),
      Q('guess', 'Quantos convidados vieram hoje?', null, null, {unit: '', e: 1}),
      Q('tap', ''), Q('wall', ''),
    ],
    cumple: [
      Q('trivia', 'Qual é a comida favorita de {n}?', ['Pizza', 'Arepas', 'Sushi', 'Hambúrguer'], 1, {e: 1}),
      Q('poll', 'Que superpoder {n} teria?', ['Voar', 'Ficar invisível', 'Se teletransportar', 'Ler mentes']),
      Q('trivia', 'Qual animal do horóscopo chinês correspondeu ao ano de 2024?', ['Tigre', 'Dragão', 'Serpente', 'Cavalo'], 1),
      Q('guess', 'Quantos anos {n} está fazendo?', null, null, {unit: '', e: 1}),
      Q('trivia', 'Em que país foi composta a melodia de "Parabéns pra você" (Happy Birthday)?', ['Inglaterra', 'Estados Unidos', 'Alemanha', 'México'], 1),
      Q('poll', 'Quem da festa dança melhor?', ['Convidado 1', 'Convidado 2', 'Convidado 3', 'Todos!'], null, {e: 1}),
      Q('trivia', 'Qual é a cor favorita de {n}?', ['Azul', 'Vermelho', 'Verde', 'Roxo'], 3, {e: 1}),
      Q('tap', ''), Q('wall', ''),
    ],
    empresa: [
      Q('trivia', 'Qual é o maior planeta do sistema solar?', ['Saturno', 'Júpiter', 'Netuno', 'A Terra'], 1),
      Q('poll', '🏆 Prêmio da noite: colega do ano', ['Nome 1', 'Nome 2', 'Nome 3', 'Nome 4'], null, {e: 1}),
      Q('trivia', 'Quantos ossos tem o corpo humano adulto?', ['186', '206', '226', '256'], 1),
      Q('trivia', 'Em que ano {n} foi fundada?', ['2005', '2010', '2015', '2020'], 1, {e: 1}),
      Q('poll', '🏆 Prêmio da noite: a alma da festa', ['Nome 1', 'Nome 2', 'Nome 3', 'Nome 4'], null, {e: 1}),
      Q('trivia', 'Qual é o maior oceano do mundo?', ['Atlântico', 'Índico', 'Pacífico', 'Ártico'], 2),
      Q('guess', 'Quantos cafés se tomam no escritório por semana?', null, null, {unit: '', e: 1}),
      Q('trivia', 'Em que ano foi lançado o primeiro iPhone?', ['2005', '2007', '2009', '2010'], 1),
      Q('tap', ''), Q('wall', ''),
    ],
  },
  en: {
    baby: [
      Q('trivia', 'How many weeks does a full-term pregnancy last?', ['30', '36', '40', '52'], 2),
      Q('poll', 'Who will the baby look like?', ['Mom', 'Dad', 'The grandparents', 'Nobody, totally unique!']),
      Q('trivia', 'Roughly how many diapers does a newborn use per day?', ['2 or 3', '4 or 5', '8 to 12', 'More than 20'], 2),
      Q('guess', 'How much will the baby weigh at birth?', null, null, {unit: 'kg'}),
      Q('poll', 'Who will change more diapers?', ['Mom', 'Dad']),
      Q('trivia', 'Which sense is the LEAST developed at birth?', ['Sight', 'Hearing', 'Smell', 'Touch'], 0),
      Q('trivia', 'How many hours a day does a newborn sleep?', ['6 to 8', '10 to 12', '14 to 17', '20 to 22'], 2),
      Q('guess', "How many centimeters is mom's belly?", null, null, {unit: 'cm', e: 1}),
      Q('poll', 'Who will cry the most on delivery day?', ['Mom', 'Dad', 'The grandparents']),
      Q('tap', ''), Q('wall', ''),
    ],
    boda: [
      Q('trivia', "Where was {n}'s first date?", ['At the movies', 'At a restaurant', 'At the beach', 'At a party'], 1, {e: 1}),
      Q('poll', 'Shoe game: who cooks better?', ['The bride', 'The groom']),
      Q('trivia', 'On which finger is a wedding ring traditionally worn?', ['Index', 'Middle', 'Ring finger', 'Pinky'], 2),
      Q('poll', 'Shoe game: who takes longer to get ready?', ['The bride', 'The groom']),
      Q('trivia', 'How many years have {n} been together?', ['1 or 2', '3 to 5', '6 to 9', 'More than 10'], 1, {e: 1}),
      Q('poll', 'Shoe game: who falls asleep first?', ['The bride', 'The groom']),
      Q('trivia', 'A silver anniversary celebrates how many years of marriage?', ['10 years', '25 years', '40 years', '50 years'], 1),
      Q('poll', 'Shoe game: who controls the remote?', ['The bride', 'The groom']),
      Q('guess', 'How many guests came today?', null, null, {unit: '', e: 1}),
      Q('tap', ''), Q('wall', ''),
    ],
    cumple: [
      Q('trivia', "What is {n}'s favorite food?", ['Pizza', 'Arepas', 'Sushi', 'Burgers'], 1, {e: 1}),
      Q('poll', 'What superpower would {n} have?', ['Flying', 'Invisibility', 'Teleportation', 'Mind reading']),
      Q('trivia', 'Which Chinese zodiac animal matched the year 2024?', ['Tiger', 'Dragon', 'Snake', 'Horse'], 1),
      Q('guess', 'How old is {n} turning?', null, null, {unit: '', e: 1}),
      Q('trivia', 'In which country was the "Happy Birthday" melody written?', ['England', 'United States', 'Germany', 'Mexico'], 1),
      Q('poll', 'Who is the best dancer at the party?', ['Guest 1', 'Guest 2', 'Guest 3', 'Everyone!'], null, {e: 1}),
      Q('trivia', "What is {n}'s favorite color?", ['Blue', 'Red', 'Green', 'Purple'], 3, {e: 1}),
      Q('tap', ''), Q('wall', ''),
    ],
    empresa: [
      Q('trivia', 'What is the largest planet in the solar system?', ['Saturn', 'Jupiter', 'Neptune', 'Earth'], 1),
      Q('poll', '🏆 Award of the night: coworker of the year', ['Name 1', 'Name 2', 'Name 3', 'Name 4'], null, {e: 1}),
      Q('trivia', 'How many bones does the adult human body have?', ['186', '206', '226', '256'], 1),
      Q('trivia', 'What year was {n} founded?', ['2005', '2010', '2015', '2020'], 1, {e: 1}),
      Q('poll', '🏆 Award of the night: life of the party', ['Name 1', 'Name 2', 'Name 3', 'Name 4'], null, {e: 1}),
      Q('trivia', 'What is the largest ocean in the world?', ['Atlantic', 'Indian', 'Pacific', 'Arctic'], 2),
      Q('guess', 'How many coffees does the office drink per week?', null, null, {unit: '', e: 1}),
      Q('trivia', 'What year did the first iPhone come out?', ['2005', '2007', '2009', '2010'], 1),
      Q('tap', ''), Q('wall', ''),
    ],
  },
};

const evText = (type, k) => ((EVT[L] || EVT.es)[type] || EVT.es.baby)[k];
const fillN = (s, names) => String(s || '').replace(/\{n\}/g, names || '');
const template = (type, lang) => JSON.parse(JSON.stringify(((TPL[lang] || TPL.es)[type]) || TPL.es.baby));
const isParty = type => PARTY_TYPES.includes(type);
/* preguntas que se juegan según el plan */
function playable(qs, paid) {
  const out = []; let n = 0;
  (qs || []).forEach((q, i) => {
    if (PRO_KINDS.includes(q.k)) { if (paid) out.push({...q, i}); return; }
    if (paid || n < FREE_QS) { out.push({...q, i}); n++; }
  });
  return out;
}
