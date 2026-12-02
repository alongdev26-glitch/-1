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
      shacharit: ['Weekday / Shacharit'],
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
      shacharit: ['Torah Study', 'Tzitzit', 'Tallit', 'Adon Olam', 'Yigdal', 'Akedah', 'Sovereignty of Heaven', 'Korbanot', 'Avinu Malkenu', 'Torah Reading', 'Barchi Nafshi', 'Korbanot (Israel)', 'Post Service', 'Vidui and 13 Middot', 'Vehu Rachum', 'Psalm 130', 'Song of the Day', 'LeDavid'],
      arvit: ['Third Blessing after Shema', "Additions for Motza'ei Shabbat", 'Sefirat HaOmer', 'LeDavid', 'Birkat HaLevana', "Keri'at Shema al Hamita"],
      mincha: ['Avinu Malkenu'],
    },
  },
  sefard: {
    file: 'Siddur_Sefard.json',
    prayers: {
      shacharit: ['Upon Arising', 'Weekday Shacharit'],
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
      shacharit: ['Preparatory Prayers', 'Weekday Shacharit'],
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
      if (typeof spec === 'string') {
        // Parts left out of the daily prayer to keep it readable (korbanot, Torah reading, fast-day additions…):
        // an excluded name matches any level of the path below the prayer.
        const skip = conf.exclude?.[id] ?? [];
        const hits = leaves.filter(
          (l) => (l.path === spec || l.path.startsWith(spec + ' / ')) && !l.path.split(' / ').slice(1).some((part) => skip.includes(part)),
        );
        if (!hits.length) console.warn(`[${name}] ${id}: no section ${spec}`);
        const depth = spec.split(' / ').length;
        for (const l of hits) {
          const paras = l.paras.map(clean).filter(Boolean);
          if (!paras.length) continue;
          // Drop the prayer's own heading levels ("תפילת שחרית"); keep what is below it.
          const title = l.he.slice(depth).filter(Boolean).join(' · ') || l.he[l.he.length - 1];
          sections.push({ title, paras });
        }
      } else if (spec.from) {
        // A section's paragraphs from the first one that contains the given words (e.g. Ashrei after the korbanot).
        const leaf = leaves.find((l) => l.path === spec.section);
        const start = leaf ? leaf.paras.findIndex((p) => plain(p).includes(spec.from)) : -1;
        if (start < 0) console.warn(`[${name}] ${id}: "${spec.from}" not found`);
        else sections.push({ title: spec.title, paras: leaf.paras.slice(start).map(clean).filter(Boolean) });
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
    for (let i = 1; i < sections.length; i++) if (sections[i].title === sections[i - 1].title) sections[i].title = '';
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
    `export type Para = { t: string; n?: 1 };\nexport type SiddurSection = { title: string; paras: Para[] };\n` +
    `export type SiddurData = Record<string, SiddurSection[]>;\n\n` +
    `export const SIDDURIM: Record<'ashkenaz' | 'sefard' | 'edot', () => Promise<SiddurData>> = {\n` +
    `  ashkenaz: () => import('./ashkenaz.json') as unknown as Promise<SiddurData>,\n` +
    `  sefard: () => import('./sefard.json') as unknown as Promise<SiddurData>,\n` +
    `  edot: () => import('./edot.json') as unknown as Promise<SiddurData>,\n};\n`,
);
