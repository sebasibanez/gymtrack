(function () {
  'use strict';

  var D = window.GymData, L = window.GymLogic;
  var KEY = 'gymtrack-v1';
  var view = document.getElementById('view');

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function fresh() { return { version: 1, unit: 'lb', sets: [], plan: clone(D.PLAN), custom: {} }; }

  function valid(s) {
    return s && s.version === 1 && (s.unit === 'lb' || s.unit === 'kg') && Array.isArray(s.sets) && Array.isArray(s.plan) && s.plan.length && s.custom &&
      s.sets.every(function (x) { return x && typeof x.ex === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.date) && isFinite(x.w) && isFinite(x.r); }) &&
      s.plan.every(function (d) { return d && d.id && d.name && Array.isArray(d.slots); });
  }

  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(KEY);
      var s = JSON.parse(raw);
      if (valid(s)) return s;
    } catch (e) { /* datos ilegibles: se guardan aparte abajo */ }
    if (raw) { try { localStorage.setItem(KEY + '-danado', raw); } catch (e) { } }
    return fresh();
  }

  var state = load();
  var ui = { tab: 'today', day: null, open: null, draft: {}, phrase: '', pending: null, progEx: null, metric: 'top', lib: { q: '', place: 'all', group: '', open: null } };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast('No se pudo guardar en este teléfono. Exporta una copia.'); }
  }

  function exercises() { return Object.assign({}, D.EXERCISES, state.custom); }
  function info(id) { return exercises()[id] || { name: id, inc: 5, rest: 90, tip: '', aliases: [] }; }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function fmtDate(s) {
    var p = s.split('-');
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('es', { day: 'numeric', month: 'short' });
  }
  function esc(v) {
    return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function setLabel(w, r, exId) {
    var u = info(exId).unit ? ' ' + info(exId).unit : '';
    return (w ? w + ' ' + state.unit + ' × ' : '') + r + (u || (w ? '' : ' reps'));
  }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3500);
  }

  // ---------- Descanso (usa la hora de fin para seguir bien tras bloquear el teléfono) ----------
  var restEnd = 0, restTick = null;
  function drawRest() {
    var left = Math.ceil((restEnd - Date.now()) / 1000);
    var box = document.getElementById('timer');
    if (left <= 0) {
      box.hidden = true;
      clearInterval(restTick);
      restTick = null;
      return;
    }
    box.hidden = false;
    document.getElementById('timer-text').textContent = 'Descanso ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }
  function startRest(seconds) {
    restEnd = Date.now() + seconds * 1000;
    if (!restTick) restTick = setInterval(drawRest, 500);
    drawRest();
  }

  // ---------- Datos ----------
  function addSets(exId, w, r, count) {
    var day = currentDay().id;
    for (var i = 0; i < count; i++) {
      state.sets.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), date: today(), day: day, ex: exId, w: w, u: state.unit, r: r });
    }
    save();
    startRest(info(exId).rest || 90);
  }

  function currentDay() {
    var id = ui.day || L.nextDay(state.sets, state.plan, today());
    return state.plan.find(function (d) { return d.id === id; }) || state.plan[0];
  }

  function suggestion(slot) {
    var past = L.sessions(state.sets, slot.ex, state.unit).filter(function (s) { return s.date < today(); });
    return { past: past, goal: L.suggest(past, slot, info(slot.ex), state.unit) };
  }

  function draftFor(slot) {
    if (!ui.draft[slot.ex]) {
      var mine = state.sets.filter(function (x) { return x.ex === slot.ex && x.date === today(); });
      var last = mine[mine.length - 1];
      var s = suggestion(slot).goal;
      ui.draft[slot.ex] = last
        ? { w: L.convert(last.w, last.u, state.unit), r: last.r }
        : { w: s.weight || 0, r: s.reps };
    }
    return ui.draft[slot.ex];
  }

  // ---------- Pantallas ----------
  function stepper(exId, field, value, unitText, label) {
    return '<div class="stepper">' +
      '<button type="button" data-act="step" data-ex="' + esc(exId) + '" data-field="' + field + '" data-dir="-1" aria-label="Menos ' + label + '">−</button>' +
      '<label><input inputmode="decimal" data-draft="' + field + '" data-ex="' + esc(exId) + '" value="' + esc(value) + '" aria-label="' + label + '"><span>' + unitText + '</span></label>' +
      '<button type="button" data-act="step" data-ex="' + esc(exId) + '" data-field="' + field + '" data-dir="1" aria-label="Más ' + label + '">+</button></div>';
  }

  function photos(id) {
    if (!info(id).photo) return '';
    return '<div class="photos">' + ['Posición 1', 'Posición 2'].map(function (label, i) {
      return '<figure><img src="fotos/' + esc(id) + '-' + i + '.jpg" alt="' + esc(info(id).name) + ': ' + label.toLowerCase() + '" loading="lazy"><figcaption class="muted">' + label + '</figcaption></figure>';
    }).join('') + '</div>';
  }

  function options(selected) {
    var all = exercises();
    return Object.keys(all).sort(function (a, b) { return all[a].name.localeCompare(all[b].name); }).map(function (id) {
      return '<option value="' + esc(id) + '"' + (id === selected ? ' selected' : '') + '>' + esc(all[id].name) + '</option>';
    }).join('');
  }

  function pendingCard() {
    var p = ui.pending;
    if (!p) return '';
    return '<form class="card" id="confirm"><h2>¿Guardo esto?</h2>' +
      '<p><select name="ex" aria-label="Ejercicio">' + (p.ex ? '' : '<option value="">Elige el ejercicio…</option>') + options(p.ex) + '</select></p>' +
      '<div class="row"><label class="grow">Peso (' + state.unit + ')<input name="w" inputmode="decimal" value="' + (p.weight === null ? '' : p.weight) + '"></label>' +
      '<label class="grow">Reps<input name="r" inputmode="numeric" value="' + (p.reps === null ? '' : p.reps) + '"></label>' +
      '<label class="grow">Series<input name="n" inputmode="numeric" value="' + p.sets + '"></label></div>' +
      '<p class="row"><button class="primary grow">Guardar</button><button type="button" data-act="cancel">Cancelar</button></p></form>';
  }

  function renderToday() {
    var day = currentDay();
    var html = '<h1>Hoy: ' + esc(day.name) + '</h1><div class="chips">' + state.plan.map(function (d) {
      return '<button type="button" data-act="day" data-id="' + esc(d.id) + '" aria-pressed="' + (d.id === day.id) + '">' + esc(d.name) + '</button>';
    }).join('') + '</div>';

    html += '<form class="card" id="dictate"><label for="phrase"><h2>Dicta tu serie</h2></label>' +
      '<p class="muted">Toca el cuadro y usa el micrófono del teclado. Ej.: “curl 35 libras 5 reps”.</p>' +
      '<div class="row"><input id="phrase" class="grow" autocomplete="off" enterkeyhint="done" value="' + esc(ui.phrase) + '"><button class="primary">Leer</button></div></form>';
    html += pendingCard();

    // Ejercicios del día, más los anotados hoy que no están en la rutina
    var slots = day.slots.slice();
    state.sets.forEach(function (x) {
      if (x.date === today() && !slots.some(function (s) { return s.ex === x.ex; })) slots.push({ ex: x.ex, sets: 3, min: 8, max: 12, extra: true });
    });

    slots.forEach(function (slot) {
      var e = info(slot.ex), open = ui.open === slot.ex, s = suggestion(slot);
      var done = state.sets.filter(function (x) { return x.ex === slot.ex && x.date === today(); });
      var goal = s.goal;
      // Miniatura solo con la tarjeta cerrada; al abrirla se ven las dos posiciones
      var thumb = e.photo && !open ? '<img class="thumb" src="fotos/' + esc(slot.ex) + '-1.jpg" alt="" loading="lazy">' : '';
      html += '<section class="card"><button type="button" class="ex-head lib-head" data-act="open" data-ex="' + esc(slot.ex) + '" aria-expanded="' + open + '">' +
        thumb + '<span><h2>' + (done.length >= slot.sets ? '✅ ' : '') + esc(e.name) + '</h2>' +
        '<span class="muted">' + (slot.extra ? 'Extra' : slot.sets + ' × ' + slot.min + '-' + slot.max + (e.unit ? ' ' + e.unit : '')) + ' · hechas ' + done.length + '</span></span></button>';
      if (open) {
        html += photos(slot.ex);
        var last = s.past[s.past.length - 1];
        if (last) html += '<p class="muted">Última vez (' + fmtDate(last.date) + '): ' + last.sets.map(function (x) { return esc(setLabel(x.w, x.r, slot.ex)); }).join(', ') + '</p>';
        html += '<p class="goal ' + goal.kind + '">' + (goal.weight ? 'Meta: ' + esc(setLabel(goal.weight, goal.reps, slot.ex)) + '. ' : '') + esc(goal.text) + '</p>';
        var d = draftFor(slot);
        html += stepper(slot.ex, 'w', d.w, state.unit, 'peso') + stepper(slot.ex, 'r', d.r, e.unit || 'reps', e.unit ? 'tiempo' : 'repeticiones');
        html += '<p><button type="button" class="primary" style="width:100%" data-act="log" data-ex="' + esc(slot.ex) + '">Guardar serie ' + (done.length + 1) + '</button></p>';
        html += '<p class="muted">💡 ' + esc(e.tip) + '</p>';
      }
      if (done.length) {
        html += '<div class="done">' + done.map(function (x) {
          return '<button type="button" class="small" data-act="del" data-id="' + esc(x.id) + '">' + esc(setLabel(L.convert(x.w, x.u, state.unit), x.r, x.ex)) + ' ✕</button>';
        }).join('') + '</div>';
      }
      html += '</section>';
    });
    return html;
  }

  function chart(sess, metric, unitText) {
    var W = 320, H = 180, left = 36, right = 12, top = 12, bottom = 24;
    var vals = sess.map(function (s) { return s[metric]; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var pad = (max - min) * 0.15 || Math.max(max * 0.1, 1);
    min = Math.max(0, min - pad); max += pad;
    var t = sess.map(function (s) { return Date.parse(s.date); });
    var t0 = t[0], span = t[t.length - 1] - t0;
    function x(i) { return span ? left + (W - left - right) * (t[i] - t0) / span : (W + left - right) / 2; }
    function y(v) { return top + (H - top - bottom) * (1 - (v - min) / (max - min)); }
    var svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Progreso en ' + unitText + '">';
    [0, 0.5, 1].forEach(function (f) {
      var v = min + (max - min) * f;
      svg += '<line class="grid" x1="' + left + '" x2="' + (W - right) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (left - 5) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + Math.round(v) + '</text>';
    });
    svg += '<text x="' + left + '" y="' + (H - 6) + '">' + fmtDate(sess[0].date) + '</text>';
    if (sess.length > 1) svg += '<text x="' + (W - right) + '" y="' + (H - 6) + '" text-anchor="end">' + fmtDate(sess[sess.length - 1].date) + '</text>';
    svg += '<polyline points="' + vals.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '"/>';
    vals.forEach(function (v, i) {
      var tip = fmtDate(sess[i].date) + ': ' + v + ' ' + unitText;
      svg += '<circle class="dot" cx="' + x(i) + '" cy="' + y(v) + '" r="4.5"/><circle class="hit" cx="' + x(i) + '" cy="' + y(v) + '" r="14" data-act="point" data-tip="' + esc(tip) + '"><title>' + esc(tip) + '</title></circle>';
    });
    return svg + '</svg>';
  }

  function renderProgress() {
    var ids = [];
    state.sets.forEach(function (x) { if (ids.indexOf(x.ex) === -1) ids.push(x.ex); });
    if (!ids.length) return '<h1>Progreso</h1><div class="card">Cuando guardes tu primera serie, aquí verás tu gráfica y tus récords.</div>';
    if (ids.indexOf(ui.progEx) === -1) ui.progEx = ids[ids.length - 1];
    var id = ui.progEx;
    var sess = L.sessions(state.sets, id, state.unit);
    var hasWeight = sess.some(function (s) { return s.top > 0; });
    var metric = hasWeight ? ui.metric : 'bestReps';
    var unitText = metric === 'bestReps' ? (info(id).unit || 'reps') : state.unit;
    var best = function (k) { return Math.max.apply(null, sess.map(function (s) { return s[k]; })); };

    var html = '<h1>Progreso</h1><p><select id="prog-ex" aria-label="Ejercicio">' + ids.map(function (i) {
      return '<option value="' + esc(i) + '"' + (i === id ? ' selected' : '') + '>' + esc(info(i).name) + '</option>';
    }).join('') + '</select></p>';
    html += '<div class="card stats">' + (hasWeight
      ? '<div><span class="muted">Récord de peso</span><b>' + best('top') + ' ' + state.unit + '</b></div><div><span class="muted">1RM estimado</span><b>' + best('best1rm') + ' ' + state.unit + '</b></div>'
      : '<div><span class="muted">Récord</span><b>' + best('bestReps') + ' ' + unitText + '</b></div>') + '</div>';
    html += '<div class="card">';
    if (hasWeight) {
      html += '<div class="chips">' + [['top', 'Peso máximo'], ['best1rm', '1RM estimado']].map(function (m) {
        return '<button type="button" class="small" data-act="metric" data-id="' + m[0] + '" aria-pressed="' + (metric === m[0]) + '">' + m[1] + '</button>';
      }).join('') + '</div>';
    }
    html += chart(sess, metric, unitText) + '<p class="muted">Toca un punto para ver el valor.</p></div>';
    html += '<div class="card"><h2>Historial</h2><table>';
    sess.slice().reverse().forEach(function (s) {
      s.sets.forEach(function (x) {
        html += '<tr><td class="muted">' + fmtDate(s.date) + '</td><td>' + esc(setLabel(x.w, x.r, id)) + '</td>' +
          '<td style="text-align:right;white-space:nowrap"><button type="button" class="small" data-act="edit" data-id="' + esc(x.id) + '">Editar</button> ' +
          '<button type="button" class="small danger" data-act="del" data-id="' + esc(x.id) + '" aria-label="Borrar serie">✕</button></td></tr>';
      });
    });
    return html + '</table></div>';
  }

  function renderPlan() {
    var html = '<h1>Tu plan de 4 días</h1><p class="muted">Orden sugerido: Torso A, Pierna A, descanso, Torso B, Pierna B.</p>';
    state.plan.forEach(function (day, di) {
      html += '<section class="card"><h2>' + esc(day.name) + '</h2>';
      day.slots.forEach(function (s, si) {
        var at = ' data-d="' + di + '" data-s="' + si + '"';
        html += '<div style="border-top:1px solid var(--line);padding-top:8px;margin-top:8px"><div class="row"><span class="grow">' + esc(info(s.ex).name) + '</span>' +
          (si ? '<button type="button" class="small" data-act="up"' + at + ' aria-label="Subir">↑</button>' : '') +
          '<button type="button" class="small danger" data-act="remove"' + at + ' aria-label="Quitar">✕</button></div>' +
          '<div class="row muted">' + [['sets', 'Series'], ['min', 'Mín.'], ['max', 'Máx.']].map(function (f) {
            return '<label class="grow">' + f[1] + '<input inputmode="numeric" data-slot="' + f[0] + '"' + at + ' value="' + Number(s[f[0]]) + '"></label>';
          }).join('') + '</div></div>';
      });
      html += '<p><button type="button" style="width:100%" data-act="browse">+ Añadir ejercicio</button></p></section>';
    });
    return html + '<p><button type="button" class="danger" data-act="reset-plan">Restaurar el plan original</button></p>';
  }

  // ---------- Catálogo ----------
  function libraryList() {
    var all = exercises(), f = ui.lib, words = L.normalize(f.q).split(' ').filter(Boolean);
    var ids = Object.keys(all).filter(function (id) {
      var e = all[id], text = L.normalize([e.name, e.group || '', e.equip || ''].concat(e.aliases || []).join(' '));
      return D.inPlace(e, f.place) && (!f.group || e.group === f.group) && words.every(function (w) { return text.indexOf(w) !== -1; });
    });
    if (!ids.length) return '<div class="card">No encontré ninguno con esa búsqueda. Cambia los filtros o crea el tuyo.</div>';
    var html = '<p class="muted">' + ids.length + (ids.length === 1 ? ' ejercicio' : ' ejercicios') + '</p>';
    D.GROUPS.concat(['Mis ejercicios']).forEach(function (g) {
      var list = ids.filter(function (id) { return (all[id].group || 'Mis ejercicios') === g; })
        .sort(function (a, b) { return all[a].name.localeCompare(all[b].name); });
      if (!list.length) return;
      html += '<section class="card"><h2>' + g + '</h2>' + list.map(function (id) {
        var e = all[id], open = f.open === id;
        var days = state.plan.filter(function (d) { return d.slots.some(function (s) { return s.ex === id; }); });
        var item = '<div class="lib-item"><button type="button" class="ex-head lib-head" data-act="lib-open" data-id="' + esc(id) + '" aria-expanded="' + open + '">' +
          (e.photo ? '<img class="thumb" src="fotos/' + esc(id) + '-1.jpg" alt="" loading="lazy">' : '<span class="thumb" aria-hidden="true">🏋️</span>') + '<span><b>' + (days.length ? '✅ ' : '') + esc(e.name) + '</b><br>' +
          '<span class="muted">' + esc(e.equip || 'Creado por ti') + (days.length ? ' · ' + days.map(function (d) { return esc(d.name); }).join(', ') : '') + '</span></span></button>';
        if (open) {
          item += photos(id) + (e.tip ? '<p class="muted">💡 ' + esc(e.tip) + '</p>' : '') + '<p>¿En qué día lo pones?</p><div class="chips">' + state.plan.map(function (d) {
            var on = days.indexOf(d) !== -1;
            return '<button type="button" data-act="lib-day" data-ex="' + esc(id) + '" data-id="' + esc(d.id) + '" aria-pressed="' + on + '">' + (on ? '✓ ' : '+ ') + esc(d.name) + '</button>';
          }).join('') + '</div>';
        }
        return item + '</div>';
      }).join('') + '</section>';
    });
    return html;
  }

  function renderLibrary() {
    var f = ui.lib;
    return '<h1>Ejercicios</h1><p class="muted">Toca un ejercicio y elige el día. Los que ya usas llevan ✅.</p><div class="lib-filters">' +
      '<input id="lib-q" type="search" autocomplete="off" placeholder="Buscar: flexiones, espalda, banda…" aria-label="Buscar ejercicio" value="' + esc(f.q) + '">' +
      '<div class="chips">' + D.PLACES.map(function (p) {
        return '<button type="button" class="small" data-act="lib-place" data-id="' + p[0] + '" aria-pressed="' + (f.place === p[0]) + '">' + p[1] + '</button>';
      }).join('') + '</div>' +
      '<select id="lib-group" aria-label="Músculo"><option value="">Todos los músculos</option>' + D.GROUPS.map(function (g) {
        return '<option' + (f.group === g ? ' selected' : '') + '>' + g + '</option>';
      }).join('') + '</select></div><div id="lib-list">' + libraryList() + '</div>' +
      '<p><button type="button" style="width:100%" data-act="lib-new">+ Crear un ejercicio propio</button></p>';
  }

  function renderMore() {
    var html = '<h1>Consejos y ajustes</h1>';
    html += D.TIPS.map(function (t) {
      return '<details class="card"><summary>' + esc(t[0]) + '</summary><p>' + esc(t[1]) + '</p></details>';
    }).join('');
    html += '<div class="card"><h2>Unidad de peso</h2><div class="chips">' + ['lb', 'kg'].map(function (u) {
      return '<button type="button" data-act="unit" data-id="' + u + '" aria-pressed="' + (state.unit === u) + '">' + u + '</button>';
    }).join('') + '</div></div>';
    html += '<div class="card"><h2>Copia de seguridad</h2><p class="muted">Tus datos viven solo en este teléfono. Exporta una copia de vez en cuando.</p>' +
      '<p class="row"><button type="button" class="grow" data-act="export">Exportar</button><button type="button" class="grow" data-act="import">Importar</button></p>' +
      '<input type="file" id="file" accept=".json,application/json" hidden></div>' +
      '<p class="muted">Fotos: free-exercise-db, solo para uso personal.</p>';
    return html;
  }

  function render() {
    view.innerHTML = { today: renderToday, progress: renderProgress, library: renderLibrary, plan: renderPlan, more: renderMore }[ui.tab]();
    document.querySelectorAll('#tabs button').forEach(function (b) {
      if (b.dataset.tab === ui.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  // ---------- Acciones ----------
  function num(v) { return Number(String(v).trim().replace(',', '.')); }

  function exportData() {
    var name = 'gymtrack-' + today() + '.json';
    var file = new File([JSON.stringify(state, null, 2)], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad/.test(navigator.userAgent)) {
      navigator.share({ files: [file] }).catch(function () { });
      return;
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function importData(file) {
    file.text().then(function (text) {
      var s = JSON.parse(text);
      if (!valid(s)) throw new Error('formato');
      if (!confirm('Esto reemplaza tus ' + state.sets.length + ' series actuales por las ' + s.sets.length + ' del archivo. ¿Continuar?')) return;
      state = s;
      ui.draft = {};
      ui.day = null;
      save();
      render();
      toast('Copia importada.');
    }).catch(function () { toast('Ese archivo no es una copia válida de Gym Track.'); });
  }

  var actions = {
    'day': function (el) { ui.day = el.dataset.id; ui.open = null; },
    'open': function (el) { ui.open = ui.open === el.dataset.ex ? null : el.dataset.ex; },
    'cancel': function () { ui.pending = null; },
    'browse': function () { ui.tab = 'library'; window.scrollTo(0, 0); },
    'lib-open': function (el) { ui.lib.open = ui.lib.open === el.dataset.id ? null : el.dataset.id; },
    'lib-place': function (el) { ui.lib.place = el.dataset.id; ui.lib.open = null; },
    'lib-day': function (el) {
      var id = el.dataset.ex, day = state.plan.find(function (d) { return d.id === el.dataset.id; });
      var i = day.slots.findIndex(function (s) { return s.ex === id; });
      if (i === -1) {
        day.slots.push(D.newSlot(id, info(id)));
        toast(info(id).name + ' añadido a ' + day.name + '.');
      } else {
        if (!confirm('¿Quitar ' + info(id).name + ' de ' + day.name + '? Tu historial no se borra.')) return;
        day.slots.splice(i, 1);
      }
      save();
    },
    'lib-new': function () {
      var name = (prompt('Nombre del ejercicio') || '').trim();
      if (!name) return;
      var id = 'c' + Date.now().toString(36);
      state.custom[id] = { name: name, inc: 5, rest: 90, tip: '', aliases: [name] };
      ui.lib = { q: name, place: 'all', group: '', open: id };
      save();
    },
    'metric': function (el) { ui.metric = el.dataset.id; },
    'step': function (el) {
      var d = ui.draft[el.dataset.ex], f = el.dataset.field;
      var step = f === 'w' ? L.increment(info(el.dataset.ex), state.unit) : (info(el.dataset.ex).unit ? 5 : 1);
      d[f] = Math.max(0, Math.round((num(d[f]) + step * Number(el.dataset.dir)) * 100) / 100) || 0;
    },
    'log': function (el) {
      var d = ui.draft[el.dataset.ex], w = num(d.w), r = Math.round(num(d.r));
      if (!(w >= 0) || !(r > 0)) { toast('Revisa el peso y las repeticiones.'); return; }
      addSets(el.dataset.ex, w, r, 1);
    },
    'del': function (el) {
      if (!confirm('¿Borrar esta serie?')) return;
      state.sets = state.sets.filter(function (x) { return x.id !== el.dataset.id; });
      save();
    },
    'edit': function (el) {
      var x = state.sets.find(function (s) { return s.id === el.dataset.id; });
      var w = prompt('Peso (' + state.unit + ')', L.convert(x.w, x.u, state.unit));
      if (w === null) return;
      var r = prompt('Repeticiones', x.r);
      if (r === null) return;
      if (!(num(w) >= 0) || !(num(r) > 0)) { toast('Valores no válidos.'); return; }
      x.w = num(w); x.u = state.unit; x.r = Math.round(num(r));
      ui.draft = {};
      save();
    },
    'up': function (el) {
      var slots = state.plan[el.dataset.d].slots, i = Number(el.dataset.s);
      slots.splice(i - 1, 0, slots.splice(i, 1)[0]);
      save();
    },
    'remove': function (el) {
      var slots = state.plan[el.dataset.d].slots;
      if (!confirm('¿Quitar ' + info(slots[el.dataset.s].ex).name + ' de este día? Tu historial no se borra.')) return;
      slots.splice(Number(el.dataset.s), 1);
      save();
    },
    'reset-plan': function () {
      if (!confirm('¿Volver al plan original? Tu historial no se borra.')) return;
      state.plan = clone(D.PLAN);
      save();
    },
    'unit': function (el) { state.unit = el.dataset.id; ui.draft = {}; save(); }
  };

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act], [data-tab]');
    if (!el) return;
    if (el.dataset.tab) { ui.tab = el.dataset.tab; render(); window.scrollTo(0, 0); return; }
    var act = el.dataset.act;
    if (act === 'point') { toast(el.dataset.tip); return; }
    if (act === 'timer-add') { restEnd += 30000; drawRest(); return; }
    if (act === 'timer-stop') { restEnd = 0; drawRest(); return; }
    if (act === 'export') { exportData(); return; }
    if (act === 'import') { document.getElementById('file').click(); return; }
    actions[act](el);
    render();
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.dataset.draft) ui.draft[t.dataset.ex][t.dataset.draft] = t.value;
    if (t.id === 'phrase') ui.phrase = t.value;
    if (t.id === 'lib-q') { ui.lib.q = t.value; ui.lib.open = null; document.getElementById('lib-list').innerHTML = libraryList(); }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'prog-ex') { ui.progEx = t.value; render(); }
    else if (t.id === 'lib-group') { ui.lib.group = t.value; ui.lib.open = null; render(); }
    else if (t.id === 'file' && t.files[0]) importData(t.files[0]);
    else if (t.dataset.slot) {
      var slot = state.plan[t.dataset.d].slots[t.dataset.s];
      var v = Math.round(num(t.value));
      if (v > 0 && v <= 300) slot[t.dataset.slot] = v;
      if (slot.min > slot.max) slot[t.dataset.slot === 'min' ? 'max' : 'min'] = v;
      save();
      render();
    }
  });

  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (ev.target.id === 'dictate') {
      if (!ui.phrase.trim()) return;
      var p = L.parseSet(ui.phrase, exercises());
      if (p.weight !== null && p.unit) p.weight = L.convert(p.weight, p.unit, state.unit);
      if (!p.ex) p.ex = ui.open;
      if (p.weight === null && p.ex && info(p.ex).bodyweight) p.weight = 0;
      ui.pending = p;
      document.activeElement.blur();
    } else if (ev.target.id === 'confirm') {
      var f = ev.target.elements;
      var ex = f.ex.value, w = num(f.w.value || 0), r = Math.round(num(f.r.value)), n = Math.round(num(f.n.value || 1));
      if (!ex || !(w >= 0) || !(r > 0) || !(n >= 1 && n <= 10)) { toast('Completa ejercicio, peso y repeticiones.'); return; }
      addSets(ex, w, r, n);
      delete ui.draft[ex];
      ui.pending = null;
      ui.phrase = '';
      ui.open = ex;
      toast('Guardado: ' + info(ex).name + ', ' + setLabel(w, r, ex));
    }
    render();
  });

  // Si la app quedó abierta de un día para otro, refrescar
  var shownDate = today();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (today() !== shownDate) { shownDate = today(); ui.day = null; ui.draft = {}; ui.open = null; render(); }
    if (restTick) drawRest();
  });

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  render();
})();
