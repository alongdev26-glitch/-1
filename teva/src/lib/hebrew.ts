// Pure Hebrew text helpers. No imports, so node --test can load this file directly.

const TAAMIM = /[֑-ֽ֯׀ׅׄ]/g; // cantillation, meteg, paseq, upper/lower dots
const NIKUD = /[ְ-ׇּׁׂ]/g; // vowels, dagesh, shin/sin dots, qamats qatan

/** Remove cantillation marks (טעמים). */
export function stripTaamim(s: string): string {
  return s.replace(TAAMIM, '').replace(/ {2,}/g, ' ');
}

/** Remove vowel points (ניקוד). Cantillation is removed too, since it never appears without vowels. */
export function stripNikud(s: string): string {
  return stripTaamim(s).replace(NIKUD, '');
}

export function displayText(s: string, opts: { nikud: boolean; taamim: boolean }): string {
  if (!opts.nikud) return stripNikud(s);
  if (!opts.taamim) return stripTaamim(s);
  return s;
}

/** Clean a Sefaria verse: drop footnotes, HTML tags, entities and the {פ}/{ס} section markers. */
export function cleanSefariaHtml(html: string): string {
  return html
    .replace(/<sup[^>]*>.*?<\/sup>\s*<i class="footnote">.*?<\/i>/g, '')
    .replace(/<i class="footnote">.*?<\/i>/g, '')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&thinsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z]+;/g, '')
    .replace(/\{[פס]\}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Split a verse into tappable tokens. Words joined by a maqaf (־) become separate tokens;
 * the maqaf stays on the first one and `joined` is true so no space is drawn after it.
 */
export function tokenize(verse: string): { text: string; joined: boolean }[] {
  const out: { text: string; joined: boolean }[] = [];
  for (const word of verse.split(/\s+/).filter(Boolean)) {
    const parts = word.split(/(?<=־)/);
    parts.forEach((p, i) => out.push({ text: p, joined: i < parts.length - 1 }));
  }
  return out;
}

const ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
const TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
const HUNDREDS = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];

/** Hebrew numeral letters without punctuation: 15 → טו, 16 → טז, 125 → קכה. Supports 1–999. */
export function hebrewNumeralLetters(n: number): string {
  if (!Number.isInteger(n) || n <= 0 || n >= 1000) return String(n);
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let s = HUNDREDS[h];
  if (rest === 15) s += 'טו';
  else if (rest === 16) s += 'טז';
  else s += TENS[Math.floor(rest / 10)] + ONES[rest % 10];
  return s;
}

/** Hebrew numeral with geresh/gershayim: 1 → א׳, 25 → כ״ה. */
export function gematria(n: number): string {
  const s = hebrewNumeralLetters(n);
  if (s.length === 1) return s + '׳';
  return s.slice(0, -1) + '״' + s.slice(-1);
}

export const BOOKS_HE: Record<string, string> = {
  Genesis: 'בראשית', Exodus: 'שמות', Leviticus: 'ויקרא', Numbers: 'במדבר', Deuteronomy: 'דברים',
  Joshua: 'יהושע', Judges: 'שופטים', 'I Samuel': 'שמואל א', 'II Samuel': 'שמואל ב',
  'I Kings': 'מלכים א', 'II Kings': 'מלכים ב', Isaiah: 'ישעיהו', Jeremiah: 'ירמיהו', Ezekiel: 'יחזקאל',
  Hosea: 'הושע', Joel: 'יואל', Amos: 'עמוס', Obadiah: 'עובדיה', Jonah: 'יונה', Micah: 'מיכה',
  Nahum: 'נחום', Habakkuk: 'חבקוק', Zephaniah: 'צפניה', Haggai: 'חגי', Zechariah: 'זכריה', Malachi: 'מלאכי',
  Psalms: 'תהלים', Proverbs: 'משלי', Job: 'איוב', 'Song of Songs': 'שיר השירים', Ruth: 'רות',
  Lamentations: 'איכה', Ecclesiastes: 'קהלת', Esther: 'אסתר', Daniel: 'דניאל', Ezra: 'עזרא',
  Nehemiah: 'נחמיה', 'I Chronicles': 'דברי הימים א', 'II Chronicles': 'דברי הימים ב',
};

export type RefRange = { k: string; b: string; e: string };

/** Sefaria URL ref, e.g. {Numbers, 7:1, 7:17} → "Numbers.7.1-7.17". */
export function sefariaRef(r: RefRange): string {
  // Whole chapters ("108:1" – "112:999", where 999 means "to the end of the chapter") → "Psalms.108-112".
  if (r.b.endsWith(':1') && r.e.endsWith(':999')) {
    const bc = r.b.split(':')[0];
    const ec = r.e.split(':')[0];
    return `${r.k.replace(/ /g, '_')}.${bc === ec ? bc : `${bc}-${ec}`}`;
  }
  return `${r.k.replace(/ /g, '_')}.${r.b.replace(':', '.')}-${r.e.replace(':', '.')}`;
}

/** Hebrew display, e.g. "במדבר ז, א–יז" or "בראשית לז, א – מ, כג". */
export function formatRefHe(r: RefRange): string {
  const [bc, bv] = r.b.split(':').map(Number);
  const [ec, ev] = r.e.split(':').map(Number);
  const book = BOOKS_HE[r.k] ?? r.k;
  if (bc === ec) {
    return bv === ev
      ? `${book} ${hebrewNumeralLetters(bc)}, ${hebrewNumeralLetters(bv)}`
      : `${book} ${hebrewNumeralLetters(bc)}, ${hebrewNumeralLetters(bv)}–${hebrewNumeralLetters(ev)}`;
  }
  return `${book} ${hebrewNumeralLetters(bc)}, ${hebrewNumeralLetters(bv)} – ${hebrewNumeralLetters(ec)}, ${hebrewNumeralLetters(ev)}`;
}

/** Parse "Zechariah 2:14-4:7" (Hebcal haftara format) into a range. */
export function parseRefString(s: string): RefRange | null {
  const m = s.trim().match(/^(.+?) (\d+:\d+)-(\d+:\d+|\d+)$/);
  if (!m) return null;
  const e = m[3].includes(':') ? m[3] : `${m[2].split(':')[0]}:${m[3]}`;
  return { k: m[1], b: m[2], e };
}
