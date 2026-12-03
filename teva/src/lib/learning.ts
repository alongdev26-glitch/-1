// Today's daily-study portions (Hebcal's learning schedules) and how to show each in the app.
import { DailyLearning, HDate } from '@hebcal/core';
import '@hebcal/learning';
import type { IconName } from '../components/ui';
import type { RefRange } from './hebrew';

export type Study = {
  id: string;
  title: string;
  icon: IconName;
  /** What to learn today, in Hebrew. */
  label: string;
  /** Text to show in the app (bundled Tanakh or fetched from Sefaria); absent for links only. */
  ranges?: RefRange[];
  /** The full text on Sefaria. */
  url?: string;
  /** Verses can be explained with a long press. */
  verses?: boolean;
};

type Ev = { render: (l?: string) => string; url?: () => string | undefined } & Record<string, unknown>;

const lookup = (name: string, hd: HDate): Ev | null => {
  try {
    return (DailyLearning.lookup(name, hd, true) as unknown as Ev) ?? null;
  } catch {
    return null;
  }
};

/** Strip Hebcal's schedule-name prefix ("דַּף יוֹמִי: ערכין דף ט״ז" → "ערכין דף ט״ז"). */
const clean = (s: string) => s.replace(/^[^:]*:\s*/, '').replace(/[֑-ׇ]/g, '');

export function todaysStudy(date: Date = new Date()): Study[] {
  const hd = new HDate(date);
  const out: Study[] = [];

  const ps = lookup('psalms', hd);
  const pr = ps?.reading as [number, number] | undefined;
  if (ps && pr) {
    out.push({
      id: 'psalms', title: 'תהילים יומי', icon: 'music-clef-treble', label: clean(ps.render('he')),
      ranges: [{ k: 'Psalms', b: `${pr[0]}:1`, e: `${pr[1]}:999` }], url: ps.url?.(), verses: true,
    });
  }
  const t929 = lookup('929', hd);
  const r929 = t929?.reading as { book: string; bookChap: number } | undefined;
  if (t929 && r929) {
    out.push({
      id: '929', title: 'פרק יומי בתנ״ך (929)', icon: 'book-open-page-variant', label: clean(t929.render('he')),
      ranges: [{ k: r929.book, b: `${r929.bookChap}:1`, e: `${r929.bookChap}:999` }], url: t929.url?.(), verses: true,
    });
  }
  const ks = lookup('kitzurshulchanaruch', hd);
  const kr = ks?.reading as { b: string; e: string } | undefined;
  if (ks && kr) {
    out.push({
      id: 'kitzur', title: 'הלכה יומית (קיצור שולחן ערוך)', icon: 'scale-balance', label: `סימן ${kr.b.replace(':', ' סעיף ')} – ${kr.e.replace(':', ' סעיף ')}`,
      ranges: [{ k: 'Kitzur Shulchan Arukh', b: kr.b, e: kr.e }], url: ks.url?.(),
    });
  }
  const mi = lookup('mishnayomi', hd);
  const mr = mi?.mishnaYomi as { k: string; v: string }[] | undefined;
  if (mi && mr?.length) {
    out.push({
      id: 'mishna', title: 'משנה יומית', icon: 'text-box-outline', label: clean(mi.render('he')),
      ranges: [{ k: `Mishnah ${mr[0].k}`, b: mr[0].v, e: mr[mr.length - 1].v }], url: mi.url?.(),
    });
  }
  const daf = lookup('dafyomi', hd);
  if (daf) out.push({ id: 'daf', title: 'דף יומי', icon: 'book-multiple', label: clean(daf.render('he')), url: daf.url?.() });
  const rb = lookup('rambam1', hd);
  if (rb) out.push({ id: 'rambam', title: 'רמב״ם יומי', icon: 'feather', label: clean(rb.render('he')), url: rb.url?.() });
  return out;
}
