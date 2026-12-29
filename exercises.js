(function (root) {
  'use strict';

  // Catálogo. Cada línea: id | nombre | equipo | técnica | otros nombres (separados por ;) | opciones
  // Opciones: b = sin peso, s = se anota en segundos, m = se anota en minutos, G = ejercicio grande (más descanso)
  // No cambies un id ya publicado: el historial guardado depende de él.
  var CATALOG = {
    'Pecho': [
      'pushup|Flexiones|Sin equipo|Cuerpo en línea recta y codos a unos 45°. Baja hasta casi tocar el suelo.|flexion;lagartijas;push ups;push up|b',
      'pushup_knee|Flexiones de rodillas|Sin equipo|Igual que la flexión normal, con las rodillas apoyadas y la cadera alineada.|lagartijas de rodillas|b',
      'pushup_incline|Flexiones inclinadas|Silla o banco|Manos en un banco firme. Cuanto más alto el apoyo, más fácil.|flexiones con manos elevadas|b',
      'pushup_decline|Flexiones declinadas|Silla o banco|Pies elevados; aprieta el abdomen para no hundir la cadera.|flexiones con pies elevados|b',
      'pushup_diamond|Flexiones diamante|Sin equipo|Manos juntas bajo el pecho y codos cerca del cuerpo.|diamond push ups|b',
      'pushup_wide|Flexiones abiertas|Sin equipo|Manos más anchas que los hombros, sin abrir los codos a 90°.|flexiones anchas|b',
      'pushup_archer|Flexiones arquero|Sin equipo|Carga el peso en un brazo mientras el otro queda estirado. Cuenta por lado.|archer push ups|b',
      'floorpress|Press en el suelo con mancuernas|Mancuernas|Acostado en el suelo; pausa cuando los codos lo toquen.|floor press;press en el suelo|G',
      'dbfly|Aperturas con mancuernas|Mancuernas|Codos algo flexionados y fijos; abre hasta sentir el estiramiento.|aperturas;dumbbell fly',
      'inclinefly|Aperturas inclinadas|Mancuernas|Banco a 30°, peso ligero y bajada lenta.|incline fly',
      'pullover|Pullover con mancuerna|Mancuernas|Lleva la mancuerna detrás de la cabeza sin arquear la espalda.|pullover',
      'inclinebar|Press inclinado con barra|Barra|Banco a 30°; baja la barra a la parte alta del pecho.|incline barbell press|G',
      'declinebar|Press declinado con barra|Barra|Baja a la parte baja del pecho; usa ayudante o seguros.|press declinado;decline press|G',
      'chestpress|Press de pecho en máquina|Máquina|Asiento a la altura del pecho medio; no despegues la espalda.|press en maquina;chest press|G',
      'smithbench|Press de banca en Smith|Máquina|Coloca el banco para que la barra baje al pecho medio.|press smith|G',
      'pecdeck|Pec deck|Máquina|Junta los brazos apretando el pecho y vuelve despacio.|contractora;mariposa',
      'crossover|Cruce de poleas|Polea|Un paso adelante, codos algo flexionados; junta las manos al frente.|cruces en polea;cable crossover',
      'bandpress|Press de pecho con banda|Banda elástica|Banda por detrás de la espalda; empuja al frente y vuelve lento.|press con banda',
      'chestdip|Fondos en paralelas|Paralelas|Inclina el torso para usar más el pecho; baja sin dolor de hombro.|fondos de pecho;chest dips|bG'
    ],
    'Espalda': [
      'pullup|Dominadas|Barra de dominadas|Palmas al frente; lleva el pecho a la barra sin balancearte.|dominada;pull ups;pull up|bG',
      'chinup|Dominadas supinas|Barra de dominadas|Palmas hacia ti; baja hasta estirar los brazos.|chin ups;chin up|bG',
      'negpullup|Dominadas negativas|Barra de dominadas|Sube con un salto y baja en 3-5 segundos. Ideal para lograr la primera.|negativas|b',
      'assistpullup|Dominadas asistidas|Máquina|Usa la ayuda mínima que te permita buena técnica. Déjala sin peso al anotar.|dominadas en maquina|bG',
      'deadhang|Colgarse de la barra|Barra de dominadas|Hombros activos y agarre firme.|dead hang|bs',
      'invrow|Remo invertido|Barra|Cuerpo recto bajo una barra firme; lleva el pecho hacia ella.|inverted row;remo australiano|b',
      'dbrow|Remo con mancuerna a una mano|Mancuernas|Espalda recta; lleva el codo hacia la cadera. Cuenta por lado.|remo con mancuerna;dumbbell row|G',
      'chestrow|Remo con pecho apoyado|Mancuernas|Pecho en un banco inclinado; rema sin impulso.|chest supported row|G',
      'tbar|Remo en T|Barra|Torso inclinado y firme; junta las escápulas arriba.|t bar row|G',
      'pendlay|Remo Pendlay|Barra|La barra vuelve al suelo en cada repetición; torso casi horizontal.|pendlay row|G',
      'machinerow|Remo en máquina|Máquina|Pecho pegado al respaldo; lleva los codos atrás.|machine row|G',
      'closepulldown|Jalón con agarre cerrado|Polea|Lleva el agarre a la parte alta del pecho sin balancearte.|jalon cerrado|G',
      'straightpull|Jalón con brazos rectos|Polea|Brazos casi rectos; baja la barra hasta los muslos.|pullover en polea;straight arm pulldown',
      'bandrow|Remo con banda|Banda elástica|Banda en los pies o en un anclaje firme; junta las escápulas.|band row',
      'bandpulldown|Jalón con banda|Banda elástica|Ancla la banda arriba en un punto firme; baja los codos a las costillas.|',
      'superman|Superman|Sin equipo|Boca abajo, levanta brazos y piernas; pausa un segundo.|supermans|b',
      'backext|Hiperextensiones|Banco romano|Baja con la espalda neutra y sube apretando glúteos, sin arquear de más.|extension lumbar;back extension|b',
      'goodmorning|Buenos días|Barra|Cadera atrás y espalda recta; empieza muy ligero.|good morning|G',
      'shrug|Encogimientos de hombros|Mancuernas|Sube los hombros hacia las orejas, sin girarlos.|encogimientos;trapecio;shrugs'
    ],
    'Hombro': [
      'dbohp|Press de hombro con mancuernas|Mancuernas|Abdomen firme; sube sin arquear la zona lumbar.|press hombro mancuernas;dumbbell shoulder press|G',
      'arnold|Press Arnold|Mancuernas|Empieza con las palmas hacia ti y gira mientras subes.|arnold press|G',
      'machineohp|Press de hombro en máquina|Máquina|Agarres a la altura de los hombros y espalda apoyada.|hombro en maquina|G',
      'pike|Flexiones en pica|Sin equipo|Cadera alta en forma de V invertida; baja la cabeza entre las manos.|pike push ups|b',
      'hspu|Flexiones en parada de manos|Sin equipo|Contra la pared; solo si ya dominas las flexiones en pica.|handstand push ups|b',
      'frontraise|Elevaciones frontales|Mancuernas|Sube al frente hasta la altura del hombro, sin impulso.|elevacion frontal;front raise|',
      'cablelateral|Elevaciones laterales en polea|Polea|Polea baja, un brazo a la vez, tensión constante.|laterales en polea',
      'bandlateral|Elevaciones laterales con banda|Banda elástica|Pisa la banda y sube hasta la altura del hombro.|laterales con banda',
      'reversefly|Pájaros con mancuernas|Mancuernas|Torso inclinado; abre los brazos sin tirar de la espalda.|pajaros;reverse fly;hombro posterior',
      'reversedeck|Pec deck inverso|Máquina|Pecho apoyado; abre hacia atrás con los codos suaves.|reverse pec deck',
      'facepull|Face pull|Polea|Tira de la cuerda hacia la cara con los codos altos.|face pulls',
      'bandapart|Aperturas con banda|Banda elástica|Brazos al frente; separa la banda juntando las escápulas.|pull apart;band pull apart',
      'uprightrow|Remo al mentón|Barra|Agarre ancho y codos hasta la altura del hombro; para si molesta.|remo al cuello;upright row'
    ],
    'Bíceps': [
      'barcurl|Curl con barra|Barra|Codos pegados al costado, sin balancear el torso.|barbell curl;curl barra',
      'ezcurl|Curl con barra Z|Barra|Agarre cómodo para las muñecas; baja lento.|curl barra z;ez curl',
      'preacher|Curl predicador|Máquina|Brazos apoyados; no estires de golpe abajo.|predicador;preacher curl',
      'inclinecurl|Curl inclinado|Mancuernas|Banco a 45-60°, brazos colgando y codos quietos.|incline curl',
      'concentration|Curl concentrado|Mancuernas|Codo apoyado en el muslo; aprieta arriba.|concentration curl',
      'cablecurl|Curl en polea|Polea|Codos fijos y tensión constante.|cable curl',
      'bandcurl|Curl con banda|Banda elástica|Pisa la banda; sube y baja controlado.|curl con bandas',
      'towelcurl|Curl con mochila|Mochila|Carga una mochila con libros y sube sin impulso. Pésala para anotar.|curl mochila'
    ],
    'Tríceps': [
      'skull|Press francés|Barra|Baja la barra hacia la frente con los codos quietos.|rompecraneos;skull crusher',
      'closebench|Press de banca con agarre cerrado|Barra|Manos al ancho de hombros y codos cerca del cuerpo.|press cerrado;agarre cerrado;close grip bench|G',
      'ropepush|Extensión de tríceps con cuerda|Polea|Separa la cuerda abajo y aprieta un segundo.|triceps con cuerda;cuerda triceps',
      'overheaddb|Extensión de tríceps sobre la cabeza|Mancuernas|Una mancuerna con las dos manos; codos apuntando arriba.|copa;triceps sobre la cabeza',
      'kickback|Patada de tríceps|Mancuernas|Brazo pegado al torso; estira por completo.|patada triceps;kickback',
      'chairdip|Fondos en silla|Silla o banco|Silla firme contra la pared; baja hasta donde el hombro esté cómodo.|fondos en banco;bench dips|b',
      'bandtri|Extensión de tríceps con banda|Banda elástica|Ancla la banda arriba y estira los brazos hacia abajo.|triceps con banda',
      'closepush|Flexiones cerradas|Sin equipo|Manos al ancho de hombros y codos rozando el cuerpo.|flexiones de triceps|b'
    ],
    'Antebrazo': [
      'wristcurl|Curl de muñeca|Mancuernas|Antebrazo apoyado; mueve solo la muñeca.|wrist curl;antebrazo',
      'reversewrist|Curl de muñeca inverso|Mancuernas|Palmas hacia abajo y peso ligero.|reverse wrist curl',
      'reversecurl|Curl inverso|Barra|Palmas hacia abajo y codos fijos.|reverse curl',
      'farmer|Paseo del granjero|Mancuernas|Camina erguido con peso en cada mano. Se anota en segundos.|farmer walk;farmers walk|s'
    ],
    'Pierna': [
      'airsquat|Sentadilla sin peso|Sin equipo|Baja hasta donde mantengas la espalda firme y los talones en el suelo.|sentadilla libre;air squat|b',
      'goblet|Sentadilla goblet|Mancuernas|Mancuerna pegada al pecho; codos por dentro de las rodillas.|goblet squat;goblet|G',
      'frontsquat|Sentadilla frontal|Barra|Codos altos y torso erguido. Usa los seguros del rack.|front squat|G',
      'hack|Sentadilla hack|Máquina|Espalda apoyada; baja controlado.|hack squat;hack|G',
      'smithsquat|Sentadilla en Smith|Máquina|Pies algo adelantados; baja sin despegar talones.|smith squat|G',
      'sumosquat|Sentadilla sumo|Mancuernas|Pies abiertos y rodillas hacia las puntas.|sumo squat|G',
      'jumpsquat|Sentadilla con salto|Sin equipo|Cae suave, con las rodillas flexionadas.|jump squat|b',
      'wallsit|Sentadilla en pared|Sin equipo|Espalda en la pared y rodillas a 90°.|wall sit;silla en la pared|bs',
      'pistol|Sentadilla a una pierna|Sin equipo|Usa apoyo al principio. Cuenta por pierna.|pistol squat;pistol|b',
      'lunge|Zancadas|Sin equipo|Paso largo y torso erguido. Cuenta por pierna.|zancada;desplantes;lunges|b',
      'dblunge|Zancadas con mancuernas|Mancuernas|Anota el peso de una mancuerna y las reps por pierna.|desplantes con mancuernas|G',
      'revlunge|Zancada hacia atrás|Sin equipo|Paso atrás; más amable con las rodillas.|zancadas hacia atras;reverse lunge|b',
      'sidelunge|Zancada lateral|Sin equipo|Un paso al lado, cadera atrás y la otra pierna recta.|side lunge|b',
      'stepup|Subidas al banco|Silla o banco|Sube empujando con la pierna de arriba; usa un apoyo firme.|step up;step ups|b',
      'dbrdl|Peso muerto rumano con mancuernas|Mancuernas|Cadera atrás y mancuernas pegadas a las piernas.|rumano con mancuernas|G',
      'slrdl|Peso muerto a una pierna|Mancuernas|Cadera cuadrada al suelo; ve lento para el equilibrio.|single leg deadlift',
      'sumodl|Peso muerto sumo|Barra|Pies abiertos, pecho arriba y empuja el suelo.|sumo deadlift|G',
      'trapdl|Peso muerto con barra hexagonal|Barra|Pecho arriba y empuja con las piernas.|trap bar|G',
      'seatedcurl|Curl femoral sentado|Máquina|Ajusta el rodillo sobre los tobillos; vuelve despacio.|femoral sentado',
      'slidecurl|Curl femoral deslizante|Toalla|Talones en una toalla sobre piso liso; cadera siempre arriba.|curl femoral con toalla|b',
      'nordic|Curl nórdico|Sin equipo|Sujeta bien los tobillos y baja lo más lento posible.|nordic curl|b',
      'adductor|Aductores en máquina|Máquina|Junta las piernas sin rebotar.|aductores;adductor',
      'calfbw|Elevación de gemelos sin peso|Sin equipo|En un escalón para más recorrido; pausa arriba.|gemelos sin peso;pantorrillas sin peso|b',
      'seatedcalf|Gemelos sentado|Máquina|Estira abajo un segundo y aprieta arriba.|seated calf raise'
    ],
    'Glúteo': [
      'bridge|Puente de glúteo|Sin equipo|Empuja con los talones y aprieta arriba sin arquear la espalda.|puente;puente de gluteos;glute bridge|b',
      'slbridge|Puente a una pierna|Sin equipo|Cadera nivelada. Cuenta por pierna.|single leg bridge|b',
      'dbthrust|Hip thrust con mancuerna|Mancuernas|Espalda en un sofá o banco firme; mancuerna sobre la cadera.|hip thrust en casa|G',
      'kick4|Patada de glúteo|Sin equipo|A cuatro apoyos; sube el talón sin arquear la espalda.|patada de gluteos;donkey kick|b',
      'cablekick|Patada de glúteo en polea|Polea|Torso firme; lleva la pierna atrás sin balanceo.|gluteo en polea',
      'abductor|Abductores en máquina|Máquina|Abre controlado y vuelve despacio.|abductores;abductor',
      'clamshell|Almejas|Sin equipo|De lado y con los pies juntos; abre la rodilla sin girar la cadera.|clamshell|b',
      'bandwalk|Pasos laterales con banda|Banda elástica|Banda sobre las rodillas; mantén la tensión.|caminata lateral con banda|b',
      'kbswing|Swing con kettlebell|Kettlebell|El impulso sale de la cadera, no de los brazos.|kettlebell swing;swing|G'
    ],
    'Core': [
      'crunch|Abdominales|Sin equipo|Sube despegando las escápulas, sin tirar del cuello.|crunch;crunches;abdominal|b',
      'situp|Abdominales completos|Sin equipo|Sube con control y baja vértebra a vértebra.|sit ups;sit up|b',
      'bicycle|Abdominales bicicleta|Sin equipo|Lleva el codo hacia la rodilla contraria, sin prisa.|bicicleta abdominal;bicycle crunch|b',
      'revcrunch|Crunch inverso|Sin equipo|Lleva las rodillas al pecho y despega la cadera.|abdominales inversos;reverse crunch|b',
      'sideplank|Plancha lateral|Sin equipo|Cadera alta y cuerpo recto. Cuenta por lado.|side plank|bs',
      'hollow|Hollow hold|Sin equipo|Zona lumbar pegada al suelo; brazos y piernas extendidos.|hollow|bs',
      'deadbug|Dead bug|Sin equipo|Baja brazo y pierna contrarios sin despegar la espalda.|bicho muerto|b',
      'birddog|Bird dog|Sin equipo|Estira brazo y pierna contrarios con la cadera quieta.|perro de caza|b',
      'russian|Giros rusos|Sin equipo|Gira desde el torso, no solo con los brazos.|russian twist|b',
      'climber|Escaladores|Sin equipo|Manos bajo los hombros y cadera baja. Se anota en segundos.|mountain climbers;mountain climber|bs',
      'flutter|Patadas de tijera|Sin equipo|Zona lumbar pegada al suelo. Se anota en segundos.|tijeras;flutter kicks|bs',
      'vup|V-ups|Sin equipo|Sube piernas y torso a la vez; baja con control.|v ups;abdominales en v|b',
      'hangraise|Elevaciones de piernas colgado|Barra de dominadas|Sin balanceo; sube llevando la pelvis hacia ti.|piernas colgado;hanging leg raise|b',
      'hangknee|Elevaciones de rodillas colgado|Barra de dominadas|Lleva las rodillas al pecho sin impulso.|rodillas colgado;hanging knee raise|b',
      'abwheel|Rueda abdominal|Rueda|Desde las rodillas; no dejes caer la zona lumbar.|ab wheel;rueda|b',
      'cablecrunch|Crunch en polea|Polea|De rodillas; dobla el torso, no la cadera.|abdominales en polea;cable crunch',
      'pallof|Press Pallof|Polea|Empuja al frente sin dejar que el cable te gire.|pallof press;pallof',
      'woodchop|Leñador en polea|Polea|Gira con el torso, con los brazos casi rectos.|lenador;woodchopper'
    ],
    'Cuerpo completo': [
      'burpee|Burpees|Sin equipo|Mantén el ritmo y cae suave en el salto.|burpee|b',
      'thruster|Thruster|Mancuernas|Sentadilla y press en un solo movimiento.|thrusters|G',
      'clean|Cargada de potencia|Barra|Técnica exigente: aprende con un entrenador y poco peso.|power clean;cargada|G',
      'pushpress|Push press|Barra|Pequeño impulso de piernas y termina con los hombros.|press con impulso|G',
      'getup|Levantamiento turco|Kettlebell|Lento y con la vista en la pesa. Cuenta por lado.|turkish get up',
      'bearcrawl|Caminata de oso|Sin equipo|Rodillas a un palmo del suelo. Se anota en segundos.|bear crawl|bs',
      'boxjump|Saltos al cajón|Silla o banco|Usa un cajón estable, nunca una silla ligera; baja caminando.|box jump;box jumps|b',
      'battlerope|Cuerdas de batalla|Cuerdas|Rodillas flexionadas y abdomen firme. Se anota en segundos.|battle ropes|bs'
    ],
    'Cardio': [
      'treadmill|Caminadora|Máquina|Con inclinación trabajas más sin correr.|cinta;trotadora;treadmill|bm',
      'run|Correr|Sin equipo|Ritmo en el que puedas hablar; sube el tiempo poco a poco.|trotar;running|bm',
      'walk|Caminar|Sin equipo|Paso rápido y constante.|caminata;walking|bm',
      'bike|Bicicleta|Máquina|Asiento a la altura de la cadera.|bicicleta estatica;spinning;bike|bm',
      'elliptical|Elíptica|Máquina|Postura erguida; empuja también con los brazos.|eliptica;elliptical|bm',
      'rower|Máquina de remo|Máquina|Primero piernas, luego espalda y al final brazos.|remoergometro;rowing machine|bm',
      'stairs|Escaladora|Máquina|No cargues el peso en los pasamanos.|escalera;stairmaster|bm',
      'rope|Saltar la cuerda|Cuerda de saltar|Saltos bajos y muñecas sueltas.|cuerda de saltar;saltar cuerda;jump rope|bm',
      'jacks|Saltos de tijera|Sin equipo|Cae suave. Se anota en segundos.|jumping jacks|bs',
      'highknees|Rodillas altas|Sin equipo|Corre en el sitio subiendo las rodillas. Se anota en segundos.|high knees;skipping|bs'
    ]
  };

  // Equipo de los ejercicios del plan original (definidos en data.js)
  var BASE = {
    bench: 'Barra', bbrow: 'Barra', incline: 'Mancuernas', lateral: 'Mancuernas', curl: 'Mancuernas', triext: 'Polea', squat: 'Barra', rdl: 'Barra',
    legpress: 'Máquina', legcurl: 'Máquina', calf: 'Máquina', plank: 'Sin equipo', ohp: 'Barra', pulldown: 'Polea', dbbench: 'Mancuernas', cablerow: 'Polea',
    hammer: 'Mancuernas', dips: 'Paralelas', deadlift: 'Barra', bulgarian: 'Mancuernas', hipthrust: 'Barra', legext: 'Máquina', legraise: 'Sin equipo'
  };

  var E = root.GymData.EXERCISES;
  Object.keys(BASE).forEach(function (id) { E[id].equip = BASE[id]; });
  Object.keys(CATALOG).forEach(function (group) {
    CATALOG[group].forEach(function (line) {
      var p = line.split('|'), opt = p[5] || '';
      function on(c) { return opt.indexOf(c) !== -1; }
      var e = { name: p[1], group: group, equip: p[2], tip: p[3], aliases: p[4] ? p[4].split(';') : [], inc: /^(Hombro|Antebrazo)$/.test(group) && !on('G') ? 2.5 : 5, rest: on('G') ? 120 : 75 };
      if (on('b')) e.bodyweight = true;
      if (on('s')) e.unit = 's';
      if (on('m')) e.unit = 'min';
      E[p[0]] = e;
    });
  });

  // Ejercicios con foto: fotos/<id>-0.jpg y fotos/<id>-1.jpg
  'bench bbrow incline lateral curl triext squat rdl legpress legcurl calf plank ohp pulldown dbbench cablerow hammer dips deadlift bulgarian hipthrust legext legraise pushup pushup_incline pushup_decline pushup_wide floorpress dbfly inclinefly pullover inclinebar declinebar chestpress smithbench pecdeck crossover chestdip pullup chinup invrow dbrow chestrow tbar machinerow closepulldown straightpull superman backext goodmorning shrug dbohp arnold machineohp hspu frontraise cablelateral bandlateral reversefly reversedeck facepull bandapart uprightrow barcurl ezcurl preacher inclinecurl concentration cablecurl skull closebench ropepush overheaddb kickback chairdip closepush wristcurl reversewrist reversecurl farmer airsquat goblet frontsquat hack smithsquat sumosquat jumpsquat pistol lunge dblunge revlunge stepup dbrdl slrdl sumodl trapdl seatedcurl slidecurl adductor seatedcalf bridge slbridge kick4 cablekick abductor bandwalk kbswing crunch situp bicycle revcrunch sideplank deadbug russian climber flutter vup hangraise abwheel cablecrunch pallof woodchop thruster clean pushpress getup boxjump battlerope treadmill bike elliptical rower stairs rope'
    .split(' ').forEach(function (id) { E[id].photo = true; });

  var FREE = ['Sin equipo', 'Silla o banco', 'Toalla', 'Mochila'];
  var HOME = FREE.concat(['Mancuernas', 'Banda elástica', 'Kettlebell', 'Barra de dominadas', 'Rueda', 'Cuerda de saltar']);
  var HOME_ONLY = FREE.concat(['Banda elástica', 'Cuerda de saltar']);

  root.GymData.GROUPS = Object.keys(CATALOG);
  root.GymData.PLACES = [['all', 'Todos'], ['gym', 'Gimnasio'], ['home', 'Casa'], ['free', 'Casa sin equipo']];
  root.GymData.inPlace = function (e, place) {
    if (place === 'all' || !e.equip) return true;
    if (place === 'gym') return HOME_ONLY.indexOf(e.equip) === -1;
    return (place === 'free' ? FREE : HOME).indexOf(e.equip) !== -1;
  };
  // Series y rango iniciales al añadir un ejercicio al plan
  root.GymData.newSlot = function (id, e) {
    if (e.unit === 'min') return { ex: id, sets: 1, min: 15, max: 30 };
    if (e.unit === 's') return { ex: id, sets: 3, min: 20, max: 45 };
    return { ex: id, sets: 3, min: 8, max: e.bodyweight ? 15 : 12 };
  };
})(window);
