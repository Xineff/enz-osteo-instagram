// Mes tâches du jour : une liste proposée chaque matin par l'IA pour Enzo (Instagram, blog, cabinet), à cocher.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const OLIVE = { light: "#55662A", dark: "#B9C98A" };
const S = system({ accent: OLIVE });
const { gray, muted, t, second, round, box, root } = S;
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const TAGS = ["Instagram", "Blog", "Cabinet", "Pause"], MAX_ASKS = 8, HOW_MANY = 5;
// If the answer brings fewer tasks, these fill the list.
const SPARE = [["Instagram", "Répondre aux commentaires"], ["Cabinet", "Vérifier l'agenda Doctolib"], ["Blog", "Noter une idée d'article"], ["Instagram", "Préparer une story du cabinet"], ["Pause", "Marcher 10 minutes dehors"]];
const SYS = "Tu écris des listes de tâches courtes et concrètes, en français. Pas de promesse de guérison, pas de diagnostic, pas de chiffre inventé. Ne répète aucun mot de passe, code ou secret, et aucune information sur un patient.";
const ABOUT = "Tu aides Enzo, ostéopathe D.O. à Hyères. Il anime le compte Instagram @enz.osteopathe et le blog de son site hyeres-osteopathe.fr. Le mardi et le vendredi, un article du blog devient un post Instagram (visuel fait dans Canva, couleurs crème et vert olive) qui renvoie vers le blog ou vers la prise de rendez-vous sur Doctolib. Il prépare ses posts à l'avance et ne publie rien sans les relire.";
const fr = (ctx, day) => sayDay(day, "fr-FR", { weekday: "long", day: "numeric", month: "long" });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// One line per task, "Tag : tâche". A line "Focus : ..." gives the word of the day.
const parse = raw => {
  let focus = "";
  const tasks = String(raw || "").split("\n").map(l => l.replace(/^[\s\-*•\d.)]+/, "").replace(/\*\*/g, "").trim()).filter(Boolean).flatMap(l => {
    const m = l.match(/^([A-Za-zÀ-ÿ]+)\s*[:|–-]\s*(.+)$/), key = m ? m[1].toLowerCase() : "";
    if (key === "focus") { focus = m[2].trim().slice(0, 80); return []; }
    const tag = TAGS.find(g => g.toLowerCase() === key);
    const text = (tag ? m[2] : l).trim();
    return text.length > 2 && text.length <= 70 ? [{ t: text, tag: tag || "Cabinet" }] : [];
  });
  if (!tasks.length) throw new Error("bad answer: no tasks");
  return { focus, tasks };
};

widget = {
  layout: 2,
  initialState: { day: null, tasks: [], focus: "", seq: 0, want: false, asks: { day: null, n: 0 } },
  refreshMinutes: 60,
  leftOut: { small: ["nouvelles"] },
  async load(ctx) {
    const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone);
    if (s.day === today && !s.want) return;
    if (s.asks.day !== today) s.asks = { day: today, n: 0 };
    if (s.asks.n >= MAX_ASKS) { s.want = false; return; }
    s.asks.n++;
    const fresh = s.day !== today, keep = fresh ? [] : s.tasks.filter(x => x.done);
    const left = fresh ? s.tasks.filter(x => !x.done).map(x => x.t).slice(0, 3) : [];
    const seen = fresh ? [] : s.tasks.map(x => x.t);
    const n = Math.max(1, HOW_MANY - Math.min(keep.length, HOW_MANY - 1));
    const prompt = ABOUT + "\n\nNous sommes le " + fr(ctx, today) + "."
      + (left.length ? "\nRestées en suspens hier (reprends-les si c'est utile) : " + left.join(" ; ") + "." : "")
      + (seen.length ? "\nDéjà proposées aujourd'hui, propose autre chose : " + seen.join(" ; ") + "." : "")
      + "\n\nPropose " + n + " tâches concrètes et réalistes pour aujourd'hui (Instagram, blog, cabinet), adaptées au jour de la semaine, dont une petite pause pour souffler. Chaque tâche commence par un verbe et fait 38 caractères au plus."
      + "\nRéponds uniquement par ces lignes, sans rien d'autre :\nFocus : une phrase d'encouragement de 45 caractères au plus\npuis une ligne par tâche, sous la forme « Catégorie : tâche », la catégorie étant Instagram, Blog, Cabinet ou Pause.";
    const got = parse(await claude.ask(prompt, { system: SYS, maxTokens: 600 }));
    const have = new Set([...got.tasks, ...keep].map(x => x.t)), more = SPARE.filter(([, t]) => !have.has(t)).map(([tag, t]) => ({ t, tag }));
    const news = [...got.tasks, ...more].slice(0, n).map(x => ({ id: "t" + (++s.seq), t: x.t, tag: x.tag, done: false }));
    s.tasks = [...news, ...keep.slice(0, HOW_MANY - 1)]; s.focus = got.focus; s.day = today; s.want = false;
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    async cocher(ctx, a) { const x = ctx.state.tasks.find(x => x.id === a.id); if (x) x.done = !x.done; },
    async nouvelles(ctx) { ctx.state.want = true; await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, list = s.tasks, small = f === "small", medium = f === "medium", xl = f === "extraLarge";
    const open = list.filter(x => !x.done).length, spent = s.asks.day === dayOf(ctx.now, ctx.timeZone) && s.asks.n >= MAX_ASKS;
    const again = o => round("sparkle", "Nouvelles idées", "nouvelles", {}, { hidden: spent, ...o });
    if (!list.length) {
      const [big, note, icon] = ctx.loadError ? ["Pas de tâches", "Pas chargé", "cloud-slash"] : ["Préparation", "Un instant", "list-checks"];
      return VStack({ ...root, align: "leading", spacing: 2 }, HStack({ align: "top", maxWidth: "infinity" }, S.tile(icon), Spacer(), small ? null : again({ frameAlign: "topTrailing" })), Spacer(), S.hero(note, big, small ? 17 : 28));
    }
    const tick = x => Button({ action: "cocher", args: { id: x.id }, layoutPriority: 1 }, Icon(x.done ? "check-circle" : "circle", { font: 20, style: x.done ? "fill" : undefined, color: x.done ? OLIVE : gray, width: 32, height: 32, fixedSize: true, label: (x.done ? "Fait, tâche " : "À faire, tâche ") + (list.indexOf(x) + 1) + " : " + x.t }));
    const size = 13, done = list.length - open, today = dayOf(ctx.now, ctx.timeZone);
    // The motif: 1 olive ring that fills as tasks are ticked, the count left in its middle.
    const ring = d => ZStack({ width: d, height: d },
      Circle({ stroke: { color: S.ink, opacity: 0.15 }, lineWidth: 8 }),
      Circle({ stroke: OLIVE, lineWidth: 8, lineCap: "round", trim: [0, done / list.length], rotation: -90, hidden: !done }),
      VStack({ spacing: 0 }, t(open || "✓", 28, "bold", { contentTransition: "numericText", accentable: true }), second(open ? "à faire" : "fini", 15)));
    const title = (x, lines) => t(x.t, size, "semibold", { lineLimit: lines, textAlign: "leading", color: x.done ? muted : S.ink, ...LEFT });
    const room = ctx.height - (small || medium ? 68 : xl ? 240 : 168), n = medium ? 1 : xl ? 5 : 4, h = small ? ctx.height - 64 : Math.floor(room / n);
    const row = x => small
      ? VStack({ align: "leading", spacing: 0, height: h, ...LEFT }, title(x, 3), Spacer({ minLength: 0 }), HStack({ spacing: 4 }, second(x.tag, 13, LEFT), tick(x)))
      : HStack({ spacing: 8, height: h, ...LEFT }, tick(x), VStack({ align: "leading", spacing: 4, ...LEFT }, title(x, medium ? 3 : 2), xl ? second(x.tag, size, { color: x.done ? muted : gray, padding: { top: 2 } }) : null));
    const head = small ? (open ? open + " à faire" : "Fini !") : medium ? "Tâches" : open ? open + (open > 1 ? " tâches restantes" : " tâche restante") : "Tout est fait";
    const pages = List({ id: "taches", spacing: 0, padding: { leading: 4, trailing: medium ? 4 : 0 } }, Header({ height: 32, padding: { trailing: small || medium ? 0 : 36 } }, t(head, small || medium ? 15 : 17, "semibold", { contentTransition: "numericText", accentable: !medium, ...LEFT })), list.map(row));
    const all = ZStack({ align: "topTrailing", ...FULL }, pages, small || medium ? null : again({ width: 36, padding: { trailing: 4 }, frameAlign: "trailing" }));
    if (small) return VStack({ ...root, padding: 0 }, all);
    if (medium) return HStack({ ...root, padding: 0, spacing: 16 }, VStack({ spacing: 8, padding: { leading: 4, top: 4 }, maxHeight: "infinity", frameAlign: "top" }, ring(80), again()), all);
    const top = HStack({ spacing: 16, padding: { horizontal: 4, top: 4 }, height: 84, ...LEFT }, ring(80),
      VStack({ align: "leading", spacing: 4, ...LEFT }, second(cap(fr(ctx, today)), 15), t(s.focus || "Belle journée", 17, "semibold", { lineLimit: 2, textAlign: "leading", ...LEFT })));
    if (!xl) return VStack({ ...root, padding: 0, spacing: 16 }, top, all);
    const by = TAGS.map(g => [g, list.filter(x => x.tag === g)]).filter(([, l]) => l.length);
    const split = HStack({ spacing: 8, padding: { horizontal: 4 }, ...LEFT }, by.map(([g, l]) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(g, 13), t(l.filter(x => x.done).length + " / " + l.length, 15, "semibold"))));
    return VStack({ ...root, padding: 0, spacing: 16 }, top, all, split);
  },
  lockScreen: {
    circular: ctx => { const l = ctx.state.tasks, d = l.filter(x => x.done).length; return Gauge({ value: d, min: 0, max: Math.max(1, l.length), valueLabel: String(l.length - d), label: "Tâches", style: "circularCapacity" }); },
    rectangular: ctx => { const l = ctx.state.tasks, o = l.filter(x => !x.done);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Tâches du jour", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(l.length ? o.length + " sur " + l.length + " à faire" : "En préparation", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Progress({ value: l.length - o.length, total: Math.max(1, l.length) })); },
    inline: ctx => { const o = ctx.state.tasks.filter(x => !x.done).length; return Text(ctx.state.tasks.length ? o + " tâches à faire" : "Tâches du jour"); },
  },
};
