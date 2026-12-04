// Writes public/privacy.html (the privacy policy as a public web page, for the store listing) from
// src/lib/privacyText.ts. Run: node --experimental-strip-types scripts/build-privacy.mjs
import { writeFileSync } from 'node:fs';

const { SECTIONS } = await import('../src/lib/privacyText.ts');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const link = (s) => esc(s).replace(/https?:\/\/[^\s)]+/g, (u) => `<a href="${u}">${u}</a>`);

const html = `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>בעל קורא · מדיניות פרטיות</title>
<style>
  body { margin: 0; background: #F7F3EA; color: #1D1A15; font: 17px/1.7 system-ui, -apple-system, 'Segoe UI', sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: 28px 18px 60px; }
  h1 { font-size: 30px; margin: 0 0 6px; }
  .lead { color: #7D7466; margin: 0 0 24px; }
  section { background: #FFFDF7; border: 1px solid #E8DCC2; border-radius: 18px; padding: 16px 20px; margin-bottom: 14px; }
  h2 { color: #B8913F; font-size: 21px; margin: 0 0 6px; }
  p { margin: 0; }
  a { color: #6B5530; word-break: break-all; }
  @media (prefers-color-scheme: dark) {
    body { background: #16130E; color: #F1EADB; } section { background: #221D16; border-color: #3B3224; }
    .lead { color: #B2A891; } h2 { color: #D4AD5C; } a { color: #D4AD5C; }
  }
</style>
</head>
<body>
<main>
<h1>מדיניות פרטיות · בעל קורא</h1>
<p class="lead">כאן מוסבר איזה מידע אפליקציית בעל קורא משתמשת בו, מה מוצג לאחרים ואיך שולטים במידע.</p>
${SECTIONS.map((s) => `<section><h2>${esc(s.title)}</h2><p>${link(s.body)}</p></section>`).join('\n')}
</main>
</body>
</html>
`;
writeFileSync(new URL('../public/privacy.html', import.meta.url), html);
console.log('wrote public/privacy.html');
