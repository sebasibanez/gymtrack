(function (root) {
  'use strict';

  // inc: cuánto subir (en libras; en kg se usa la mitad redondeada)
  function ex(name, group, inc, rest, tip, aliases, extra) {
    return Object.assign({ name: name, group: group, inc: inc, rest: rest, tip: tip, aliases: aliases }, extra || {});
  }

  var EXERCISES = {
    bench: ex('Press de banca', 'Pecho', 5, 150, 'Escápulas juntas y abajo, pies firmes. Baja la barra al pecho medio con los codos a unos 45-70°.', ['press de banca', 'press banca', 'bench press', 'banca', 'bench', 'press de pecho', 'press plano']),
    bbrow: ex('Remo con barra', 'Espalda', 5, 120, 'Espalda recta, torso inclinado. Lleva la barra hacia el ombligo sin dar tirones.', ['remo con barra', 'barbell row', 'remo']),
    incline: ex('Press inclinado con mancuernas', 'Pecho', 5, 120, 'Banco a 30°. Baja hasta sentir el estiramiento del pecho.', ['press inclinado con mancuernas', 'press inclinado', 'incline press', 'banca inclinada', 'inclinado']),
    lateral: ex('Elevaciones laterales', 'Hombro', 2.5, 75, 'Sube con los codos hasta la altura del hombro, sin impulso. Peso ligero y control.', ['elevaciones laterales', 'elevacion lateral', 'laterales de mancuerna', 'laterales', 'lateral raise', 'lateral']),
    curl: ex('Curl de bíceps', 'Bíceps', 5, 90, 'Codos quietos al costado. Baja en 2-3 segundos.', ['curl de biceps', 'curl biceps', 'bicep curl', 'biceps curl', 'curl con mancuerna', 'curl', 'biceps', 'bicep']),
    triext: ex('Extensión de tríceps', 'Tríceps', 5, 90, 'Codos fijos; extiende por completo y aprieta abajo.', ['extension de triceps', 'extensiones de triceps', 'triceps extension', 'tricep extension', 'jalon de triceps', 'pushdown', 'triceps', 'tricep']),
    squat: ex('Sentadilla', 'Pierna', 10, 180, 'Pies al ancho de hombros, rodillas siguiendo la punta del pie, espalda firme. Usa los seguros del rack.', ['sentadillas', 'sentadilla', 'squats', 'squat']),
    rdl: ex('Peso muerto rumano', 'Pierna', 10, 150, 'Cadera atrás, rodillas casi rectas, barra pegada a las piernas.', ['peso muerto rumano', 'romanian deadlift', 'rumano', 'rdl']),
    legpress: ex('Prensa de piernas', 'Pierna', 10, 150, 'No despegues la cadera ni bloquees las rodillas de golpe.', ['prensa de piernas', 'prensa', 'leg press']),
    legcurl: ex('Curl femoral', 'Pierna', 5, 90, 'Cadera pegada al banco; baja lento.', ['curl femoral', 'curl de pierna', 'leg curl', 'femoral']),
    calf: ex('Elevación de gemelos', 'Pierna', 10, 60, 'Pausa abajo estirando y arriba apretando.', ['elevacion de gemelos', 'gemelos', 'pantorrillas', 'calf raise', 'calves']),
    plank: ex('Plancha', 'Core', 5, 60, 'Cuerpo en línea recta, abdomen y glúteos apretados. Se anota en segundos.', ['plancha', 'plank'], { bodyweight: true, unit: 's' }),
    ohp: ex('Press militar', 'Hombro', 5, 150, 'Glúteos y abdomen firmes, no arquees la zona lumbar.', ['press militar', 'press de hombro', 'press de hombros', 'overhead press', 'shoulder press', 'militar']),
    pulldown: ex('Jalón al pecho', 'Espalda', 5, 120, 'Baja los codos hacia las costillas; no te balancees.', ['jalon al pecho', 'jalon', 'lat pulldown', 'pulldown']),
    dbbench: ex('Press banca con mancuernas', 'Pecho', 5, 120, 'Muñecas rectas sobre los codos; anota el peso de una mancuerna.', ['press banca con mancuernas', 'press de banca con mancuernas', 'press con mancuernas', 'dumbbell press', 'dumbbell bench press']),
    cablerow: ex('Remo en polea', 'Espalda', 5, 120, 'Pecho arriba; junta las escápulas al final.', ['remo en polea', 'remo sentado', 'cable row', 'seated row']),
    hammer: ex('Curl martillo', 'Bíceps', 5, 90, 'Palmas enfrentadas, sin balancear el torso.', ['curl martillo', 'martillo', 'hammer curl', 'hammer']),
    dips: ex('Fondos o extensión sobre la cabeza', 'Tríceps', 5, 90, 'Baja controlado; para si molesta el hombro.', ['fondos', 'dips', 'extension sobre la cabeza', 'overhead extension']),
    deadlift: ex('Peso muerto', 'Pierna', 10, 180, 'Barra pegada, espalda neutra, empuja el suelo con las piernas.', ['peso muerto', 'deadlift']),
    bulgarian: ex('Sentadilla búlgara', 'Pierna', 5, 120, 'Pie trasero en el banco; anota el peso de una mancuerna y las reps por pierna.', ['sentadilla bulgara', 'bulgara', 'bulgarian split squat', 'split squat']),
    hipthrust: ex('Hip thrust', 'Glúteo', 10, 120, 'Barbilla al pecho y aprieta glúteos arriba.', ['hip thrust', 'empuje de cadera']),
    legext: ex('Extensión de cuádriceps', 'Pierna', 5, 90, 'Sube controlado y pausa un segundo arriba.', ['extension de cuadriceps', 'extension de pierna', 'leg extension', 'cuadriceps']),
    legraise: ex('Elevaciones de piernas', 'Core', 5, 60, 'Zona lumbar pegada o pelvis en retroversión; sin impulso.', ['elevaciones de piernas', 'elevacion de piernas', 'leg raise'], { bodyweight: true })
  };

  function slot(id, sets, min, max) { return { ex: id, sets: sets, min: min, max: max }; }

  var PLAN = [
    { id: 'ta', name: 'Torso A', slots: [slot('bench', 4, 6, 10), slot('bbrow', 4, 8, 10), slot('incline', 3, 8, 12), slot('lateral', 3, 12, 20), slot('curl', 3, 8, 12), slot('triext', 3, 10, 15)] },
    { id: 'pa', name: 'Pierna A', slots: [slot('squat', 4, 6, 10), slot('rdl', 3, 8, 10), slot('legpress', 3, 10, 12), slot('legcurl', 3, 10, 15), slot('calf', 4, 10, 15), slot('plank', 3, 30, 60)] },
    { id: 'tb', name: 'Torso B', slots: [slot('ohp', 4, 6, 10), slot('pulldown', 4, 8, 12), slot('dbbench', 3, 8, 12), slot('cablerow', 3, 10, 12), slot('lateral', 3, 12, 20), slot('hammer', 3, 10, 12), slot('dips', 3, 10, 15)] },
    { id: 'pb', name: 'Pierna B', slots: [slot('deadlift', 3, 5, 8), slot('bulgarian', 3, 8, 12), slot('hipthrust', 3, 8, 12), slot('legext', 3, 12, 15), slot('calf', 4, 12, 20), slot('legraise', 3, 10, 15)] }
  ];

  var TIPS = [
    ['Sobrecarga progresiva', 'Primero sube repeticiones dentro del rango. Cuando todas las series llegan al máximo con buena técnica, sube el peso y vuelve al mínimo del rango. La app te calcula la meta.'],
    ['Esfuerzo', 'Termina cada serie con 1 a 3 repeticiones en reserva. En el último set de ejercicios pequeños (curl, laterales, tríceps) puedes llegar cerca del fallo.'],
    ['Técnica antes que peso', 'Baja en 2-3 segundos, usa todo el recorrido y no rebotes. Si la técnica se rompe, esa repetición no cuenta.'],
    ['Calentamiento', '5 minutos de movimiento y 2 o 3 series ligeras antes del primer ejercicio pesado. Las series de calentamiento no hace falta anotarlas.'],
    ['Descanso entre series', '2 a 3 minutos en ejercicios grandes; 60 a 90 segundos en los pequeños.'],
    ['Volumen', 'Entre 10 y 20 series por músculo a la semana es un buen rango. Empieza por abajo y añade solo si te recuperas bien.'],
    ['Descarga', 'Cada 6 a 8 semanas, o si llevas dos semanas bajando, haz una semana con la mitad de series.'],
    ['Comida', 'Proteína: 1,6 a 2,2 g por kg de peso corporal al día. Come un poco por encima de lo que gastas para ganar músculo.'],
    ['Sueño', '7 a 9 horas. Ahí es donde creces.'],
    ['Dolor', 'El cansancio muscular es normal; un dolor agudo o articular no. Para y, si sigue, consulta a un profesional.']
  ];

  root.GymData = { EXERCISES: EXERCISES, PLAN: PLAN, TIPS: TIPS };
})(window);
