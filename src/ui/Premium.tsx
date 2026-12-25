import { useState } from 'react';
import type { TokenId } from '../engine/types';
import { TOKENS } from '../data/tokens';
import { t, type Key } from '../i18n';
import { useWallet } from './Cosmetics';
import { Modal } from './Modal';
import { PREMIUM, buyWithGems, equip, itemName, type ShopItem } from './shop';
import { sfx } from './sound';
import './Premium.css';

const TINT: Record<string, string> = { 'board-neon': '#ff4fd8', 'board-diamond': '#5ab8e6' };
const tokenOf = (id: string) => TOKENS.find((k) => k.id === (id as TokenId));
const tintOf = (i: ShopItem) => TINT[i.id] ?? tokenOf(i.id)!.color;

const STRIPS = ['brown', 'lightblue', 'pink', 'orange', 'red', 'yellow', 'green', 'darkblue'];
/** A little board seen from above. */
function MiniBoard({ id }: { id: string }) {
  return (
    <span className={`mini-board board ${id}`} dir="ltr">
      {[0, 1, 2, 3].map((side) => (
        <span key={side} className={`mb-side mb-${side}`}>
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} style={{ ['--s' as string]: `var(--g-${STRIPS[side * 2 + (i > 2 ? 1 : 0)]})` }} />
          ))}
        </span>
      ))}
      <span className="board-center" />
    </span>
  );
}

function Art({ item }: { item: ShopItem }) {
  if (item.kind === 'board') return <MiniBoard id={item.id} />;
  return (
    <span className="pm-token" style={{ ['--tint' as string]: tintOf(item) }}>
      <img src={tokenOf(item.id)!.pic} alt="" draggable={false} />
    </span>
  );
}

/** The special characters and boards, bought with diamonds. */
export function PremiumShop({ onPacks }: { onPacks: () => void }) {
  const wallet = useWallet();
  const [open, setOpen] = useState<(typeof PREMIUM)[number] | null>(null);
  const mine = !!open && wallet.owned.includes(open.id);
  const lack = open ? open.gems - wallet.gems : 0;
  return (
    <section className="pm">
      <div className="pm-head">
        <h3>{t('gemShop')}</h3>
        <span className="pm-bal">💎 {wallet.gems.toLocaleString()}</span>
      </div>
      <div className="pm-grid">
        {PREMIUM.map((i, n) => {
          const owned = wallet.owned.includes(i.id);
          return (
            <button
              key={i.id}
              className={`pm-item${n > 2 ? ' pm-wide' : ''}`}
              style={{ ['--tint' as string]: tintOf(i) }}
              onClick={() => setOpen(i)}
            >
              <Art item={i} />
              <b>{itemName(i)}</b>
              <span className={`pm-price${owned ? ' own' : ''}`}>
                {owned ? t(wallet.board === i.id ? 'inUse' : 'yours') : `💎 ${i.gems.toLocaleString()}`}
              </span>
            </button>
          );
        })}
      </div>
      {open && (
        <Modal onClose={() => setOpen(null)}>
          <div className="pm-buy">
            <Art item={open} />
            <b>{itemName(open)}</b>
            <span>{t(`desc.${open.id}` as Key)}</span>
            {mine ? (
              open.kind === 'char' ? (
                <span className="pm-got">{t('charReady')}</span>
              ) : wallet.board === open.id ? (
                <span className="pm-got">{t('boardOn')}</span>
              ) : (
                <button
                  className="btn btn-red"
                  onClick={() => {
                    equip(open);
                    sfx.pop();
                  }}
                >
                  {t('pick')}
                </button>
              )
            ) : lack > 0 ? (
              <>
                <span className="pm-lack">{t('gemsShort', { n: lack.toLocaleString() })}</span>
                <button
                  className="btn btn-gold"
                  onClick={() => {
                    setOpen(null);
                    onPacks();
                  }}
                >
                  {t('toPacks')}
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn btn-red"
                  onClick={() => {
                    if (!buyWithGems(open)) return;
                    equip(open);
                    sfx.buy();
                  }}
                >
                  {t('buyForGems', { n: open.gems.toLocaleString() })}
                </button>
                <small>{t('gemsLeft', { n: (-lack).toLocaleString() })}</small>
              </>
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}
