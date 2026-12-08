'use strict';
// FORGE — version web d'essai. Données gardées dans ce navigateur (localStorage).

const STORE = 'forge-data-v1';
const MUSCLES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Jambes', 'Fessiers', 'Mollets', 'Abdos'];
const EQUIP = ['Barre', 'Haltères', 'Machine', 'Poulie', 'Kettlebell', 'Poids du corps'];
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Données ----------
function seed() {
  const P = (name, items) => ({ id: uid(), name, items: items.map(([key, sets, reps]) => ({ key, sets, reps, rest: CATALOG.find(c => c.key === key).rest })) });
  return {
    custom: [],
    programs: [
      P('PUSH', [['Barbell_Bench_Press_-_Medium_Grip', 4, 8], ['Incline_Dumbbell_Press', 3, 10], ['Standing_Military_Press', 3, 8], ['Side_Lateral_Raise', 3, 15], ['Triceps_Pushdown', 3, 12]]),
      P('PULL', [['Pullups', 4, 8], ['Bent_Over_Barbell_Row', 4, 8], ['Seated_Cable_Rows', 3, 12], ['Face_Pull', 3, 15], ['Barbell_Curl', 3, 10]]),
      P('JAMBES', [['Barbell_Squat', 4, 6], ['Romanian_Deadlift', 3, 10], ['Leg_Press', 3, 12], ['Lying_Leg_Curls', 3, 12], ['Standing_Calf_Raises', 4, 15]]),
    ],
    sessions: [],
    active: null,
    timer: null,
    keepAwake: true,
  };
}
function load() {
  try { const d = JSON.parse(localStorage.getItem(STORE)); if (d && d.programs) return Object.assign(seed(), d); } catch (e) {}
  return seed();
}
let S = load();
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(S)); }
  catch (e) { alert("Mémoire pleine : supprimez des photos d'exercices personnels."); }
}
const allEx = () => CATALOG.concat(S.custom);
const ex = key => allEx().find(e => e.key === key) || { key, name: 'Exercice supprimé', muscle: '', equipment: '', rest: 90 };

// ---------- Formatage ----------
const kg = v => (Math.round(v * 100) / 100).toString().replace('.', ',');
const clock = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const dur = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const tonnes = v => v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' t' : Math.round(v) + ' kg';
const fdate = (t, o) => new Date(t).toLocaleDateString('fr-FR', o);
const doneSets = se => se.sets.filter(s => s.done);
const sessVolume = s => s.exercises.reduce((a, e) => a + doneSets(e).reduce((b, x) => b + x.w * x.r, 0), 0);
const sessSets = s => s.exercises.reduce((a, e) => a + doneSets(e).length, 0);
const parseNum = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : Math.max(0, n); };

function lastSets(key) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    for (const e of S.sessions[i].exercises) if (e.key === key && doneSets(e).length) return doneSets(e);
  }
  return [];
}
const summary = sets => sets.length ? sets.map(s => `${kg(s.w)}×${s.r}`).join('  ') : 'Première fois';

// ---------- Visuels ----------
function vis(e, anim = false, style = '') {
  if (e.img) return `<div class="vis" style="${style}"><img src="${e.img}" alt=""></div>`;
  if (e.custom) return `<div class="vis" style="${style}"><div class="ph">🏋️</div></div>`;
  return `<div class="vis ${anim ? 'anim' : ''}" style="${style}"><img src="img/${e.key}_0.jpg" alt="" loading="lazy"><img class="b" src="img/${e.key}_1.jpg" alt="" loading="lazy"></div>`;
}
const title = (t, sub) => `<h1 class="d">${esc(t)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}<div class="bar"></div>`;
const pill = (v, l) => `<div class="pill"><div class="v d">${v}</div><div class="l">${l}</div></div>`;

// ---------- Navigation ----------
let tab = 'home';
const stack = []; // écrans plein écran empilés
function go(t) { tab = t; libSearch = ''; libMuscle = null; render(); window.scrollTo(0, 0); }
function push(o) { stack.push(o); renderOverlay(true); }
function pop() { stack.pop(); renderOverlay(true); render(); }

function render() {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#view').innerHTML = VIEWS[tab]();
}
function renderOverlay(resetScroll) {
  const o = $('#overlay');
  const top = stack[stack.length - 1];
  if (!top) { o.classList.remove('open'); o.innerHTML = ''; document.body.style.overflow = ''; updateWakeLock(); return; }
  const y = o.scrollTop;
  o.innerHTML = `<div class="inner">${OVERLAYS[top.type](top)}</div>`;
  o.classList.add('open');
  document.body.style.overflow = 'hidden';
  o.scrollTop = resetScroll ? 0 : y;
  updateWakeLock();
}

// ---------- Onglets ----------
const VIEWS = {
  home() {
    const weekStart = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); })();
    const week = S.sessions.filter(s => s.start >= weekStart).length;
    const today = fdate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' });
    return `${title('Prêt à forger ?', today.charAt(0).toUpperCase() + today.slice(1))}
      <div class="pills">${pill(week, 'Séances cette semaine')}${pill(S.sessions.length, 'Séances au total')}</div>
      ${S.active ? `<div style="margin-top:14px"><button class="btn" data-a="resume">▶ Reprendre : ${esc(S.active.name)}</button></div>` : ''}
      <h2 class="d">Mes programmes <button class="plus" data-a="newprog" aria-label="Nouveau programme">⊕</button></h2>
      ${S.programs.map(p => `<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <div class="d y" style="font-size:34px">${esc(p.name)}</div>
          <button class="link" data-a="editprog" data-id="${p.id}">Modifier</button>
        </div>
        <div class="thumbs">${p.items.map(it => { const e = ex(it.key); return `<div class="th">${vis(e)}<div>${esc(e.name)}</div><div class="m">${it.sets}×${it.reps}</div></div>`; }).join('')}</div>
        <button class="btn" data-a="start" data-id="${p.id}">⚡ Lancer la séance</button>
      </div>`).join('')}
      <button class="btn ghost" data-a="startfree">+ Séance libre</button>
      <p class="note" style="margin-top:18px">Version d'essai : vos données restent dans ce navigateur. Pensez à faire une sauvegarde depuis l'onglet Historique.</p>`;
  },

  history() {
    const list = [...S.sessions].reverse();
    return `${title('Historique')}
      <div style="display:flex;gap:10px;margin-bottom:14px">
        <button class="btn ghost small" data-a="backup">Sauvegarder</button>
        <button class="btn ghost small" data-a="restore">Restaurer</button>
        <button class="btn ghost small" data-a="csv">Export CSV</button>
      </div>
      ${list.length ? '' : `<div class="card empty">Aucune séance enregistrée pour l'instant. Lancez votre première séance depuis l'onglet Séance.</div>`}
      ${list.map(s => `<div class="card"><button class="hrow" data-a="opensession" data-id="${s.id}">
        <div class="date"><div class="dd d">${fdate(s.start, { day: 'numeric' })}</div><div class="mm">${fdate(s.start, { month: 'short' })}</div></div>
        <div><div class="nm d">${esc(s.name)}</div><div class="info">${dur(s.end - s.start)} · ${sessSets(s)} séries · ${tonnes(sessVolume(s))}</div></div>
      </button></div>`).join('')}`;
  },

  stats() {
    const counts = {};
    S.sessions.forEach(s => s.exercises.forEach(e => { if (doneSets(e).length) counts[e.key] = (counts[e.key] || 0) + 1; }));
    const practiced = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    if (!practiced.length) return `${title('Progrès')}<div class="card empty">Vos courbes apparaîtront ici après votre première séance enregistrée.</div>`;
    if (!practiced.includes(statsKey)) statsKey = practiced[0];
    const e = ex(statsKey);
    const pts = S.sessions.map(s => {
      const sets = s.exercises.filter(x => x.key === statsKey).flatMap(doneSets);
      if (!sets.length) return null;
      let v;
      if (metric === 'max') v = Math.max(...sets.map(x => x.w));
      else if (metric === '1rm') v = Math.max(...sets.map(x => x.r <= 1 ? x.w : x.w * (1 + x.r / 30)));
      else v = sets.reduce((a, x) => a + x.w * x.r, 0);
      return { t: s.start, v };
    }).filter(Boolean);
    const first = pts[0].v, last = pts[pts.length - 1].v, best = Math.max(...pts.map(p => p.v));
    const evo = first > 0 ? Math.round((last - first) / first * 100) : 0;
    // volume par semaine (12 dernières)
    const weeks = {};
    S.sessions.forEach(s => { const d = new Date(s.start); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); weeks[d.getTime()] = (weeks[d.getTime()] || 0) + sessVolume(s); });
    const wk = Object.keys(weeks).map(Number).sort((a, b) => a - b).slice(-12).map(t => ({ t, v: weeks[t] / 1000 }));
    return `${title('Progrès')}
      <div class="card" style="position:relative"><div class="selex">${vis(e)}<div style="flex:1"><div class="d" style="font-size:22px">${esc(e.name)}</div><div class="y" style="font-size:12px">Changer d'exercice ▾</div></div></div>
        <select data-in="statsKey">${practiced.map(k => `<option value="${k}" ${k === statsKey ? 'selected' : ''}>${esc(ex(k).name)}</option>`).join('')}</select></div>
      <div class="seg">${[['max', 'Charge max'], ['1rm', '1RM estimé'], ['vol', 'Volume']].map(([k, l]) => `<button data-a="metric" data-id="${k}" class="${metric === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="card">${lineChart(pts)}</div>
      <div class="pills">${pill(kg(Math.round(best)), 'Meilleur (kg)')}${pill(kg(Math.round(last)), 'Dernier (kg)')}${pill((evo >= 0 ? '+' : '') + evo + ' %', 'Évolution')}</div>
      <h2 class="d">Volume par semaine</h2>
      <div class="card">${barChart(wk)}</div>
      <p class="note">1RM estimé : charge maximale théorique sur une répétition (formule d'Epley), calculée à partir de vos séries.</p>`;
  },

  library() {
    const list = allEx().filter(e => (!libMuscle || e.muscle === libMuscle) && (!libSearch || e.name.toLowerCase().includes(libSearch.toLowerCase())))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return `${title('Exercices')}
      ${libraryBody(list, 'openex')}
      <button class="btn ghost" style="margin-top:16px" data-a="newex">+ Créer un exercice</button>`;
  },
};
let statsKey = null, metric = 'max', libMuscle = null, libSearch = '';

function libraryBody(list, action) {
  return `<input class="search" type="search" placeholder="Rechercher" value="${esc(libSearch)}" data-in="libSearch">
    <div class="chips"><button class="chip ${!libMuscle ? 'on' : ''}" data-a="muscle" data-id="">Tous</button>${MUSCLES.map(m => `<button class="chip ${libMuscle === m ? 'on' : ''}" data-a="muscle" data-id="${m}">${m}</button>`).join('')}</div>
    <div class="grid">${list.map(e => `<button class="tile" data-a="${action}" data-id="${esc(e.key)}">${vis(e)}<div class="nm">${esc(e.name)}</div><div class="mu">${esc(e.muscle)}</div></button>`).join('')}</div>`;
}

// ---------- Graphiques SVG ----------
function lineChart(pts) {
  const W = 340, H = 210, L = 34, R = 10, T = 12, B = 24;
  const vs = pts.map(p => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi === lo) { lo = Math.max(0, lo - 5); hi = hi + 5; }
  const pad = (hi - lo) * 0.12; lo = Math.max(0, lo - pad); hi += pad;
  const x = i => pts.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (pts.length - 1);
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  let grid = '';
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2b2b2b"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${Math.round(v)}</text>`; }
  const line = pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ');
  const area = `${x(0)},${H - B} ${line} ${x(pts.length - 1)},${H - B}`;
  const lbl = [0, Math.floor((pts.length - 1) / 2), pts.length - 1].filter((v, i, a) => a.indexOf(v) === i)
    .map(i => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${fdate(pts[i].t, { day: 'numeric', month: 'short' })}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD100" stop-opacity=".35"/><stop offset="1" stop-color="#FFD100" stop-opacity="0"/></linearGradient></defs>
    ${grid}<polygon points="${area}" fill="url(#g)"/><polyline points="${line}" fill="none" stroke="#FFD100" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="#FFD100"/>`).join('')}${lbl}</svg>`;
}
function barChart(pts) {
  if (!pts.length) return '';
  const W = 340, H = 170, L = 30, R = 6, T = 10, B = 22;
  const hi = Math.max(...pts.map(p => p.v)) * 1.15 || 1;
  const bw = (W - L - R) / pts.length;
  const y = v => T + (H - T - B) * (1 - v / hi);
  let g = '';
  for (let k = 0; k <= 2; k++) { const v = hi * k / 2; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2b2b2b"/><text x="${L - 5}" y="${y(v) + 3}" text-anchor="end">${v.toFixed(1).replace('.', ',')}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${g}
    ${pts.map((p, i) => `<rect x="${L + i * bw + bw * 0.18}" y="${y(p.v)}" width="${bw * 0.64}" height="${H - B - y(p.v)}" rx="3" fill="#FFD100"/>`).join('')}
    ${pts.map((p, i) => (i % Math.ceil(pts.length / 4) === 0) ? `<text x="${L + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${fdate(p.t, { day: 'numeric', month: 'short' })}</text>` : '').join('')}
    <text x="${L}" y="8">tonnes</text></svg>`;
}

// ---------- Écrans plein écran ----------
const REST_CHOICES = [30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const OVERLAYS = {
  workout() {
    const s = S.active;
    if (!s) return '';
    const vol = sessVolume(s), n = sessSets(s);
    return `<div class="topbar"><button data-a="minimize">Réduire</button><button class="strong" data-a="finish">Terminer</button></div>
      <h1 class="d">${esc(s.name)}</h1>
      <div class="stats-line"><span>⏱ <span id="elapsed">${clock((Date.now() - s.start) / 1000)}</span></span><span>✓ ${n} série${n > 1 ? "s" : ""}</span><span>⚖ ${tonnes(vol)}</span></div>
      <div class="bar"></div>
      <div class="card toggle"><span>Garder l'écran allumé pendant la séance</span><input type="checkbox" data-in="keepAwake" ${S.keepAwake ? 'checked' : ''} style="width:22px;height:22px;accent-color:#FFD100"></div>
      ${s.exercises.map((se, ei) => {
        const e = ex(se.key);
        return `<div class="card">
          <div class="exhead">
            <button data-a="openex" data-id="${esc(se.key)}" style="flex:0 0 92px">${vis(e, true, 'height:68px')}</button>
            <div style="min-width:0;flex:1"><div class="name d">${esc(e.name)}</div>${e.muscle ? `<span class="tag">${esc(e.muscle)}</span>` : ''}<div class="prev">Dernière fois : ${esc(summary(se.prev || []))}</div></div>
            <label class="restbtn">⏱<b>${clock(se.rest)}</b>
              <select data-in="rest" data-e="${ei}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%">${REST_CHOICES.concat(REST_CHOICES.includes(se.rest) ? [] : [se.rest]).sort((a, b) => a - b).map(r => `<option value="${r}" ${r === se.rest ? 'selected' : ''}>Repos ${clock(r)}</option>`).join('')}</select>
            </label>
          </div>
          <div class="cols"><span>SÉRIE</span><span class="c">KG</span><span class="c">REPS</span><span class="e"></span></div>
          ${se.sets.map((st, si) => `<div class="set ${st.done ? 'done' : ''}">
            <div class="n d">${si + 1}</div>
            <div class="num"><button data-a="dec" data-e="${ei}" data-s="${si}" data-f="w">−</button><input inputmode="decimal" value="${kg(st.w)}" data-in="w" data-e="${ei}" data-s="${si}"><button data-a="inc" data-e="${ei}" data-s="${si}" data-f="w">+</button></div>
            <div class="num"><button data-a="dec" data-e="${ei}" data-s="${si}" data-f="r">−</button><input inputmode="numeric" value="${st.r}" data-in="r" data-e="${ei}" data-s="${si}"><button data-a="inc" data-e="${ei}" data-s="${si}" data-f="r">+</button></div>
            <button class="ck" data-a="check" data-e="${ei}" data-s="${si}">${st.done ? '✓' : ''}</button>
          </div>`).join('')}
          <div style="display:flex;gap:8px"><button class="addset" data-a="addset" data-e="${ei}">+ Ajouter une série</button>${se.sets.length ? `<button class="addset" style="width:auto;padding:10px 14px" data-a="delset" data-e="${ei}">− Série</button>` : ''}</div>
          <button class="link" style="margin-top:10px;font-size:12px" data-a="delex" data-e="${ei}">Retirer l'exercice</button>
        </div>`;
      }).join('')}
      <button class="btn ghost" data-a="addex">+ Ajouter un exercice</button>`;
  },

  editor(o) {
    const p = S.programs.find(x => x.id === o.id);
    if (!p) return '';
    return `<div class="topbar"><span></span><button class="strong" data-a="closeeditor">OK</button></div>
      ${title('Programme')}
      <input class="field d" value="${esc(p.name)}" data-in="pname" data-id="${p.id}" autocapitalize="characters">
      <h2 class="d">Exercices</h2>
      ${p.items.map((it, i) => { const e = ex(it.key); return `<div class="card pitem">
        <div class="top">${vis(e)}<div class="nm">${esc(e.name)}</div>
          <button data-a="pup" data-i="${i}" ${i === 0 ? 'disabled style="opacity:.25"' : ''}>▲</button>
          <button data-a="pdown" data-i="${i}" ${i === p.items.length - 1 ? 'disabled style="opacity:.25"' : ''}>▼</button>
          <button data-a="pdel" data-i="${i}">✕</button></div>
        ${stepper('Séries', it.sets, i, 'sets')}${stepper('Répétitions', it.reps, i, 'reps')}${stepper('Repos', clock(it.rest), i, 'rest')}
      </div>`; }).join('')}
      <button class="btn ghost" data-a="paddex">+ Ajouter un exercice</button>
      <button class="danger" data-a="pdelete">Supprimer ce programme</button>`;
  },

  picker(o) {
    const list = allEx().filter(e => (!libMuscle || e.muscle === libMuscle) && (!libSearch || e.name.toLowerCase().includes(libSearch.toLowerCase())))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return `<div class="topbar"><button data-a="back">Annuler</button><span></span></div>
      ${title('Choisir un exercice')}${libraryBody(list, 'pick')}`;
  },

  exercise(o) {
    const e = ex(o.key);
    const hist = S.sessions.map(s => ({ t: s.start, sets: s.exercises.filter(x => x.key === o.key).flatMap(doneSets) })).filter(h => h.sets.length).reverse();
    const best = Math.max(0, ...hist.flatMap(h => h.sets.map(s => s.w)));
    return `<div class="topbar"><button data-a="back">‹ Retour</button>${e.custom ? `<button data-a="delcustom" data-id="${esc(e.key)}" style="color:#ff5a4f">Supprimer</button>` : '<span></span>'}</div>
      ${vis(e, true, 'height:250px;border-radius:18px')}
      <h1 class="d" style="font-size:36px;margin-top:16px">${esc(e.name)}</h1>
      <div style="margin:8px 0 14px">${e.muscle ? `<span class="tag">${esc(e.muscle)}</span>` : ''} <span class="m" style="font-size:13px;font-weight:600">${esc(e.equipment)}</span></div>
      <div class="pills">${pill(hist.length ? kg(best) + ' kg' : '—', 'Record')}${pill(hist.length, 'Séances')}</div>
      ${hist.length ? `<h2 class="d">Historique</h2>` + hist.slice(0, 15).map(h => `<div class="card"><b style="font-size:14px">${fdate(h.t, { day: 'numeric', month: 'short', year: 'numeric' })}</b><div class="m" style="font-size:14px;margin-top:4px">${summary(h.sets)}</div></div>`).join('') : ''}
      ${e.custom ? '' : `<p class="note">Illustrations : Free Exercise DB (domaine public).</p>`}`;
  },

  session(o) {
    const s = S.sessions.find(x => x.id === o.id);
    if (!s) return '';
    return `<div class="topbar"><button data-a="back">‹ Retour</button><button data-a="delsession" data-id="${s.id}" style="color:#ff5a4f">Supprimer</button></div>
      ${title(s.name, fdate(s.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}
      <div class="pills" style="margin-bottom:12px">${pill(dur(s.end - s.start), 'Durée')}${pill(sessSets(s), 'Séries')}${pill(tonnes(sessVolume(s)), 'Volume')}</div>
      ${s.exercises.map(se => { const e = ex(se.key); return `<div class="card"><div class="exhead" style="align-items:center;margin-bottom:8px">${vis(e, false, 'flex:0 0 64px;height:46px')}<div class="d" style="font-size:19px">${esc(e.name)}</div></div>
        ${doneSets(se).map((st, i) => `<div class="line"><span class="m">Série ${i + 1}</span><b>${kg(st.w)} kg × ${st.r}</b></div>`).join('')}</div>`; }).join('')}`;
  },

  newex() {
    return `<div class="topbar"><button data-a="back">Annuler</button><button class="strong" data-a="createex">Créer</button></div>
      ${title('Nouvel exercice')}
      <div class="card" style="display:flex;flex-direction:column;gap:12px">
        <input class="search" style="margin:0;background:#2b2b2b" placeholder="Nom de l'exercice" id="nx-name">
        <div class="step">Muscle <select id="nx-muscle">${MUSCLES.map(m => `<option>${m}</option>`).join('')}</select></div>
        <div class="step">Matériel <select id="nx-eq">${EQUIP.map(m => `<option>${m}</option>`).join('')}</select></div>
        <div class="step">Repos <select id="nx-rest">${REST_CHOICES.map(r => `<option value="${r}" ${r === 90 ? 'selected' : ''}>${clock(r)}</option>`).join('')}</select></div>
        <label class="btn ghost small" style="cursor:pointer">📷 Ajouter ma photo<input type="file" accept="image/*" id="nx-photo" style="display:none"></label>
        <img id="nx-prev" style="max-height:180px;border-radius:12px;display:none;object-fit:cover">
      </div>`;
  },
};
const stepper = (label, val, i, f) => `<div class="step">${label}<div class="ctl"><button data-a="pstep" data-i="${i}" data-f="${f}" data-d="-1">−</button><b>${val}</b><button data-a="pstep" data-i="${i}" data-f="${f}" data-d="1">+</button></div></div>`;

// ---------- Séances ----------
function makeExercise(key, nSets, reps, rest) {
  const prev = lastSets(key);
  const n = Math.max(nSets || prev.length || 3, 1);
  const sets = Array.from({ length: n }, (_, i) => { const p = prev[i] || prev[prev.length - 1]; return { w: p ? p.w : 0, r: p ? p.r : (reps || 10), done: false }; });
  return { key, rest: rest || ex(key).rest, sets, prev };
}
function startProgram(p) {
  S.active = { id: uid(), name: p.name, start: Date.now(), exercises: p.items.map(it => makeExercise(it.key, it.sets, it.reps, it.rest)) };
  save(); push({ type: 'workout' });
}
function finishWorkout() {
  const s = S.active;
  s.exercises.forEach(e => { e.sets = e.sets.filter(x => x.done); delete e.prev; });
  s.exercises = s.exercises.filter(e => e.sets.length);
  s.end = Date.now();
  if (s.exercises.length) S.sessions.push(s);
  S.active = null; stopTimer(); save();
  stack.length = 0; renderOverlay(true); go('history');
}

// ---------- Chrono de repos ----------
let audioCtx = null;
function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) {}
}
function beep() {
  if (!audioCtx) return;
  [0, 0.25, 0.5].forEach((d, i) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = i === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.25, audioCtx.currentTime + d);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + d + 0.2);
    o.connect(g).connect(audioCtx.destination);
    o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + 0.22);
  });
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function startTimer(sec, name, next) {
  const now = Date.now();
  S.timer = { start: now, end: now + sec * 1000, name, next, over: false };
  save(); tick();
}
function stopTimer() { S.timer = null; save(); tick(); }
function addTime(d) {
  if (!S.timer) return;
  S.timer.end += d * 1000;
  if (S.timer.end <= Date.now()) return stopTimer();
  save(); tick();
}
function tick() {
  const r = $('#rest'), t = S.timer;
  const el = $('#elapsed'); if (el && S.active) el.textContent = clock((Date.now() - S.active.start) / 1000);
  if (!t) { r.classList.remove('open', 'over'); return; }
  const left = (t.end - Date.now()) / 1000;
  if (left <= 0 && !t.over) {
    t.over = true; t.overAt = Date.now(); save();
    if (!document.hidden) beep();
  }
  if (t.over && Date.now() - (t.overAt || 0) > 6000) { S.timer = null; save(); r.classList.remove('open', 'over'); return; }
  const pct = Math.max(0, Math.min(100, 100 * (t.end - Date.now()) / (t.end - t.start)));
  r.classList.add('open'); r.classList.toggle('over', t.over);
  r.innerHTML = `<div class="row"><div><div class="lbl d">${t.over ? 'Repos terminé' : 'Repos'}</div><div class="nx">${esc(t.next)}</div></div><div class="t d">${t.over ? 'GO !' : clock(left)}</div></div>
    <div class="track"><div style="width:${pct}%"></div></div>
    <div class="btns"><button data-a="tminus">−15 s</button><button data-a="tplus">+15 s</button><button data-a="tskip">${t.over ? 'OK' : 'Passer'}</button></div>`;
}
setInterval(tick, 250);

// Écran toujours allumé pendant la séance (remplace l'écran verrouillé de la vraie appli).
let wakeLock = null;
async function updateWakeLock() {
  const want = S.keepAwake && S.active && stack.some(o => o.type === 'workout') && !document.hidden;
  try {
    if (want && !wakeLock && 'wakeLock' in navigator) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!want && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { tick(); updateWakeLock(); });

// ---------- Actions ----------
const A = {
  resume: () => push({ type: 'workout' }),
  start: d => { if (S.active) { if (!confirm('Une séance est déjà en cours. La reprendre ?')) return; return push({ type: 'workout' }); } startProgram(S.programs.find(p => p.id === d.id)); },
  startfree: () => { if (S.active) return push({ type: 'workout' }); S.active = { id: uid(), name: 'SÉANCE LIBRE', start: Date.now(), exercises: [] }; save(); push({ type: 'workout' }); },
  minimize: () => { stack.length = 0; renderOverlay(true); render(); },
  finish: () => {
    const n = sessSets(S.active);
    if (n === 0) { if (confirm('Aucune série validée. Supprimer cette séance ?')) { S.active = null; stopTimer(); save(); stack.length = 0; renderOverlay(true); render(); } return; }
    if (confirm(`Terminer et enregistrer la séance (${n} séries) ?`)) finishWorkout();
  },
  check: d => {
    unlockAudio();
    const se = S.active.exercises[d.e], st = se.sets[d.s];
    st.done = !st.done; st.at = st.done ? Date.now() : null;
    if (st.done) {
      document.activeElement && document.activeElement.blur();
      let name = ex(se.key).name, next = '';
      const nh = se.sets.find(x => !x.done);
      if (nh) next = `Série ${se.sets.indexOf(nh) + 1} : ${kg(nh.w)} kg × ${nh.r}`;
      else {
        const ne = S.active.exercises.slice(+d.e + 1).find(e => e.sets.some(x => !x.done));
        if (ne) { const x = ne.sets.find(x => !x.done); name = ex(ne.key).name; next = `Ensuite : ${name} — ${kg(x.w)} kg × ${x.r}`; }
      }
      if (nh || next) startTimer(se.rest, name, next);
    }
    save(); renderOverlay();
  },
  inc: d => { const st = S.active.exercises[d.e].sets[d.s]; st[d.f] = d.f === 'w' ? Math.round((st.w + 2.5) * 100) / 100 : st.r + 1; save(); renderOverlay(); },
  dec: d => { const st = S.active.exercises[d.e].sets[d.s]; st[d.f] = Math.max(0, d.f === 'w' ? Math.round((st.w - 2.5) * 100) / 100 : st.r - 1); save(); renderOverlay(); },
  addset: d => { const se = S.active.exercises[d.e]; const l = se.sets[se.sets.length - 1]; se.sets.push({ w: l ? l.w : 0, r: l ? l.r : 10, done: false }); save(); renderOverlay(); },
  delset: d => { const se = S.active.exercises[d.e]; se.sets.pop(); save(); renderOverlay(); },
  delex: d => { if (confirm("Retirer cet exercice de la séance ?")) { S.active.exercises.splice(d.e, 1); save(); renderOverlay(); } },
  addex: () => { libSearch = ''; libMuscle = null; push({ type: 'picker', target: 'workout' }); },
  tminus: () => addTime(-15), tplus: () => addTime(15), tskip: () => stopTimer(),

  newprog: () => { const p = { id: uid(), name: 'NOUVEAU', items: [] }; S.programs.push(p); save(); push({ type: 'editor', id: p.id }); },
  editprog: d => push({ type: 'editor', id: d.id }),
  closeeditor: () => pop(),
  pup: d => { const it = curProg().items; const i = +d.i; [it[i - 1], it[i]] = [it[i], it[i - 1]]; save(); renderOverlay(); },
  pdown: d => { const it = curProg().items; const i = +d.i; [it[i + 1], it[i]] = [it[i], it[i + 1]]; save(); renderOverlay(); },
  pdel: d => { curProg().items.splice(d.i, 1); save(); renderOverlay(); },
  pstep: d => {
    const it = curProg().items[d.i], s = +d.d;
    if (d.f === 'sets') it.sets = Math.min(10, Math.max(1, it.sets + s));
    if (d.f === 'reps') it.reps = Math.min(50, Math.max(1, it.reps + s));
    if (d.f === 'rest') it.rest = Math.min(600, Math.max(15, it.rest + 15 * s));
    save(); renderOverlay();
  },
  paddex: () => { libSearch = ''; libMuscle = null; push({ type: 'picker', target: 'editor' }); },
  pdelete: () => { const p = curProg(); if (confirm(`Supprimer « ${p.name} » ?`)) { S.programs = S.programs.filter(x => x !== p); save(); pop(); } },

  pick: d => {
    const target = stack[stack.length - 1].target;
    stack.pop();
    if (target === 'workout') S.active.exercises.push(makeExercise(d.id, 0, 10, ex(d.id).rest));
    else curProg().items.push({ key: d.id, sets: 3, reps: 10, rest: ex(d.id).rest });
    save(); renderOverlay(true);
    const o = $('#overlay'); o.scrollTop = o.scrollHeight;
  },
  back: () => pop(),
  muscle: d => { libMuscle = d.id || null; stack.length ? renderOverlay() : render(); },
  openex: d => push({ type: 'exercise', key: d.id }),
  newex: () => push({ type: 'newex' }),
  createex: () => {
    const name = $('#nx-name').value.trim();
    if (!name) return alert("Donnez un nom à l'exercice.");
    S.custom.push({ key: 'custom-' + uid(), name, muscle: $('#nx-muscle').value, equipment: $('#nx-eq').value, rest: +$('#nx-rest').value, custom: true, img: newPhoto });
    newPhoto = null; save(); pop();
  },
  delcustom: d => { if (confirm('Supprimer cet exercice ? Il disparaîtra aussi des programmes.')) { S.custom = S.custom.filter(e => e.key !== d.id); S.programs.forEach(p => p.items = p.items.filter(i => i.key !== d.id)); save(); pop(); } },
  opensession: d => push({ type: 'session', id: d.id }),
  delsession: d => { if (confirm('Supprimer définitivement cette séance ?')) { S.sessions = S.sessions.filter(s => s.id !== d.id); save(); pop(); } },
  metric: d => { metric = d.id; render(); },

  backup: () => share(new Blob([JSON.stringify(S)], { type: 'application/json' }), `forge-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`),
  csv: () => {
    const rows = ['date;seance;exercice;serie;poids_kg;reps'];
    S.sessions.forEach(s => s.exercises.forEach(e => doneSets(e).forEach((x, i) => rows.push([new Date(s.start).toLocaleString('fr-FR'), s.name, ex(e.key).name.replace(/;/g, ','), i + 1, kg(x.w), x.r].join(';')))));
    share(new Blob(['﻿' + rows.join('\n')], { type: 'text/csv' }), 'forge-historique.csv');
  },
  restore: () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = async () => {
      try {
        const d = JSON.parse(await i.files[0].text());
        if (!d.programs || !d.sessions) throw 0;
        if (confirm(`Restaurer cette sauvegarde (${d.sessions.length} séances) ? Les données actuelles seront remplacées.`)) { S = Object.assign(seed(), d); save(); render(); }
      } catch (e) { alert("Ce fichier n'est pas une sauvegarde FORGE."); }
    };
    i.click();
  },
};
const curProg = () => S.programs.find(p => p.id === stack.find(o => o.type === 'editor').id);

async function share(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

let newPhoto = null;
function readPhoto(file) {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), sc = Math.min(1, 480 / Math.max(img.width, img.height));
    c.width = img.width * sc; c.height = img.height * sc;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    newPhoto = c.toDataURL('image/jpeg', 0.7);
    const p = $('#nx-prev'); if (p) { p.src = newPhoto; p.style.display = 'block'; }
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
}

// ---------- Événements ----------
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-tab]');
  if (t) { if (stack.length) { stack.length = 0; renderOverlay(true); } return go(t.dataset.tab); }
  const b = ev.target.closest('[data-a]');
  if (b && A[b.dataset.a]) { ev.preventDefault(); A[b.dataset.a](b.dataset); }
});
document.addEventListener('input', ev => {
  const el = ev.target, k = el.dataset.in;
  if (!k) return;
  if (k === 'libSearch') {
    libSearch = el.value;
    const pos = el.selectionStart;
    stack.length ? renderOverlay() : render();
    const n = document.querySelector('[data-in="libSearch"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  } else if (k === 'pname') { const p = S.programs.find(x => x.id === el.dataset.id); p.name = el.value.toUpperCase(); save(); }
});
document.addEventListener('change', ev => {
  const el = ev.target, k = el.dataset.in;
  if (el.id === 'nx-photo' && el.files[0]) return readPhoto(el.files[0]);
  if (!k) return;
  if (k === 'w' || k === 'r') {
    const st = S.active.exercises[el.dataset.e].sets[el.dataset.s];
    st[k] = k === 'w' ? parseNum(el.value) : Math.round(parseNum(el.value));
    save(); el.value = k === 'w' ? kg(st.w) : st.r;
  }
  if (k === 'rest') { S.active.exercises[el.dataset.e].rest = +el.value; save(); renderOverlay(); }
  if (k === 'keepAwake') { S.keepAwake = el.checked; save(); updateWakeLock(); }
  if (k === 'statsKey') { statsKey = el.value; render(); }
});
document.addEventListener('focusin', ev => { if (ev.target.matches('.num input')) setTimeout(() => ev.target.select(), 0); });

// ---------- Démarrage ----------
render();
if (S.active) push({ type: 'workout' });
tick();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
