// Plain-Hebrew verse explanations, chapter → verse → text (scripts/build-explain.mjs). One lazy chunk per book.
export type Explanations = string[][];

export const EXPLAIN: Record<string, () => Promise<Explanations>> = {
  Genesis: () => import('./Genesis.json') as unknown as Promise<Explanations>,
  Exodus: () => import('./Exodus.json') as unknown as Promise<Explanations>,
  Leviticus: () => import('./Leviticus.json') as unknown as Promise<Explanations>,
  Numbers: () => import('./Numbers.json') as unknown as Promise<Explanations>,
  Deuteronomy: () => import('./Deuteronomy.json') as unknown as Promise<Explanations>,
};

/** The explanation of one verse, or null when there is none (yet). */
export async function explainVerse(book: string | undefined, chapter: number, verse: number): Promise<string | null> {
  const load = book ? EXPLAIN[book] : undefined;
  if (!load) return null;
  const mod = (await load()) as unknown as Explanations | { default: Explanations };
  const data = Array.isArray(mod) ? mod : mod.default;
  return data[chapter - 1]?.[verse - 1] || null;
}
