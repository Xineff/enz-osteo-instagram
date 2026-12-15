'use strict';
// FORGE — version web d'essai. Données gardées dans ce navigateur (localStorage).

const STORE = 'forge-data-v1';
const MUSCLES = ['Pectoraux', 'Dos', 'Épaules', 'Biceps', 'Triceps', 'Jambes', 'Fessiers', 'Mollets', 'Abdos'];
const EQUIP = ['Barre', 'Haltères', 'Machine', 'Poulie', 'Kettlebell', 'Poids du corps'];
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Données ----------
// Un exercice de programme : { key, mode, reps: [répétitions de chaque série de travail], rest, note }
// mode 'warm' = échauffement (10 reps à 30 %, 10 à 50 %, 3 à 75 %) ; 'deb' = débrayage (1 série de 10 à faible poids).
const PLAN_VERSION = 'ppl4-phase1-c';
const WARM = [['w30', 10], ['w50', 10], ['w75', 3]];
const PCT = { w30: 0.3, w50: 0.5, w75: 0.75 };
const SET_LBL = { w30: '30%', w50: '50%', w75: '75%', deb: 'DÉB' };
const WARM_REST = 60; // repos après une série d'échauffement ou de débrayage (s)
const MODES = [['', 'Directement les séries'], ['warm', 'Échauffement 30 / 50 / 75 %'], ['deb', 'Débrayage (10 reps léger)']];
const isWork = st => !st.t;
const planOf = it => [
  ...(it.mode === 'warm' ? WARM.map(([t, r]) => ({ t, r })) : []),
  ...(it.mode === 'deb' ? [{ t: 'deb', r: 10 }] : []),
  ...it.reps.map(r => ({ r })),
];
const repsTxt = it => {
  const r = it.reps, s = r.every(x => x === r[0]) ? `${r.length}×${r[0]}` : r.join('/');
  return (it.mode === 'warm' ? 'Éch. + ' : it.mode === 'deb' ? 'Déb. + ' : '') + s;
};
const normItem = it => Array.isArray(it.reps) ? Object.assign({ mode: '', note: '' }, it)
  : { key: it.key, mode: '', reps: Array(it.sets || 3).fill(it.reps || 10), rest: it.rest ?? 90, note: '' };

function enzoPrograms() {
  const B = 90, G = 120, V = 240; // couleur de la fiche : bleu 1 min 30, vert 2 min, violet 4 min
  const I = (key, mode, reps, rest, note = '') => ({ key, mode, reps, rest, note });
  const ABS = () => [
    I('Crunches', '', [15], 0, 'Circuit abdos : enchaîner les 4 exercices'),
    I('eb_essuie_glace', '', [15], 0), I('eb_montee_bassin', '', [15], 0), I('eb_crunch_lateral', '', [15], 0),
  ];
  const P = (name, cardio, items) => ({ id: uid(), name, cardio, items });
  return [
    P('PUSH 1', true, [I('eb_dc_decline', 'warm', [20, 15, 10], G), I('eb_incline_cp', 'deb', [15, 15], B), I('eb_ecartes_poulie', 'deb', [15, 15, 15], B),
      I('Side_Lateral_Raise', 'deb', [15, 15, 15, 15], B, 'Haltères, debout'), I('eb_ext_verticale', 'deb', [12, 12, 12], B), I('eb_ext_horizontale', 'deb', [15, 15, 15], B), ...ABS()]),
    P('PULL 1', true, [I('eb_sdt_pronation', 'warm', [20, 15, 10], G), I('eb_tirage_pronation', 'deb', [15, 15, 15], B), I('eb_rowing_uni', 'deb', [12, 12], B),
      I('eb_peckdeck_inv', 'deb', [12, 12, 12], B), I('eb_curl_ez', 'deb', [12, 12, 12], B), I('eb_curl_concentre', 'deb', [12, 12, 12], B), ...ABS()]),
    P('LEGS 1', false, [I('Leg_Extensions', 'warm', [20, 15, 10], G), I('Thigh_Adductor', 'deb', [15, 15, 15], B), I('Hack_Squat', 'warm', [20, 15, 10], V),
      I('Seated_Leg_Curl', 'deb', [15, 15, 15], B), I('Seated_Calf_Raise', 'deb', [12, 12, 12, 12], B, 'Les 4 séries au même poids')]),
    P('PUSH 2', true, [I('eb_incline_cp', 'warm', [20, 15, 10], G), I('eb_cp_convergent', 'deb', [15, 15, 15], B), I('eb_dev_nuque', 'warm', [15, 15], B),
      I('eb_ext_horizontale', 'deb', [12, 12, 12], B), I('eb_ext_verticale', 'deb', [15, 15, 15], B), ...ABS()]),
    P('PULL 2', true, [I('eb_tirage_pronation', 'warm', [20, 15, 10], G), I('eb_tirage_triangle', 'deb', [15, 15, 15], B),
      I('eb_rowing_uni', 'deb', [12, 12], B, 'Ou rowing bûcheron avec les sangles'), I('eb_peckdeck_inv', 'deb', [12, 12, 12], B), I('eb_curl_ez', 'deb', [12, 12, 12], B),
      I('eb_curl_concentre', 'deb', [12, 12, 12], B, '12 reps sur un bras, puis l\'autre'), ...ABS()]),
    P('LEGS 2', false, [I('Seated_Leg_Curl', 'deb', [20, 15, 10], V), I('Leg_Extensions', 'warm', [15, 15, 15], B), I('Thigh_Adductor', 'warm', [15, 15, 15], B),
      I('eb_presse_inclinee', 'deb', [15, 15], B), I('Seated_Calf_Raise', 'deb', [12, 12, 12, 12], B, 'Les 4 séries au même poids')]),
  ];
}
function seed() {
  return { custom: [], programs: enzoPrograms(), sessions: [], active: null, timer: null, cardio: null, keepAwake: true, planVersion: PLAN_VERSION };
}
// Remet d'aplomb des données enregistrées (ou une sauvegarde) et ajoute le programme d'Enzo s'il n'y est pas encore.
function hydrate(d) {
  const hadPlan = d.planVersion === PLAN_VERSION;
  const s = Object.assign(seed(), d, { planVersion: PLAN_VERSION });
  s.programs.forEach(p => { p.items = p.items.map(normItem); });
  // Nouvelle version du programme : remplace les anciennes séances PPL (et les exemples), garde les programmes perso.
  const old = ['PUSH', 'PULL', 'JAMBES', 'PUSH 1', 'PULL 1', 'LEGS 1', 'PUSH 2', 'PULL 2', 'LEGS 2'];
  if (!hadPlan) s.programs = enzoPrograms().concat(s.programs.filter(p => !old.includes(p.name)));
  return s;
}
function load() {
  try { const d = JSON.parse(localStorage.getItem(STORE)); if (d && d.programs) return hydrate(d); } catch (e) {}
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
const workSets = se => se.sets.filter(s => s.done && isWork(s)); // sans échauffement ni débrayage
const sessVolume = s => s.exercises.reduce((a, e) => a + workSets(e).reduce((b, x) => b + x.w * x.r, 0), 0);
const sessSets = s => s.exercises.reduce((a, e) => a + workSets(e).length, 0);
const allDone = s => s.exercises.reduce((a, e) => a + doneSets(e).length, 0);
const isCardio = s => s.kind === 'cardio';
const cardioSec = c => ((c.pauseAt || Date.now()) - c.start - c.paused) / 1000;
const MACHINES = ['Vélo', 'Tapis', 'Elliptique', 'Rameur', 'Escalier', 'Marche', 'Autre'];
// Nom d'une série : « Échauffement 30% », « Débrayage » ou « Série 2 » (numérotées sans compter l'échauffement)
function setName(se, si) {
  const st = se.sets[si];
  if (st.t === 'deb') return 'Débrayage';
  if (st.t) return 'Échauffement ' + SET_LBL[st.t];
  return 'Série ' + se.sets.slice(0, si + 1).filter(isWork).length;
}
const parseNum = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : Math.max(0, n); };

function lastSets(key) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    for (const e of S.sessions[i].exercises) if (e.key === key && doneSets(e).length) return doneSets(e);
  }
  return [];
}
function lastMemo(key) {
  for (let i = S.sessions.length - 1; i >= 0; i--) {
    const e = S.sessions[i].exercises.find(x => x.key === key && x.memo);
    if (e) return e.memo;
  }
  return '';
}
const summary = sets => { sets = sets.filter(isWork); return sets.length ? sets.map(s => `${kg(s.w)}×${s.r}`).join('  ') : 'Première fois'; };

// ---------- Visuels ----------
function vis(e, anim = false, style = '') {
  if (e.img) return `<div class="vis" style="${style}"><img src="${e.img}" alt=""></div>`;
  const pic = 'pic' in e ? e.pic : e.key;
  if (e.custom || !pic) return `<div class="vis" style="${style}"><div class="ph">${e.muscle === 'Abdos' ? '🔥' : '🏋️'}</div></div>`;
  return `<div class="vis ${anim ? 'anim' : ''}" style="${style}"><img src="img/${pic}_0.jpg" alt="" loading="lazy"><img class="b" src="img/${pic}_1.jpg" alt="" loading="lazy"></div>`;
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
    const thisWeek = S.sessions.filter(s => s.start >= weekStart);
    const week = thisWeek.filter(s => !isCardio(s)).length;
    const cardioMin = Math.round(thisWeek.filter(isCardio).reduce((a, s) => a + s.sec, 0) / 60);
    const today = fdate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' });
    return `${title('Prêt à forger ?', today.charAt(0).toUpperCase() + today.slice(1))}
      <div class="pills">${pill(week, 'Séances muscu cette semaine')}${pill(cardioMin, 'Min de cardio cette semaine')}</div>
      ${S.active ? `<div style="margin-top:14px"><button class="btn" data-a="resume">▶ Reprendre : ${esc(S.active.name)}</button></div>` : ''}
      ${S.cardio ? `<div style="margin-top:14px"><button class="btn" data-a="opencardio">▶ Reprendre le cardio</button></div>` : ''}
      <h2 class="d">Mes programmes <button class="plus" data-a="newprog" aria-label="Nouveau programme">⊕</button></h2>
      ${S.programs.map(p => `<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <div class="d y" style="font-size:34px">${esc(p.name)}</div>
          <button class="link" data-a="editprog" data-id="${p.id}">Modifier</button>
        </div>
        <div class="thumbs">${p.items.map(it => { const e = ex(it.key); return `<div class="th">${vis(e)}<div>${esc(e.name)}</div><div class="m">${repsTxt(it)}</div></div>`; }).join('')}</div>
        ${p.cardio ? `<div class="note" style="margin:-4px 0 10px">+ Cardio LISS 20 à 30 min à la fin</div>` : ''}
        <button class="btn" data-a="start" data-id="${p.id}">⚡ Lancer la séance</button>
      </div>`).join('')}
      <button class="btn ghost" data-a="startfree">+ Séance libre</button>
      <h2 class="d">Coin cardio</h2>
      <div class="card">
        <div class="note" style="margin-bottom:10px">Chrono avec objectif. Le cardio est enregistré dans l'historique.</div>
        <div style="display:flex;gap:8px">${[20, 30, 40].map(m => `<button class="btn ghost small" data-a="cardio" data-id="${m}">${m} min</button>`).join('')}</div>
      </div>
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
        <div><div class="nm d">${esc(s.name)}</div><div class="info">${isCardio(s) ? `${esc(s.machine)} · ${Math.round(s.sec / 60)} min` : `${dur(s.end - s.start)} · ${sessSets(s)} séries · ${tonnes(sessVolume(s))}`}</div></div>
      </button></div>`).join('')}`;
  },

  stats() {
    const seg = `<div class="seg">${[['all', "Vue d'ensemble"], ['ex', 'Par exercice']].map(([k, l]) => `<button data-a="statsview" data-id="${k}" class="${statsView === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    if (!S.sessions.length) return `${title('Progrès')}<div class="card empty">Vos courbes apparaîtront ici après votre première séance enregistrée.</div>`;
    if (statsView === 'all') return `${title('Progrès')}${seg}${overview()}`;
    const counts = {};
    S.sessions.forEach(s => s.exercises.forEach(e => { if (workSets(e).length) counts[e.key] = (counts[e.key] || 0) + 1; }));
    const practiced = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    if (!practiced.length) return `${title('Progrès')}${seg}<div class="card empty">Aucune série de musculation enregistrée pour l'instant.</div>`;
    if (!practiced.includes(statsKey)) statsKey = practiced[0];
    const e = ex(statsKey);
    const pts = S.sessions.map(s => {
      const sets = s.exercises.filter(x => x.key === statsKey).flatMap(workSets);
      if (!sets.length) return null;
      let v;
      if (metric === 'max') v = Math.max(...sets.map(x => x.w));
      else if (metric === '1rm') v = e1rm(sets);
      else v = sets.reduce((a, x) => a + x.w * x.r, 0);
      return { t: s.start, v };
    }).filter(Boolean);
    const first = pts[0].v, last = pts[pts.length - 1].v, best = Math.max(...pts.map(p => p.v));
    const evo = first > 0 ? Math.round((last - first) / first * 100) : 0;
    return `${title('Progrès')}${seg}
      <div class="card" style="position:relative"><div class="selex">${vis(e)}<div style="flex:1"><div class="d" style="font-size:22px">${esc(e.name)}</div><div class="y" style="font-size:12px">Changer d'exercice ▾</div></div></div>
        <select data-in="statsKey">${practiced.map(k => `<option value="${k}" ${k === statsKey ? 'selected' : ''}>${esc(ex(k).name)}</option>`).join('')}</select></div>
      <div class="seg">${[['max', 'Charge max'], ['1rm', '1RM estimé'], ['vol', 'Volume']].map(([k, l]) => `<button data-a="metric" data-id="${k}" class="${metric === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="card">${lineChart(pts, { fmt: v => kg(Math.round(v * 10) / 10) + ' kg' })}</div>
      <div class="pills">${pill(kg(Math.round(best)), 'Meilleur (kg)')}${pill(kg(Math.round(last)), 'Dernier (kg)')}${pill((evo >= 0 ? '+' : '') + evo + ' %', 'Évolution')}</div>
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
let statsKey = null, metric = 'max', libMuscle = null, libSearch = '', statsView = 'all', trendMuscle = null;

function libraryBody(list, action) {
  return `<input class="search" type="search" placeholder="Rechercher" value="${esc(libSearch)}" data-in="libSearch">
    <div class="chips"><button class="chip ${!libMuscle ? 'on' : ''}" data-a="muscle" data-id="">Tous</button>${MUSCLES.map(m => `<button class="chip ${libMuscle === m ? 'on' : ''}" data-a="muscle" data-id="${m}">${m}</button>`).join('')}</div>
    <div class="grid">${list.map(e => `<button class="tile" data-a="${action}" data-id="${esc(e.key)}">${vis(e)}<div class="nm">${esc(e.name)}</div><div class="mu">${esc(e.muscle)}</div></button>`).join('')}</div>`;
}

// ---------- Graphiques SVG ----------
// Chaque graphique : une seule série (jaune), une zone tactile par point/barre, et une légende
// sous le graphique qui affiche la valeur touchée.
const fnum = (v, d = 0) => v.toFixed(d).replace('.', ',');
const chartWrap = (svg, hint) => `<div class="chart">${svg}<div class="cap">${hint || 'Touchez la courbe pour voir les valeurs'}</div></div>`;
const hitCols = (pts, x0, w, H, tip) => pts.map((p, i) => `<rect class="hit" data-a="pt" data-id="${esc(tip(p))}" x="${x0 + i * w}" y="0" width="${w}" height="${H}" fill="transparent"/>`).join('');
const dlabel = t => fdate(t, { day: 'numeric', month: 'short' });

// pts = [{t, v}] ; o.fmt = texte d'une valeur ; o.ref = ligne de référence (ex. 100) ; o.dec = décimales de l'axe
function lineChart(pts, o = {}) {
  const fmt = o.fmt || (v => fnum(v));
  const W = 340, H = 210, L = 34, R = 10, T = 12, B = 24;
  const vs = pts.map(p => p.v).concat(o.ref != null ? [o.ref] : []);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi === lo) { lo = Math.max(0, lo - 5); hi = hi + 5; }
  const pad = (hi - lo) * 0.12; lo = Math.max(0, lo - pad); hi += pad;
  const n = pts.length, step = (W - L - R) / Math.max(1, n - 1);
  const x = i => n === 1 ? (L + W - R) / 2 : L + i * step;
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  let grid = '';
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2b2b2b"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${fnum(v, o.dec || 0)}</text>`; }
  if (o.ref != null) grid += `<line x1="${L}" x2="${W - R}" y1="${y(o.ref)}" y2="${y(o.ref)}" stroke="#777" stroke-dasharray="4 4"/>`;
  const line = pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ');
  const area = `${x(0)},${H - B} ${line} ${x(n - 1)},${H - B}`;
  const lbl = [0, Math.floor((n - 1) / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i)
    .map(i => `<text x="${x(i)}" y="${H - 6}" text-anchor="${n > 1 && i === n - 1 ? 'end' : n > 1 && i === 0 ? 'start' : 'middle'}">${dlabel(pts[i].t)}</text>`).join('');
  const hw = n === 1 ? W - L - R : step;
  return chartWrap(`<svg viewBox="0 0 ${W} ${H}" width="100%">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD100" stop-opacity=".35"/><stop offset="1" stop-color="#FFD100" stop-opacity="0"/></linearGradient></defs>
    ${grid}<polygon points="${area}" fill="url(#g)"/><polyline points="${line}" fill="none" stroke="#FFD100" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="#FFD100" stroke="#1c1c1c" stroke-width="2"/>`).join('')}${lbl}
    ${hitCols(pts, n === 1 ? L : L - step / 2, hw, H, p => `${dlabel(p.t)} : ${fmt(p.v)}`)}</svg>`);
}
// pts = [{t, v}] par semaine ; o.unit = unité affichée en haut ; o.fmt = texte d'une valeur
function barChart(pts, o = {}) {
  if (!pts.length) return '';
  const fmt = o.fmt || (v => fnum(v));
  const W = 340, H = 170, L = 30, R = 6, T = 14, B = 22;
  let hi = Math.max(...pts.map(p => p.v)) * 1.15 || 1;
  if (o.int) hi = Math.max(2, Math.ceil(hi / 2) * 2); // graduations entières (ex. nombre de séances)
  const bw = (W - L - R) / pts.length;
  const y = v => T + (H - T - B) * (1 - v / hi);
  let g = '';
  for (let k = 0; k <= 2; k++) { const v = hi * k / 2; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2b2b2b"/><text x="${L - 5}" y="${y(v) + 3}" text-anchor="end">${fnum(v, hi < 10 && !o.int ? 1 : 0)}</text>`; }
  return chartWrap(`<svg viewBox="0 0 ${W} ${H}" width="100%">${g}
    ${pts.map((p, i) => p.v > 0 ? `<rect x="${L + i * bw + bw * 0.18}" y="${y(p.v)}" width="${bw * 0.64}" height="${H - B - y(p.v)}" rx="3" fill="#FFD100"/>` : '').join('')}
    ${pts.map((p, i) => (i % Math.ceil(pts.length / 4) === 0) ? `<text x="${L + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${dlabel(p.t)}</text>` : '').join('')}
    ${o.unit ? `<text x="${L}" y="9">${o.unit}</text>` : ''}
    ${hitCols(pts, L, bw, H, p => `Semaine du ${dlabel(p.t)} : ${fmt(p.v)}`)}</svg>`, 'Touchez une barre pour voir la valeur');
}

// ---------- Tendances générales ----------
const weekOf = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
function lastWeeks(n) { const w0 = weekOf(Date.now()), out = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(w0); d.setDate(d.getDate() - 7 * i); out.push(d.getTime()); } return out; }
const e1rm = sets => Math.max(0, ...sets.map(x => x.r <= 1 ? x.w : x.w * (1 + x.r / 30)));
// Indice de force : pour chaque exercice, 1RM estimé de la séance ÷ 1RM de sa 1re séance (× 100),
// puis moyenne de la semaine. 100 = niveau de départ.
function forceIndex() {
  const base = {}, byWeek = {};
  [...S.sessions].sort((a, b) => a.start - b.start).forEach(s => s.exercises.forEach(e => {
    const v = e1rm(workSets(e)); if (!v) return;
    if (!base[e.key]) base[e.key] = v;
    const w = weekOf(s.start); (byWeek[w] = byWeek[w] || []).push(v / base[e.key] * 100);
  }));
  return Object.keys(byWeek).map(Number).sort((a, b) => a - b).map(t => ({ t, v: byWeek[t].reduce((a, b) => a + b, 0) / byWeek[t].length }));
}
function overview() {
  const weeks = lastWeeks(12), muscu = S.sessions.filter(s => !isCardio(s));
  const per = f => weeks.map(t => ({ t, v: S.sessions.filter(s => weekOf(s.start) === t).reduce((a, s) => a + f(s), 0) }));
  const volOf = s => s.exercises.filter(e => !trendMuscle || ex(e.key).muscle === trendMuscle).reduce((a, e) => a + workSets(e).reduce((b, x) => b + x.w * x.r, 0), 0);
  const vol = per(s => isCardio(s) ? 0 : volOf(s) / 1000);
  const count = per(s => isCardio(s) ? 0 : 1);
  const cardio = per(s => isCardio(s) ? s.sec / 60 : 0);
  const force = forceIndex().slice(-12);
  const muscles = MUSCLES.filter(m => muscu.some(s => s.exercises.some(e => ex(e.key).muscle === m && workSets(e).length)));
  // 4 dernières semaines contre les 4 d'avant
  const sum = (a, i, j) => a.slice(i, j).reduce((x, p) => x + p.v, 0);
  const cmp = a => { const now = sum(a, 8, 12), before = sum(a, 4, 8); return { now, d: before > 0 ? Math.round((now - before) / before * 100) : null }; };
  const tile = (c, l, f) => `<div class="pill"><div class="v d">${f(c.now)}</div><div class="l">${l}</div><div class="dl">${c.d == null ? '&nbsp;' : (c.d >= 0 ? '▲ +' : '▼ ') + c.d + ' %'}</div></div>`;
  const lastF = force.length ? force[force.length - 1].v : null;
  return `<div class="pills">${tile(cmp(count), 'Séances · 4 sem.', v => v)}${tile(cmp(per(s => isCardio(s) ? 0 : sessVolume(s) / 1000)), 'Tonnes · 4 sem.', v => fnum(v, 1))}${tile(cmp(cardio), 'Min cardio · 4 sem.', v => Math.round(v))}</div>
    <p class="note" style="margin:6px 0 0">Flèche : comparaison avec les 4 semaines d'avant.</p>
    <h2 class="d">Indice de force</h2>
    ${force.length ? `<div class="card">${lineChart(force, { ref: 100, fmt: v => `${fnum(v)} (${v >= 100 ? '+' : ''}${fnum(v - 100)} %)` })}</div>
      <p class="note">100 = votre niveau à la première séance de chaque exercice. ${lastF != null ? `Dernière semaine : <b class="y">${lastF >= 100 ? '+' : ''}${fnum(lastF - 100)} %</b>.` : ''} Calculé sur le 1RM estimé de tous vos exercices.</p>`
      : `<div class="card empty">Apparaît après votre première séance.</div>`}
    <h2 class="d">Volume par semaine</h2>
    <div class="chips"><button class="chip ${!trendMuscle ? 'on' : ''}" data-a="tmuscle" data-id="">Tout</button>${muscles.map(m => `<button class="chip ${trendMuscle === m ? 'on' : ''}" data-a="tmuscle" data-id="${m}">${m}</button>`).join('')}</div>
    <div class="card">${barChart(vol, { unit: 'tonnes', fmt: v => fnum(v, 2) + ' t' })}</div>
    <h2 class="d">Séances par semaine</h2>
    <div class="card">${barChart(count, { int: true, unit: 'séances', fmt: v => v + ' séance' + (v > 1 ? 's' : '') })}</div>
    <h2 class="d">Cardio par semaine</h2>
    <div class="card">${barChart(cardio, { unit: 'minutes', fmt: v => Math.round(v) + ' min' })}</div>
    <p class="note">Le volume compte les séries de travail (poids × répétitions), sans échauffement ni débrayage.</p>`;
}

// ---------- Écrans plein écran ----------
const REST_CHOICES = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const restTxt = r => r ? clock(r) : '—';
const keepAwakeToggle = () => `<div class="card toggle"><span>Garder l'écran allumé</span><input type="checkbox" data-in="keepAwake" ${S.keepAwake ? 'checked' : ''} style="width:22px;height:22px;accent-color:#FFD100"></div>`;
const OVERLAYS = {
  workout() {
    const s = S.active;
    if (!s) return '';
    const vol = sessVolume(s), n = sessSets(s);
    return `<div class="topbar"><button data-a="minimize">Réduire</button><button class="strong" data-a="finish">Terminer</button></div>
      <h1 class="d">${esc(s.name)}</h1>
      <div class="stats-line"><span>⏱ <span id="elapsed">${clock((Date.now() - s.start) / 1000)}</span></span><span>✓ ${n} série${n > 1 ? "s" : ""}</span><span>⚖ ${tonnes(vol)}</span></div>
      <div class="bar"></div>
      ${keepAwakeToggle()}
      ${s.exercises.some(se => se.sets.some(st => st.t)) ? `<p class="note" style="margin:-4px 0 12px">30% · 50% · 75% = échauffement (le poids se calcule depuis la 1re série). DÉB = débrayage, 10 reps à faible poids.</p>` : ''}
      ${s.exercises.map((se, ei) => {
        const e = ex(se.key);
        return `<div class="card">
          <div class="exhead">
            <button data-a="openex" data-id="${esc(se.key)}" style="flex:0 0 92px">${vis(e, true, 'height:68px')}</button>
            <div style="min-width:0;flex:1"><div class="name d">${esc(e.name)}</div>${e.muscle ? `<span class="tag">${esc(e.muscle)}</span>` : ''}${se.note ? `<div class="prev" style="color:#FFD100">${esc(se.note)}</div>` : ''}<div class="prev">Dernière fois : ${esc(summary(se.prev || []))}</div></div>
            <label class="restbtn">⏱<b>${restTxt(se.rest)}</b>
              <select data-in="rest" data-e="${ei}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%">${REST_CHOICES.concat(REST_CHOICES.includes(se.rest) ? [] : [se.rest]).sort((a, b) => a - b).map(r => `<option value="${r}" ${r === se.rest ? 'selected' : ''}>${r ? 'Repos ' + clock(r) : 'Sans repos'}</option>`).join('')}</select>
            </label>
          </div>
          <div class="cols"><span>SÉRIE</span><span class="c">KG</span><span class="c">REPS</span><span class="e"></span></div>
          ${se.sets.map((st, si) => `<div class="set ${st.done ? 'done' : ''} ${st.t ? 'warm' : ''}">
            <div class="n d">${st.t ? SET_LBL[st.t] : se.sets.slice(0, si + 1).filter(isWork).length}</div>
            <div class="num"><button data-a="dec" data-e="${ei}" data-s="${si}" data-f="w">−</button><input inputmode="decimal" value="${kg(st.w)}" data-in="w" data-e="${ei}" data-s="${si}"><button data-a="inc" data-e="${ei}" data-s="${si}" data-f="w">+</button></div>
            <div class="num"><button data-a="dec" data-e="${ei}" data-s="${si}" data-f="r">−</button><input inputmode="numeric" value="${st.r}" data-in="r" data-e="${ei}" data-s="${si}"><button data-a="inc" data-e="${ei}" data-s="${si}" data-f="r">+</button></div>
            <button class="ck" data-a="check" data-e="${ei}" data-s="${si}">${st.done ? '✓' : ''}</button>
          </div>`).join('')}
          <div style="display:flex;gap:8px"><button class="addset" data-a="addset" data-e="${ei}">+ Ajouter une série</button>${se.sets.length ? `<button class="addset" style="width:auto;padding:10px 14px" data-a="delset" data-e="${ei}">− Série</button>` : ''}</div>
          ${se.lastMemo ? `<div class="prev" style="margin-top:10px">📝 Dernière note : ${esc(se.lastMemo)}</div>` : ''}
          <textarea class="memo" rows="2" data-in="memo" data-e="${ei}" placeholder="Note sur cet exercice (sensations, réglage machine…)">${esc(se.memo || '')}</textarea>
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
      <div class="card toggle"><span>Cardio LISS 20 à 30 min à la fin</span><input type="checkbox" data-in="pcardio" ${p.cardio ? 'checked' : ''} style="width:22px;height:22px;accent-color:#FFD100"></div>
      ${p.items.map((it, i) => { const e = ex(it.key); return `<div class="card pitem">
        <div class="top">${vis(e)}<div class="nm">${esc(e.name)}</div>
          <button data-a="pup" data-i="${i}" ${i === 0 ? 'disabled style="opacity:.25"' : ''}>▲</button>
          <button data-a="pdown" data-i="${i}" ${i === p.items.length - 1 ? 'disabled style="opacity:.25"' : ''}>▼</button>
          <button data-a="pdel" data-i="${i}">✕</button></div>
        <div class="step">Avant les séries <select data-in="pmode" data-i="${i}">${MODES.map(([k, l]) => `<option value="${k}" ${it.mode === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        ${stepper('Séries', it.reps.length, i, 'sets')}${stepper('Répétitions', it.reps.join(' / '), i, 'reps')}${stepper('Repos', restTxt(it.rest), i, 'rest')}
        <input class="search" style="margin:8px 0 0;background:#2b2b2b;font-size:14px" placeholder="Consigne (facultatif)" value="${esc(it.note)}" data-in="pnote" data-i="${i}">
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
    const hist = S.sessions.map(s => { const xs = s.exercises.filter(x => x.key === o.key); return { t: s.start, sets: xs.flatMap(workSets), memo: xs.map(x => x.memo).filter(Boolean).join(' · ') }; }).filter(h => h.sets.length || h.memo).reverse();
    const best = Math.max(0, ...hist.flatMap(h => h.sets.map(s => s.w)));
    return `<div class="topbar"><button data-a="back">‹ Retour</button>${e.custom ? `<button data-a="delcustom" data-id="${esc(e.key)}" style="color:#ff5a4f">Supprimer</button>` : '<span></span>'}</div>
      ${vis(e, true, 'height:250px;border-radius:18px')}
      <h1 class="d" style="font-size:36px;margin-top:16px">${esc(e.name)}</h1>
      <div style="margin:8px 0 14px">${e.muscle ? `<span class="tag">${esc(e.muscle)}</span>` : ''} <span class="m" style="font-size:13px;font-weight:600">${esc(e.equipment)}</span></div>
      <div class="pills">${pill(hist.length ? kg(best) + ' kg' : '—', 'Record')}${pill(hist.length, 'Séances')}</div>
      ${hist.length ? `<h2 class="d">Historique</h2>` + hist.slice(0, 15).map(h => `<div class="card"><b style="font-size:14px">${fdate(h.t, { day: 'numeric', month: 'short', year: 'numeric' })}</b><div class="m" style="font-size:14px;margin-top:4px">${summary(h.sets)}</div>${h.memo ? `<div class="prev" style="margin-top:4px">📝 ${esc(h.memo)}</div>` : ''}</div>`).join('') : ''}
      ${e.custom ? '' : `<p class="note">Illustrations : Free Exercise DB (domaine public).</p>`}`;
  },

  session(o) {
    const s = S.sessions.find(x => x.id === o.id);
    if (!s) return '';
    const head = `<div class="topbar"><button data-a="back">‹ Retour</button><button data-a="delsession" data-id="${s.id}" style="color:#ff5a4f">Supprimer</button></div>
      ${title(s.name, fdate(s.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}`;
    if (isCardio(s)) return `${head}<div class="pills">${pill(Math.round(s.sec / 60) + ' min', 'Durée')}${pill(s.target + ' min', 'Objectif')}${pill(esc(s.machine), 'Machine')}</div>
      <p class="note" style="margin-top:10px">De ${new Date(s.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} à ${new Date(s.end).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.</p>`;
    return `${head}
      <div class="pills" style="margin-bottom:12px">${pill(dur(s.end - s.start), 'Durée')}${pill(sessSets(s), 'Séries')}${pill(tonnes(sessVolume(s)), 'Volume')}</div>
      <h2 class="d">Notes de la séance</h2>
      <div class="card notes">${s.exercises.some(se => se.memo)
        ? s.exercises.filter(se => se.memo).map(se => `<div class="nt"><b>${esc(ex(se.key).name)}</b><div>${esc(se.memo)}</div></div>`).join('')
        : '<div class="note">Aucune note pour cette séance.</div>'}</div>
      <h2 class="d">Détail</h2>
      ${s.exercises.map(se => { const e = ex(se.key); return `<div class="card"><div class="exhead" style="align-items:center;margin-bottom:8px">${vis(e, false, 'flex:0 0 64px;height:46px')}<div class="d" style="font-size:19px">${esc(e.name)}</div></div>
        ${se.sets.map((st, i) => `<div class="line"><span class="m">${setName(se, i)}</span><b>${kg(st.w)} kg × ${st.r}</b></div>`).join('')}
        ${se.memo ? `<div class="prev" style="margin-top:6px">📝 ${esc(se.memo)}</div>` : ''}</div>`; }).join('')}`;
  },

  cardio() {
    const c = S.cardio;
    if (!c) return '';
    return `<div class="topbar"><button data-a="minimize">Réduire</button><button class="strong" data-a="cardiofinish">Terminer</button></div>
      <h1 class="d">Cardio LISS</h1>
      <div class="sub">Objectif ${c.target} min</div><div class="bar"></div>
      <div class="card" style="text-align:center;padding:26px 14px">
        <div class="d y" id="cardio-time" style="font-size:84px;line-height:1">${clock(cardioSec(c))}</div>
        <div class="track" style="margin-top:16px;height:8px;background:#2b2b2b;border-radius:6px;overflow:hidden"><div id="cardio-bar" style="height:100%;background:#FFD100;width:${Math.min(100, cardioSec(c) / (c.target * 0.6))}%"></div></div>
        <div class="note" id="cardio-msg" style="margin-top:10px">${c.beeped ? 'Objectif atteint ! Vous pouvez continuer ou terminer.' : c.pauseAt ? 'En pause' : 'Rythme modéré et régulier'}</div>
      </div>
      <div class="seg">${[20, 30, 40].map(m => `<button data-a="cardiotarget" data-id="${m}" class="${c.target === m ? 'on' : ''}">${m} min</button>`).join('')}</div>
      <div class="card"><div class="step">Machine <select data-in="machine">${MACHINES.map(m => `<option ${c.machine === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>
      ${keepAwakeToggle()}
      <button class="btn ${c.pauseAt ? '' : 'ghost'}" data-a="cardiopause">${c.pauseAt ? '▶ Reprendre' : '❚❚ Pause'}</button>
      <button class="danger" data-a="cardiocancel">Annuler sans enregistrer</button>`;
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
// Prépare un exercice de séance : séries d'échauffement / débrayage puis séries de travail,
// avec les poids de la dernière fois.
function makeExercise(it) {
  if (typeof it === 'string') it = { key: it, mode: '', reps: [10, 10, 10], rest: ex(it).rest };
  const prev = lastSets(it.key), prevWork = prev.filter(isWork);
  let wi = 0;
  const sets = planOf(it).map(p => {
    const src = p.t ? prev.find(x => x.t === p.t) : (prevWork[wi] || prevWork[prevWork.length - 1]);
    if (!p.t) wi++;
    const st = { w: src ? src.w : 0, r: p.r, done: false };
    if (p.t) st.t = p.t;
    return st;
  });
  const se = { key: it.key, rest: it.rest ?? ex(it.key).rest, note: it.note || '', sets, prev, lastMemo: lastMemo(it.key) };
  fillWarm(se, true);
  return se;
}
// Poids d'échauffement = 30 / 50 / 75 % du poids de la 1re série de travail (arrondi à 0,5 kg).
function fillWarm(se, onlyEmpty) {
  const w = (se.sets.find(isWork) || {}).w || 0;
  se.sets.forEach(st => { const pct = PCT[st.t]; if (pct && !st.done && (!onlyEmpty || !st.w)) st.w = Math.round(w * pct * 2) / 2; });
}
function weightChanged(ei, si) {
  const se = S.active.exercises[ei];
  if (se.sets.findIndex(isWork) === +si) fillWarm(se, false);
}
function startProgram(p) {
  S.active = { id: uid(), name: p.name, start: Date.now(), cardio: !!p.cardio, exercises: p.items.map(makeExercise) };
  save(); push({ type: 'workout' });
}
function finishWorkout() {
  const s = S.active, wantCardio = s.cardio && !S.cardio;
  delete s.cardio;
  s.exercises.forEach(e => { e.sets = e.sets.filter(x => x.done); delete e.prev; delete e.note; delete e.lastMemo; e.memo = (e.memo || '').trim(); if (!e.memo) delete e.memo; });
  s.exercises = s.exercises.filter(e => e.sets.length || e.memo);
  s.end = Date.now();
  const saved = s.exercises.length > 0;
  if (saved) S.sessions.push(s);
  S.active = null; stopTimer(); save();
  stack.length = 0; renderOverlay(true); go('history');
  if (saved) push({ type: 'session', id: s.id }); // récap de la séance
  if (wantCardio && confirm('Séance enregistrée. Lancer le cardio LISS maintenant ?')) startCardio(30);
}

// ---------- Cardio ----------
function startCardio(target) {
  unlockAudio();
  if (!S.cardio) S.cardio = { start: Date.now(), paused: 0, pauseAt: null, target, machine: S.lastMachine || 'Vélo', beeped: false };
  save(); stack.length = 0; push({ type: 'cardio' });
}
function finishCardio() {
  const c = S.cardio, now = Date.now();
  if (c.pauseAt) { c.paused += now - c.pauseAt; c.pauseAt = null; }
  const sec = Math.round(cardioSec(c));
  S.sessions.push({ id: uid(), kind: 'cardio', name: 'CARDIO LISS', start: c.start, end: now, sec, target: c.target, machine: c.machine, exercises: [] });
  S.lastMachine = c.machine; S.cardio = null; save();
  stack.length = 0; renderOverlay(true); go('history');
}
function tickCardio() {
  const c = S.cardio;
  if (!c) return;
  const sec = cardioSec(c);
  if (!c.beeped && sec >= c.target * 60) { c.beeped = true; save(); if (!document.hidden) beep(); if (stack.some(o => o.type === 'cardio')) renderOverlay(); }
  const t = $('#cardio-time'); if (t) t.textContent = clock(sec);
  const b = $('#cardio-bar'); if (b) b.style.width = Math.min(100, sec / (c.target * 0.6)) + '%';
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
  tickCardio();
  if (!t) { r.classList.remove('open', 'over'); return; }
  const left = (t.end - Date.now()) / 1000;
  if (left <= 0 && !t.over) {
    t.over = true; t.overAt = Date.now(); save();
    if (!document.hidden) beep();
  }
  if (t.over && Date.now() - (t.overAt || 0) > 6000) { S.timer = null; save(); r.classList.remove('open', 'over'); return; }
  const pct = Math.max(0, Math.min(100, 100 * (t.end - Date.now()) / (t.end - t.start)));
  r.classList.add('open'); r.classList.toggle('over', t.over); r.classList.toggle('mini', !!t.mini);
  // Version réduite : petite pastille qui reste affichée pendant qu'on navigue dans l'appli.
  if (t.mini) { r.innerHTML = `<button class="pastille" data-a="texpand"><span class="lbl">${t.over ? 'GO !' : 'Repos'}</span><b class="d">${t.over ? '0:00' : clock(left)}</b><span class="ring" style="--p:${pct}"></span></button>`; return; }
  r.innerHTML = `<div class="row"><div><div class="lbl d">${t.over ? 'Repos terminé' : 'Repos'}</div><div class="nx">${esc(t.next)}</div></div><div class="t d">${t.over ? 'GO !' : clock(left)}</div></div>
    <div class="track"><div style="width:${pct}%"></div></div>
    <div class="btns"><button data-a="tmini" aria-label="Réduire le chrono">⌄ Réduire</button><button data-a="tminus">−15 s</button><button data-a="tplus">+15 s</button><button data-a="tskip">${t.over ? 'OK' : 'Passer'}</button></div>`;
}
setInterval(tick, 250);

// Écran toujours allumé pendant la séance (remplace l'écran verrouillé de la vraie appli).
let wakeLock = null;
async function updateWakeLock() {
  const want = S.keepAwake && !document.hidden && stack.some(o => (o.type === 'workout' && S.active) || (o.type === 'cardio' && S.cardio));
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
    const n = allDone(S.active);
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
      if (nh) next = `${setName(se, se.sets.indexOf(nh))} : ${kg(nh.w)} kg × ${nh.r}`;
      else {
        const ne = S.active.exercises.slice(+d.e + 1).find(e => e.sets.some(x => !x.done));
        if (ne) { const x = ne.sets.find(x => !x.done); name = ex(ne.key).name; next = `Ensuite : ${name} — ${kg(x.w)} kg × ${x.r}`; }
      }
      // Repos court après un échauffement / débrayage, sinon le repos de l'exercice (couleur de la fiche).
      const rest = st.t ? Math.min(WARM_REST, se.rest) : se.rest;
      if ((nh || next) && rest > 0) startTimer(rest, name, next);
    }
    save(); renderOverlay();
  },
  inc: d => { const st = S.active.exercises[d.e].sets[d.s]; st[d.f] = d.f === 'w' ? Math.round((st.w + 2.5) * 100) / 100 : st.r + 1; if (d.f === 'w') weightChanged(d.e, d.s); save(); renderOverlay(); },
  dec: d => { const st = S.active.exercises[d.e].sets[d.s]; st[d.f] = Math.max(0, d.f === 'w' ? Math.round((st.w - 2.5) * 100) / 100 : st.r - 1); if (d.f === 'w') weightChanged(d.e, d.s); save(); renderOverlay(); },
  addset: d => { const se = S.active.exercises[d.e]; const l = se.sets.filter(isWork).pop(); se.sets.push({ w: l ? l.w : 0, r: l ? l.r : 10, done: false }); save(); renderOverlay(); },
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
    if (d.f === 'sets') { if (s > 0 && it.reps.length < 10) it.reps.push(it.reps[it.reps.length - 1]); if (s < 0 && it.reps.length > 1) it.reps.pop(); }
    if (d.f === 'reps') it.reps = it.reps.map(r => Math.min(50, Math.max(1, r + s)));
    if (d.f === 'rest') it.rest = Math.min(600, Math.max(0, it.rest + 15 * s));
    save(); renderOverlay();
  },
  paddex: () => { libSearch = ''; libMuscle = null; push({ type: 'picker', target: 'editor' }); },
  pdelete: () => { const p = curProg(); if (confirm(`Supprimer « ${p.name} » ?`)) { S.programs = S.programs.filter(x => x !== p); save(); pop(); } },

  pick: d => {
    const target = stack[stack.length - 1].target;
    stack.pop();
    if (target === 'workout') S.active.exercises.push(makeExercise(d.id));
    else curProg().items.push({ key: d.id, mode: '', reps: [10, 10, 10], rest: ex(d.id).rest, note: '' });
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
  statsview: d => { statsView = d.id; render(); },
  tmuscle: d => { trendMuscle = d.id || null; render(); },
  pt: (d, b) => { const c = b.closest('.chart'); c.querySelectorAll('.hit.sel').forEach(r => r.classList.remove('sel')); b.classList.add('sel'); c.querySelector('.cap').textContent = d.id; },
  tmini: () => { if (S.timer) { S.timer.mini = true; save(); tick(); } },
  texpand: () => { if (S.timer) { S.timer.mini = false; save(); tick(); } },

  cardio: d => startCardio(+d.id),
  opencardio: () => push({ type: 'cardio' }),
  cardiotarget: d => { S.cardio.target = +d.id; S.cardio.beeped = cardioSec(S.cardio) >= S.cardio.target * 60; save(); renderOverlay(); },
  cardiopause: () => {
    const c = S.cardio;
    if (c.pauseAt) { c.paused += Date.now() - c.pauseAt; c.pauseAt = null; } else c.pauseAt = Date.now();
    save(); renderOverlay();
  },
  cardiofinish: () => {
    const min = Math.round(cardioSec(S.cardio) / 60);
    if (confirm(`Terminer et enregistrer le cardio (${min} min) ?`)) finishCardio();
  },
  cardiocancel: () => { if (confirm('Annuler ce cardio sans l\'enregistrer ?')) { S.cardio = null; save(); stack.length = 0; renderOverlay(true); render(); } },

  backup: () => share(new Blob([JSON.stringify(S)], { type: 'application/json' }), `forge-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`),
  csv: () => {
    const rows = ['date;seance;exercice;serie;poids_kg;reps;duree_min;note'];
    S.sessions.forEach(s => {
      if (isCardio(s)) return rows.push([new Date(s.start).toLocaleString('fr-FR'), s.name, 'Cardio ' + s.machine, '', '', '', Math.round(s.sec / 60)].join(';'));
      s.exercises.forEach(e => doneSets(e).forEach((x, i) => rows.push([new Date(s.start).toLocaleString('fr-FR'), s.name, ex(e.key).name.replace(/;/g, ','), setName(e, i), kg(x.w), x.r, '', i === 0 && e.memo ? e.memo.replace(/[;\n]/g, ' ') : ''].join(';'))));
    });
    share(new Blob(['﻿' + rows.join('\n')], { type: 'text/csv' }), 'forge-historique.csv');
  },
  restore: () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = async () => {
      try {
        const d = JSON.parse(await i.files[0].text());
        if (!d.programs || !d.sessions) throw 0;
        if (confirm(`Restaurer cette sauvegarde (${d.sessions.length} séances) ? Les données actuelles seront remplacées.`)) { S = hydrate(d); save(); render(); }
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
  if (b && A[b.dataset.a]) { ev.preventDefault(); A[b.dataset.a](b.dataset, b); }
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
  else if (k === 'pnote') { curProg().items[el.dataset.i].note = el.value; save(); }
  else if (k === 'memo') { S.active.exercises[el.dataset.e].memo = el.value; save(); }
});
document.addEventListener('change', ev => {
  const el = ev.target, k = el.dataset.in;
  if (el.id === 'nx-photo' && el.files[0]) return readPhoto(el.files[0]);
  if (!k) return;
  if (k === 'w' || k === 'r') {
    const st = S.active.exercises[el.dataset.e].sets[el.dataset.s];
    st[k] = k === 'w' ? parseNum(el.value) : Math.round(parseNum(el.value));
    save(); el.value = k === 'w' ? kg(st.w) : st.r;
    if (k === 'w') { const se = S.active.exercises[el.dataset.e]; if (se.sets.findIndex(isWork) === +el.dataset.s && se.sets.some(x => x.t && PCT[x.t])) { weightChanged(el.dataset.e, el.dataset.s); save(); renderOverlay(); } }
  }
  if (k === 'pmode') { curProg().items[el.dataset.i].mode = el.value; save(); }
  if (k === 'pcardio') { curProg().cardio = el.checked; save(); }
  if (k === 'machine') { S.cardio.machine = el.value; save(); }
  if (k === 'rest') { S.active.exercises[el.dataset.e].rest = +el.value; save(); renderOverlay(); }
  if (k === 'keepAwake') { S.keepAwake = el.checked; save(); updateWakeLock(); }
  if (k === 'statsKey') { statsKey = el.value; render(); }
});
document.addEventListener('focusin', ev => { if (ev.target.matches('.num input')) setTimeout(() => ev.target.select(), 0); });

// ---------- Démarrage ----------
render();
if (S.active) push({ type: 'workout' });
else if (S.cardio) push({ type: 'cardio' });
save(); // enregistre tout de suite l'ajout du programme PPL
tick();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
