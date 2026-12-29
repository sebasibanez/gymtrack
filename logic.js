(function (root) {
  'use strict';

  var LB_PER_KG = 2.20462;

  function convert(w, from, to) {
    if (from === to) return w;
    var v = from === 'kg' ? w * LB_PER_KG : w / LB_PER_KG;
    return Math.round(v * 10) / 10;
  }

  function normalize(text) {
    return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/(\d),(\d)/g, '$1.$2').replace(/[^a-z0-9.\s]/g, ' ')
      .replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
  }

  var UNITS = { cero: 0, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  var TENS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  var HUNDREDS = { cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500 };

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function wordsToDigits(text) {
    var t = text.split(' '), out = [], i = 0;
    while (i < t.length) {
      var n = null, w = t[i];
      if (has(HUNDREDS, w)) { n = HUNDREDS[w]; i++; }
      if (i < t.length && has(TENS, t[i])) {
        n = (n || 0) + TENS[t[i]]; i++;
        if (t[i] === 'y' && has(UNITS, t[i + 1]) && UNITS[t[i + 1]] < 10) { n += UNITS[t[i + 1]]; i += 2; }
      } else if (i < t.length && has(UNITS, t[i])) { n = (n || 0) + UNITS[t[i]]; i++; }
      if (n === null) { out.push(w); i++; } else out.push(String(n));
    }
    return out.join(' ');
  }

  function findExercise(text, exercises) {
    var padded = ' ' + text + ' ', best = null, len = 0;
    Object.keys(exercises).forEach(function (id) {
      var e = exercises[id];
      [e.name].concat(e.aliases || []).forEach(function (a) {
        var n = normalize(a);
        if (n.length > len && padded.indexOf(' ' + n + ' ') !== -1) { best = id; len = n.length; }
      });
    });
    return best;
  }

  // Convierte una frase dictada en {ex, weight, reps, sets, unit}; lo que no se entiende queda en null.
  function parseSet(input, exercises) {
    var text = wordsToDigits(normalize(input));
    var res = { ex: findExercise(text, exercises), weight: null, reps: null, sets: 1, unit: null };
    var s = ' ' + text + ' ';
    var NUM = '(\\d+(?:\\.\\d+)?)';

    function take(re, fn) {
      var m = s.match(re);
      if (m) { fn(m); s = s.replace(m[0], ' '); }
    }

    take(new RegExp(' (\\d+) series?(?: de)?(?= )'), function (m) { res.sets = Number(m[1]); });
    take(new RegExp(' (\\d+) ?x ?(\\d+)(?= )'), function (m) { res.sets = Number(m[1]); res.reps = Number(m[2]); });
    take(new RegExp(' ' + NUM + ' ?(libras?|lbs?|kilogramos?|kilos?|kg)(?= )'), function (m) {
      res.weight = Number(m[1]); res.unit = m[2].charAt(0) === 'k' ? 'kg' : 'lb';
    });
    take(new RegExp(' (\\d+) ?(?:repeticiones|repeticion|reps?|veces|segundos?|minutos?)(?= )'), function (m) { res.reps = Number(m[1]); });
    if (res.weight === null) take(new RegExp(' (?:con|peso(?: de)?) ' + NUM + '(?= )'), function (m) { res.weight = Number(m[1]); });

    var left = (s.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    if (res.weight === null && res.reps === null && left.length >= 2) {
      // Sin etiquetas: el número mayor es el peso ("hice 5 de mancuerna de 35")
      res.weight = Math.max(left[0], left[1]);
      res.reps = Math.min(left[0], left[1]);
    } else {
      if (res.reps === null && left.length) res.reps = left.shift();
      if (res.weight === null && left.length) res.weight = left.shift();
    }
    if (res.reps !== null) res.reps = Math.round(res.reps);
    res.sets = Math.min(Math.max(res.sets, 1), 10);
    return res;
  }

  function e1rm(w, reps) {
    return reps <= 1 ? w : Math.round(w * (1 + reps / 30) * 10) / 10;
  }

  // Agrupa las series de un ejercicio por fecha (orden ascendente), convertidas a la unidad pedida.
  function sessions(sets, exId, unit) {
    var by = {};
    sets.forEach(function (x) {
      if (x.ex !== exId) return;
      (by[x.date] = by[x.date] || []).push({ id: x.id, w: convert(x.w, x.u, unit), r: x.r });
    });
    return Object.keys(by).sort().map(function (d) {
      var list = by[d];
      return {
        date: d, sets: list,
        top: Math.max.apply(null, list.map(function (x) { return x.w; })),
        best1rm: Math.max.apply(null, list.map(function (x) { return e1rm(x.w, x.r); })),
        bestReps: Math.max.apply(null, list.map(function (x) { return x.r; }))
      };
    });
  }

  function increment(exercise, unit) {
    if (unit === 'lb') return exercise.inc;
    return { 2.5: 1.25, 5: 2.5, 10: 5 }[exercise.inc] || 2.5;
  }

  // Doble progresión. history = sesiones anteriores a hoy.
  function suggest(history, slot, exercise, unit) {
    if (!history.length && exercise.bodyweight) {
      return { kind: 'start', weight: null, reps: slot.min, text: 'Primera vez: busca entre ' + slot.min + ' y ' + slot.max + ' ' + (exercise.unit || 'reps') + ' con buena técnica.' };
    }
    if (!history.length) {
      return { kind: 'start', weight: null, reps: slot.min, text: 'Primera vez: elige un peso con el que hagas ' + slot.min + '-' + slot.max + ' y te sobren 2 repeticiones.' };
    }
    var last = history[history.length - 1];
    function working(sess) { return sess.sets.filter(function (x) { return x.w === sess.top; }); }
    var work = working(last);
    var minReps = Math.min.apply(null, work.map(function (x) { return x.r; }));
    var inc = increment(exercise, unit);
    var allTop = work.every(function (x) { return x.r >= slot.max; });

    if (work.length >= slot.sets && allTop) {
      if (exercise.unit === 'min') return { kind: 'up', weight: last.top, reps: slot.max, text: 'Llegaste al máximo: sube la intensidad o el tiempo.' };
      if (exercise.bodyweight && !exercise.unit && !last.top) return { kind: 'up', weight: 0, reps: slot.max, text: '¡Lo dominas! Pasa a una variante más difícil o añade peso.' };
      if (exercise.unit === 's') return { kind: 'up', weight: last.top, reps: slot.max, text: 'Aguantaste el máximo en todas: hazla más difícil o añade un disco.' };
      return { kind: 'up', weight: last.top + inc, reps: slot.min, text: '¡Sube peso! +' + inc + ' ' + unit + ' y vuelve a ' + slot.min + ' reps.' };
    }
    var prev = history[history.length - 2];
    function failed(sess) { return sess && working(sess).every(function (x) { return x.r < slot.min; }); }
    if (last.top > 0 && failed(last) && failed(prev) && prev.top === last.top) {
      var step = inc / 2;
      return { kind: 'down', weight: Math.round(last.top * 0.9 / step) * step, reps: slot.min, text: 'Dos sesiones por debajo del rango: baja un 10 % y reconstruye.' };
    }
    if (allTop) {
      return { kind: 'keep', weight: last.top, reps: slot.max, text: 'Completa las ' + slot.sets + ' series con ' + slot.max + ' para subir peso.' };
    }
    var target = Math.max(slot.min, Math.min(slot.max, minReps + 1));
    return { kind: 'keep', weight: last.top, reps: target, text: (last.top ? 'Mismo peso, intenta ' : 'Intenta ') + target + ' ' + (exercise.unit || 'reps') + ' en cada serie.' };
  }

  function nextDay(sets, plan, today) {
    var todays = sets.filter(function (x) { return x.date === today && x.day; });
    if (todays.length) return todays[todays.length - 1].day;
    var past = sets.filter(function (x) { return x.date < today && x.day; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (!past.length) return plan[0].id;
    var last = past[past.length - 1].day;
    var i = plan.findIndex(function (d) { return d.id === last; });
    return plan[(i + 1) % plan.length].id;
  }

  root.GymLogic = { convert: convert, normalize: normalize, parseSet: parseSet, e1rm: e1rm, sessions: sessions, suggest: suggest, increment: increment, nextDay: nextDay };
})(window);
