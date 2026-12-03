// Generates short plain-Hebrew explanations ("במילים שלנו") for every verse of a book, one chapter per
// request, with Gemini. Output: src/data/explain/<Book>.json = string[][] (chapter → verse → explanation).
// Usage: node scripts/build-explain.mjs Genesis [Exodus …]   (needs GEMINI access; resumes from a cache dir)
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const cacheDir = process.env.EXPLAIN_CACHE ?? path.join(root, '.explain-cache');
const MODEL = process.env.EXPLAIN_MODEL ?? 'gemini-3.5-flash';
const strip = (s) => s.replace(/[֑-ֽ֯׀׃]/g, '').replace(/־/g, '-');

const PROMPT = (book, ch, verses) => `אתה מורה לתנ"ך שמסביר לקהל רחב בעברית פשוטה ועכשווית.
לפניך פרק ${ch} בספר ${book}. לכל פסוק כתוב הסבר קצר במילים שלנו: משפט אחד או שניים (עד 35 מילים),
שמסביר מה קורה או מה נאמר, ומבאר מילים קשות. היצמד לפשט ולפירוש המסורתי המקובל (רש"י ופרשני הפשט),
בלי דעות אישיות, בלי ביקורת המקרא ובלי הטפה. כתוב בכבוד, ובשם ה' כתוב "ה'".
החזר JSON בלבד: מערך של מחרוזות, אחת לכל פסוק, בדיוק ${verses.length} פריטים, לפי הסדר.

${verses.map((v, i) => `${i + 1}. ${strip(v)}`).join('\n')}`;

async function ask(prompt) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': 'proxy' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.3,
          ...(MODEL.startsWith('gemma') ? { thinkingConfig: { thinkingLevel: 'minimal' } } : {}),
        },
      }),
      signal: AbortSignal.timeout(120000),
    }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
    if (res.ok) {
      const j = await res.json();
      const text = j.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text).join('') ?? '';
      try {
        return JSON.parse(text);
      } catch {
        /* retry */
      }
    } else console.warn('  http', res.status, (await res.text()).replace(/\s+/g, ' ').slice(0, 160));
    await new Promise((r) => setTimeout(r, 15000 + 5000 * attempt));
  }
  throw new Error('failed');
}

const HE = { Genesis: 'בראשית', Exodus: 'שמות', Leviticus: 'ויקרא', Numbers: 'במדבר', Deuteronomy: 'דברים' };

for (const book of process.argv.slice(2)) {
  const { chapters } = JSON.parse(fs.readFileSync(path.join(root, 'src/data/tanakh', `${book}.json`), 'utf8'));
  fs.mkdirSync(path.join(cacheDir, book), { recursive: true });
  const jobs = chapters.map((verses, i) => async () => {
    const f = path.join(cacheDir, book, `${i + 1}.json`);
    if (fs.existsSync(f)) return;
    let out = await ask(PROMPT(HE[book] ?? book, i + 1, verses));
    if (!Array.isArray(out) || out.length !== verses.length) out = await ask(PROMPT(HE[book] ?? book, i + 1, verses));
    if (!Array.isArray(out) || out.length !== verses.length) throw new Error(`${book} ${i + 1}: got ${out?.length}`);
    fs.writeFileSync(f, JSON.stringify(out.map(String)));
    process.stdout.write(`${book} ${i + 1} `);
  });
  // a few chapters at a time
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Number(process.env.EXPLAIN_JOBS ?? 3) }, async () => { while (queue.length) await queue.shift()().catch((e) => console.warn('\n', e.message)); }));
  const all = chapters.map((_, i) => {
    const f = path.join(cacheDir, book, `${i + 1}.json`);
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  });
  fs.mkdirSync(path.join(root, 'src/data/explain'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/data/explain', `${book}.json`), JSON.stringify(all));
  console.log(`\n${book}: ${all.filter((c) => c.length).length}/${chapters.length} chapters`);
}
