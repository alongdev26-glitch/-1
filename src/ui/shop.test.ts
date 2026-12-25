import { beforeEach, describe, expect, it } from 'vitest';
import { BASE_TOKENS, TOKENS } from '../data/tokens';
import { CHARS, DAILY_GEMS, START_GEMS, award, buy, claimDailyGems, getWallet, rotation, ROTATION_DAYS, winPrize, DAILY_PRIZE_WINS, setSkin, skinOf, equip, SKINS, addBoughtGems, PREMIUM, buyWithGems, tableGems } from './shop';

const DAY = 86_400_000;

// a tiny in-memory localStorage for the wallet
beforeEach(() => {
  const store = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
});

describe('rotating shop', () => {
  const t0 = new Date(2026, 9, 4, 12).getTime();

  it('shows 9 different items: 5 characters, 2 skins, 2 boards', () => {
    for (let d = 0; d < 60; d += ROTATION_DAYS) {
      const { items } = rotation(t0 + d * DAY);
      expect(items).toHaveLength(9);
      expect(new Set(items.map((i) => i.id)).size).toBe(9);
      expect(items.filter((i) => i.kind === 'char')).toHaveLength(5);
      expect(items.filter((i) => i.kind === 'skin')).toHaveLength(2);
      expect(items.filter((i) => i.kind === 'board')).toHaveLength(2);
      expect(items.every((i) => i.price > 0)).toBe(true);
    }
  });

  it('stays the same for 3 days, then changes', () => {
    const r = rotation(t0);
    expect(r.endsAt).toBeGreaterThan(t0);
    expect(r.endsAt - t0).toBeLessThanOrEqual(ROTATION_DAYS * DAY);
    expect(rotation(r.endsAt - 60_000).items).toEqual(r.items);
    const next = rotation(r.endsAt + 60_000);
    expect(next.period).toBe(r.period + 1);
    expect(next.items.map((i) => i.id)).not.toEqual(r.items.map((i) => i.id));
  });

  it('sells all 30 new characters, never the 6 free ones', () => {
    expect(CHARS).toHaveLength(30);
    expect(TOKENS).toHaveLength(41);
    expect(CHARS.some((c) => BASE_TOKENS.some((b) => b.id === c.id))).toBe(false);
  });
});

describe('wallet', () => {
  it('starts with the 6 free characters and 200 coins', () => {
    const w = getWallet();
    expect(w.coins).toBe(200);
    for (const t of BASE_TOKENS) expect(w.owned).toContain(t.id);
  });

  it('buys a character only when there is enough money', () => {
    const lion = CHARS.find((c) => c.id === 'lion')!; // 350
    expect(buy(lion)).toBe(false);
    expect(getWallet().owned).not.toContain('lion');
    award('g1', 200);
    award('g1', 200); // paid once only
    expect(getWallet().coins).toBe(400);
    expect(buy(lion)).toBe(true);
    expect(getWallet().coins).toBe(50);
    expect(getWallet().owned).toContain('lion');
  });
});

describe('diamonds', () => {
  it('a new player starts with 5000', () => {
    expect(getWallet().gems).toBe(START_GEMS);
  });

  it('a table prize comes from the game, once per game', () => {
    expect(winPrize('room1', 1000)).toBe(1000);
    expect(winPrize('room1', 1000)).toBe(0);
    expect(getWallet().gems).toBe(START_GEMS + 1000);
  });

  it('table prizes stop after the daily limit and come back the next day', () => {
    const day = new Date(2026, 9, 25, 12);
    for (let i = 0; i < DAILY_PRIZE_WINS; i++) expect(winPrize(`g${i}`, 250, day)).toBe(250);
    expect(winPrize('extra', 250, day)).toBe(0);
    expect(winPrize('tomorrow', 250, new Date(day.getTime() + 86_400_000))).toBe(250);
    expect(getWallet().gems).toBe(START_GEMS + 250 * (DAILY_PRIZE_WINS + 1));
  });

  it('the daily gift comes once a day', () => {
    const day = new Date(2026, 9, 19, 12);
    expect(claimDailyGems(day)).toBe(DAILY_GEMS);
    expect(claimDailyGems(day)).toBe(0);
    expect(claimDailyGems(new Date(day.getTime() + 86_400_000))).toBe(DAILY_GEMS);
    expect(getWallet().gems).toBe(START_GEMS + 2 * DAILY_GEMS);
  });
});

describe('skins', () => {
  it('a skin belongs to one character only', () => {
    localStorage.setItem('bigdeal-wallet', JSON.stringify({ ...getWallet(), owned: [...getWallet().owned, 'skin-gold'] }));
    setSkin('dog', 'skin-gold');
    expect(skinOf(getWallet(), 'dog')).toBe('skin-gold');
    expect(skinOf(getWallet(), 'cat')).toBe('skin-none');
  });

  it("a skin you don't own can't be put on", () => {
    setSkin('dog', 'skin-galaxy');
    expect(skinOf(getWallet(), 'dog')).toBe('skin-none');
  });

  it('the shop puts a skin on the main character', () => {
    const gold = SKINS.find((x) => x.id === 'skin-gold')!;
    localStorage.setItem('bigdeal-wallet', JSON.stringify({ ...getWallet(), char: 'duck', owned: [...getWallet().owned, 'skin-gold'] }));
    equip(gold);
    expect(skinOf(getWallet(), 'duck')).toBe('skin-gold');
    expect(skinOf(getWallet(), 'cat')).toBe('skin-none');
  });

  it('an old wallet keeps its skin on the main character only', () => {
    const old = { ...getWallet(), char: 'trex', skin: 'skin-fire', owned: [...getWallet().owned, 'skin-fire'] } as Record<string, unknown>;
    delete old.skins;
    localStorage.setItem('bigdeal-wallet', JSON.stringify(old));
    expect(skinOf(getWallet(), 'trex')).toBe('skin-fire');
    expect(skinOf(getWallet(), 'cat')).toBe('skin-none');
  });
});

describe('bought diamonds', () => {
  it('a Google Play purchase is credited once, however many times it is reported', () => {
    expect(addBoughtGems('tok-1', 15000)).toBe(true);
    expect(addBoughtGems('tok-1', 15000)).toBe(false);
    expect(getWallet().gems).toBe(START_GEMS + 15000);
    expect(addBoughtGems('tok-2', 5000)).toBe(true);
    expect(getWallet().gems).toBe(START_GEMS + 20000);
  });
});

describe('diamond specials', () => {
  const neon = PREMIUM.find((i) => i.id === 'board-neon')!; // 15,000

  it('are sold only for diamonds and never appear in the coin shop', () => {
    expect(PREMIUM).toHaveLength(7);
    award('g', 100_000);
    for (const i of PREMIUM) expect(buy(i)).toBe(false);
    for (let d = 0; d < 60; d += ROTATION_DAYS) expect(rotation(Date.now() + d * DAY).items.some((i) => i.gems)).toBe(false);
  });

  it('take the diamonds once, and only when there are enough', () => {
    expect(buyWithGems(neon)).toBe(false);
    addBoughtGems('p1', 15_000); // 20,000 now
    expect(buyWithGems(neon)).toBe(true);
    expect(getWallet().gems).toBe(5000);
    expect(getWallet().owned).toContain('board-neon');
    expect(buyWithGems(neon)).toBe(false);
    expect(getWallet().gems).toBe(5000);
    equip(neon);
    expect(getWallet().board).toBe('board-neon');
  });

  it('never close a table that was open', () => {
    addBoughtGems('p1', 15_000);
    buyWithGems(neon);
    expect(tableGems(getWallet())).toBe(20_000);
    addBoughtGems('p2', 50_000);
    expect(tableGems(getWallet())).toBe(55_000);
  });
});
