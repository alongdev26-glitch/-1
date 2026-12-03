// Writes src/data/explain/<Book>.json from the generator's per-chapter cache (whatever is done so far).
// Usage: EXPLAIN_CACHE=<dir> node scripts/assemble-explain.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const cache = process.env.EXPLAIN_CACHE ?? path.join(root, '.explain-cache');
for (const book of ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']) {
  const n = JSON.parse(fs.readFileSync(path.join(root, 'src/data/tanakh', `${book}.json`), 'utf8')).chapters.length;
  const all = Array.from({ length: n }, (_, i) => {
    const f = path.join(cache, book, `${i + 1}.json`);
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  });
  fs.writeFileSync(path.join(root, 'src/data/explain', `${book}.json`), JSON.stringify(all));
  console.log(book, all.filter((c) => c.length).length, '/', n);
}
