// Builds src/data/siddur/*.json (full prayer texts) from Sefaria's public export.
// Usage: node scripts/build-siddur.mjs <dir with Siddur_Ashkenaz.json, Siddur_Sefard.json, Siddur_Edot_HaMizrach.json>
// Source files: https://storage.googleapis.com/sefaria-export/json/Liturgy/Siddur/<name>/Hebrew/merged.json
// Each prayer becomes [{ title, paras: [{ t, n? }] }] where n marks an instruction (small print).
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) throw new Error('usage: node scripts/build-siddur.mjs <dir>');
const outDir = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'src', 'data', 'siddur');
fs.mkdirSync(outDir, { recursive: true });

// Which parts of each siddur make up each prayer. A string is a path prefix ("A / B"); an object
// { section, from, title } takes a section from the paragraph containing `from` onwards; { find } takes the paragraphs of a section that contain the given (unpointed) words.
const MAP = {
  ashkenaz: {
    file: 'Siddur_Ashkenaz.json',
    prayers: {
      shacharit: [
        { path: 'Weekday / Shacharit / Preparatory Prayers / Tefillin', as: 'תפילין' },
        { path: 'Weekday / Shacharit / Pesukei Dezimra', as: 'הודו ופסוקי דזמרה' },
        { path: 'Weekday / Shacharit / Pesukei Dezimra / Yishtabach', as: 'ישתבח' },
        { path: 'Weekday / Shacharit / Blessings of the Shema', as: 'קריאת שמע וברכותיה' },
        { path: 'Weekday / Shacharit / Amidah', as: 'עמידה' },
        { path: 'Weekday / Shacharit / Concluding Prayers / Alenu', as: 'עלינו לשבח' },
      ],
      mincha: ['Weekday / Minchah'],
      arvit: ['Weekday / Maariv'],
      modeh: ['Weekday / Shacharit / Preparatory Prayers / Modeh Ani'],
      shema: ['Weekday / Shacharit / Blessings of the Shema'],
      asherYatzar: ['Weekday / Shacharit / Preparatory Prayers / Netilat Yadayim', 'Weekday / Shacharit / Preparatory Prayers / Asher Yatzar'],
      boreNefashot: ['Berachot / Birkat Hanehenin / Eating / Brachot Achronot / Borei Nefashot'],
      meeinShalosh: ['Berachot / Birkat Hanehenin / Eating / Brachot Achronot'],
      tefilatHaderech: ['Berachot / Tefillat HaDerech'],
      birkatHamazon: ['Berachot / Birkat HaMazon'],
      shemaAlHamita: ["Weekday / Maariv / Keri'at Shema al Hamita"],
      birkatHalevana: ['Weekday / Maariv / Birkat HaLevana'],
      chanukah: ['Festivals / Chanukah'],
    },
    exclude: {
      shacharit: ['Torah Study', 'Tzitzit', 'Tallit', 'Adon Olam', 'Yigdal', 'Akedah', 'Sovereignty of Heaven', 'Korbanot', 'Avinu Malkenu', 'Torah Reading', 'Barchi Nafshi', 'Korbanot (Israel)', 'Post Service', 'Vidui and 13 Middot', 'Vehu Rachum', 'Psalm 130', 'Yishtabach', 'Half Kaddish', 'Song of the Day', 'LeDavid'],
      arvit: ['Third Blessing after Shema', "Additions for Motza'ei Shabbat", 'Sefirat HaOmer', 'LeDavid', 'Birkat HaLevana', "Keri'at Shema al Hamita"],
      mincha: ['Avinu Malkenu'],
    },
  },
  sefard: {
    file: 'Siddur_Sefard.json',
    prayers: {
      shacharit: [
        { path: 'Upon Arising / Tefilin', as: 'תפילין' },
        { path: 'Weekday Shacharit / Hodu', as: 'הודו ופסוקי דזמרה' },
        { section: 'Weekday Shacharit / Yishtabach', from: '', until: 'שיר המעלות ממעמקים', title: 'ישתבח' },
        { path: 'Weekday Shacharit / The Shema', as: 'קריאת שמע וברכותיה' },
        { path: 'Weekday Shacharit / Amidah', as: 'עמידה' },
        { path: 'Weekday Shacharit / Aleinu', as: 'עלינו לשבח' },
      ],
      mincha: [{ section: 'Weekday Mincha / Korbanot', from: 'אשרי יושבי ביתך', title: 'אשרי' }, 'Weekday Mincha'],
      arvit: ['Weekday Maariv / The Shema', 'Weekday Maariv / Amidah'],
      modeh: ['Upon Arising / Modeh Ani'],
      shema: ['Weekday Shacharit / The Shema'],
      asherYatzar: [{ section: 'Upon Arising', find: 'אשר יצר את האדם' }, { section: 'Weekday Shacharit', find: 'אשר יצר את האדם' }],
      boreNefashot: ['Blessings / Borei Nefashot'],
      meeinShalosh: ["Blessings / Me'ein Shalosh"],
      tefilatHaderech: ["Blessings / Traveler's Prayer"],
      birkatHamazon: ['Birchat HaMazon / Birchat HaMazon'],
      shemaAlHamita: ['Bedtime Shema'],
      birkatHalevana: ['Kiddush Levanah'],
      chanukah: ['Chanukah / Menorah Lighting'],
    },
    exclude: {
      shacharit: ['Tallit', 'Upon Entering Synagogue', 'Introductory Prayers', 'Morning Prayer', 'Beit Yaakov', 'Song of the Day', "L'David Hashem", 'Kaveh', 'Korbanot', "B'raita d'Rabi Yishmael", 'Avinu Malkeinu', 'For Monday & Thursday', 'Torah Reading', 'Barchi Nafshi'],
      mincha: ['Korbanot', 'Torah Reading for Fast Day', 'Avinu Malkeinu'],
    },
  },
  edot: {
    file: 'Siddur_Edot_HaMizrach.json',
    prayers: {
      shacharit: [
        { path: 'Weekday Shacharit / Order of Tefillin', as: 'תפילין' },
        { path: 'Weekday Shacharit / Hodu', as: 'הודו ופסוקי דזמרה' },
        { section: "Weekday Shacharit / Pesukei D'Zimra", from: '', until: 'ישתבח שמך לעד', title: 'הודו ופסוקי דזמרה' },
        { section: "Weekday Shacharit / Pesukei D'Zimra", from: 'ישתבח שמך לעד', until: 'בעשרת ימי תשובה', title: 'ישתבח' },
        { section: "Weekday Shacharit / Pesukei D'Zimra", from: 'ברכו את', title: 'קריאת שמע וברכותיה' },
        { path: 'Weekday Shacharit / The Shema', as: 'קריאת שמע וברכותיה' },
        { path: 'Weekday Shacharit / Amida', as: 'עמידה' },
        { path: 'Weekday Shacharit / Alenu', as: 'עלינו לשבח' },
      ],
      mincha: [{ section: 'Weekday Mincha / Offerings', from: 'אשרי יושבי ביתך', title: 'אשרי' }, 'Weekday Mincha'],
      arvit: ['Weekday Arvit'],
      modeh: ['Preparatory Prayers / Modeh Ani'],
      shema: ['Weekday Shacharit / The Shema'],
      asherYatzar: [{ section: 'Preparatory Prayers', find: 'אשר יצר את האדם' }],
      boreNefashot: [{ section: 'Blessings on Enjoyments', find: 'בורא נפשות' }],
      meeinShalosh: ['Al Hamihya'],
      tefilatHaderech: ["Assorted Blessings and Prayers / Traveler's Prayer"],
      birkatHamazon: ['Post Meal Blessing'],
      shemaAlHamita: ['Bedtime Shema'],
      birkatHalevana: ['Blessing of the Moon'],
      chanukah: ['Hanukkah / Menorah Lighting'],
    },
    exclude: {
      shacharit: ['Petichat Eliyahu', 'Order of Talit', 'Incense Offering', 'Torah Reading', "Hanna's Prayer", 'Morning Prayer', 'Beit Yaakov', 'Song of the Day', 'Kaveh'],
      mincha: ['Offerings'],
    },
  },
};

const MARKS = /[֑-ׇ]/g;
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/\u05BE/g, ' ').replace(MARKS, '').replace(/[^א-ת ]/g, ' ').replace(/\s+/g, ' ').trim();

function clean(html) {
  const isNote = /^\s*<small>[\s\S]*<\/small>\s*$/.test(html) && !/<\/small>[\s\S]*<small>/.test(html.trim().slice(7, -8));
  const t = html
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<i class="footnote">[\s\S]*?<\/i>/g, '')
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&thinsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z]+;/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*/g, '\n')
    .trim();
  return t ? (isNote ? { t, n: 1 } : { t }) : null;
}

// Occasion tags: a paragraph said only on some days gets o = its occasion, so the app can show it
// only when it applies (and fold it away otherwise). Labels are the siddur's own small-print cues.
const LABELS = [
  [/^בעשי"ת|^בעשרת ימי תשובה/, 'aseret'],
  [/^בחנוכה ופורים/, 'miracles'],
  [/^בחנוכה/, 'chanukah'],
  [/^בפורים/, 'purim'],
  [/^בתענית|^בצום|^נוסח עננו/, 'fast'],
  [/^בליל ראש חודש|^בראש חודש|^בראש חדש|^ביום טוב|^בחול המועד|^בחוה"מ|^בחוה״מ|^לראש חודש/, 'rc'],
  [/^בימים שאין (בהם |אומרים בהם )?תחנון/, 'notachanun'],
  [/^בערב שבת/, 'erevshabbat'],
  [/^במוצאי שבת|^במוצ"ש/, 'motzash'],
  [/^במנחת תשעה באב|^בתשעה באב|^בט' באב/, 'av9'],
  [/^מי שרוצה|^יש נוהגים|^ויש נוהגים|^ויש מוסיפים|^ויש המוסיפים|^ואחר הקדיש יש אומרים|^בתפילת ערבית בארץ ישראל יש נוהגים/, 'custom'],
  [/^בשבת/, 'shabbat'],
  [/^בחול/, 'weekday'],
  [/^בר''ח|^בר"ח/, 'rc'],
  [/^ביו"ט|^ביו''ט|^ביום טוב שחל|^ביו״ט|^במועדים/, 'yomtov'],
  [/^בראש השנה|^בר"ה|^ברה''ש|^ברה"ש/, 'rh'],
  [/^בסוכות/, 'sukkot'],
  [/^בימות החמה/, 'dew'],
  [/^בימות הגשמים/, 'rain'],
  [/^בקיץ/, 'summer'],
  [/^בחורף/, 'winter'],
];
const LAW = /^\(?(טעה|אם טעה|אם שכח|שכח|בכל השנה אם|אם לא אמר|אם נזכר)/;
const raw = (t) => t.replace(MARKS, '').replace(/\u05BE/g, ' ').trim().replace(/^\(/, '');
const labelOf = (t) => LABELS.find(([re]) => re.test(raw(t)))?.[1];
/** Season labels say "winter"/"summer"; the text tells which insertion it is. */
function refine(code, text) {
  const t = raw(text);
  if (code !== 'summer' && code !== 'winter') return code;
  if (t.includes('טל ומטר')) return 'rain';
  if (t.includes('ותן ברכה') || t.startsWith('ברכנו')) return 'dew';
  if (t.includes('משיב הרוח')) return 'winter';
  if (t.includes('מוריד הטל')) return 'summer';
  return code;
}
function tag(paras) {
  // Zimun (said when three ate together) runs from its cue to the first blessing (הזן); it folds away.
  let zimun = false;
  // Birkat HaMazon ends with "דיני שכחה" (what to say if you forgot): rulings, left out of the view.
  let rulings = false;
  for (let i = 0; i < paras.length; i++) {
    const p = paras[i];
    const t = raw(p.t);
    if (/^דיני שכחה/.test(t)) rulings = true;
    if (rulings) {
      p.o = 'law';
      continue;
    }
    if (p.n && /בזימון|מזמנין|לזימון|שלושה או יותר/.test(t)) zimun = true;
    if (zimun && ((/^ברוך אתה/.test(t) && /הזן/.test(t)) || (p.n && /ברכה זו משה|ברכת הזן/.test(t)))) zimun = false;
    if (zimun) {
      p.o = 'zimun';
      continue;
    }
    // Two different cues in one line ("בקיץ: … בחורף: …") stay as they are.
    if (/(בקיץ|בימות החמה)[\s\S]*(בחורף|בימות הגשמים)|(בחורף|בימות הגשמים)[\s\S]*(בקיץ|בימות החמה)/.test(t)) continue;
    if (p.n && LAW.test(t)) {
      p.o = 'law';
      // The make-up blessing it gives ("ברוך… אשר נתן", "לשבת…", "לראש חודש…") goes with it.
      while (paras[i + 1] && (paras[i + 1].n || /^ל(שבת|ראש|שלש)/.test(raw(paras[i + 1].t)))) paras[++i].o = 'law';
      continue;
    }
    const code = labelOf(t);
    // A bare cue ("בחורף:", "בתענית ציבור אומרים") labels the paragraph after it.
    const bare =
      code &&
      t.split(/\s+/).length <= 6 &&
      (/^[^:]*(:|אומרים|אומר|מוסיפים|מסיים|יסיים)$/.test(t.replace(/\s+$/, '')) || (p.n && t.split(/\s+/).length <= 2));
    if (code && bare && paras[i + 1] && !labelOf(paras[i + 1].t)) {
      const c = refine(code, paras[i + 1].t);
      p.o = c;
      paras[i + 1].o = c;
      i++;
      // A run of lines that open alike (each "אבינו מלכנו …") is all part of it.
      const head = raw(paras[i].t).split(/\s+/).slice(0, 2).join(' ');
      while (head.split(' ').length === 2 && paras[i + 1] && !paras[i + 1].o && raw(paras[i + 1].t).startsWith(head + ' ')) paras[++i].o = c;
    } else if (code) p.o = refine(code, t);
    else if (/יעלה ויבוא|יעלה ויבא/.test(t.slice(0, 40))) p.o = 'rc';
    if (p.o === 'rc' || paras[i].o === 'rc') {
      // Inside יעלה ויבוא, the festival names ("לפסח: …", "בחוה"מ סוכות: …") and its ending (זכרנו…) belong to it.
      if (/יעלה ויבוא|יעלה ויבא/.test(raw(paras[i].t).slice(0, 60)))
        while (paras[i + 1] && /^(\S+( \S+)?:|\S+ \S+ \S+:|לרחם בו|זכרנו)/.test(raw(paras[i + 1].t))) paras[++i].o = 'rc';
      continue;
    }
    else if (/^ו?על הנסים/.test(t)) p.o = 'miracles';
    else if (/^עננו /.test(t)) p.o = 'fast';
  }
  return paras;
}

const flat = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(flat) : []);

/** Hebrew title for a schema node. */
const heOf = (node) => node?.heTitle ?? node?.titles?.find((t) => t.lang === 'he' && t.primary)?.text ?? node?.key ?? '';

function build(name, conf) {
  const doc = JSON.parse(fs.readFileSync(path.join(src, conf.file), 'utf8'));
  const textRoot = doc.text;
  const schemaRoot = doc.schema;

  // Walk text + schema together and collect leaf sections with their path and Hebrew path.
  const leaves = [];
  function walk(t, s, p, he) {
    if (t && typeof t === 'object' && !Array.isArray(t)) {
      for (const [k, v] of Object.entries(t)) {
        const child = (s?.nodes ?? []).find((n) => n.enTitle === k || n.key === k || n.titles?.some((x) => x.text === k));
        walk(v, child, [...p, k], [...he, child ? heOf(child) : k]);
      }
    } else {
      leaves.push({ path: p.join(' / '), he, paras: flat(t) });
    }
  }
  walk(textRoot, schemaRoot, [], []);

  const result = {};
  for (const [id, specs] of Object.entries(conf.prayers)) {
    const sections = [];
    for (const spec of specs) {
      if (typeof spec === 'string' || spec.path) {
        // { path, as } puts everything under the path into one part named `as`.
        const as = typeof spec === 'string' ? null : spec.as;
        const at = typeof spec === 'string' ? spec : spec.path;
        const depth = at.split(' / ').length;
        // Parts left out to keep the prayer short (korbanot, Torah reading, fast-day additions…):
        // an excluded name matches any level of the path below the spec.
        const skip = conf.exclude?.[id] ?? [];
        const hits = leaves.filter(
          (l) => (l.path === at || l.path.startsWith(at + ' / ')) && !l.path.split(' / ').slice(depth).some((part) => skip.includes(part)),
        );
        if (!hits.length) console.warn(`[${name}] ${id}: no section ${at}`);
        for (const l of hits) {
          const paras = l.paras.map(clean).filter(Boolean);
          if (!paras.length) continue;
          // Drop the prayer's own heading levels ("תפילת שחרית"); keep what is below it.
          const below = l.he.slice(depth).filter(Boolean).join(' · ');
          const title = as ? [as, below].filter(Boolean).join(' · ') : below || l.he[l.he.length - 1];
          sections.push({ title, paras });
        }
      } else if (spec.from !== undefined) {
        // A section's paragraphs from the first one that contains the given words (e.g. Ashrei after the korbanot).
        const leaf = leaves.find((l) => l.path === spec.section);
        const start = leaf ? leaf.paras.findIndex((p) => plain(p).includes(spec.from)) : -1;
        const stop = spec.until ? leaf?.paras.findIndex((p, i) => i > start && plain(p).includes(spec.until)) ?? -1 : -1;
        if (start < 0) console.warn(`[${name}] ${id}: "${spec.from}" not found`);
        else sections.push({ title: spec.title, paras: leaf.paras.slice(start, stop < 0 ? undefined : stop).map(clean).filter(Boolean) });
      } else {
        const hits = leaves.filter((l) => l.path === spec.section || l.path.startsWith(spec.section + ' / '));
        for (const l of hits) {
          const paras = l.paras.filter((p) => plain(p).includes(spec.find)).map(clean).filter(Boolean);
          if (paras.length) sections.push({ title: '', paras });
        }
        if (!sections.length) console.warn(`[${name}] ${id}: nothing found for "${spec.find}"`);
      }
    }
    // Drop a title that just repeats the previous one.
    let last = null;
    for (const sec of sections) {
      if (sec.title && sec.title === last) sec.title = '';
      else if (sec.title) last = sec.title;
    }
    for (const sec of sections) tag(sec.paras);
    result[id] = sections;
  }
  fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(result));
  const count = Object.values(result).reduce((a, s) => a + s.reduce((b, x) => b + x.paras.length, 0), 0);
  console.log(name, 'prayers:', Object.keys(result).length, 'paragraphs:', count);
}

for (const [name, conf] of Object.entries(MAP)) build(name, conf);

fs.writeFileSync(
  path.join(outDir, 'index.ts'),
  `// Generated by scripts/build-siddur.mjs from Sefaria's public export (Siddur Ashkenaz, Sefard, Edot HaMizrach).\n` +
    `export type Para = { t: string; n?: 1; o?: string };\nexport type SiddurSection = { title: string; paras: Para[] };\n` +
    `export type SiddurData = Record<string, SiddurSection[]>;\n\n` +
    `export const SIDDURIM: Record<'ashkenaz' | 'sefard' | 'edot', () => Promise<SiddurData>> = {\n` +
    `  ashkenaz: () => import('./ashkenaz.json') as unknown as Promise<SiddurData>,\n` +
    `  sefard: () => import('./sefard.json') as unknown as Promise<SiddurData>,\n` +
    `  edot: () => import('./edot.json') as unknown as Promise<SiddurData>,\n};\n`,
);
