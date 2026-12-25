import { BOARD } from '../data/board';
import type { GameState } from '../engine/types';
import { OWNABLE_COUNT, SETS } from './groups';
import { SetHead } from './SetHead';
import { CityArt } from '../ui/CityArt';
import { Icon, Lines, plain } from '../ui/TabIcons';
import './tabs.css';
import { t } from '../i18n';
import { money } from '../data/editions';
import { RAIL_RENT } from '../engine/rules';

/** Page 3: everything nobody bought yet, and the lotto pot. */
export function MarketTab({ game, onSpace }: { game: GameState; onSpace: (id: number) => void }) {
  const sets = SETS.map((set) => ({ ...set, free: set.ids.filter((id) => game.props[id].owner === null) })).filter(
    (s) => s.free.length > 0,
  );
  const freeCount = sets.reduce((n, s) => n + s.free.length, 0);

  return (
    <div className="page">
      <div className="page-head">
        <h2 className="page-title">
          <Icon name="market" />
          {t('tabMarket')}
        </h2>
        <div className="stat gold stat-pot">
          <Icon name="pot" />
          <small>{plain(t('potIcon'))}</small>
          <b>{money(game.pot)}</b>
        </div>
        <div className="stat">
          <small>{t('notBoughtYet')}</small>
          <b>
            {freeCount} / {OWNABLE_COUNT}
          </b>
        </div>
      </div>
      <div className="note">{t('potNote', { parking: BOARD[20].name })}</div>

      {sets.length === 0 && <div className="empty">{t('allBought')}</div>}

      {sets.map((set) => (
        <section className="set" key={set.key}>
          <SetHead set={set} game={game} note={t('freeOf', { free: set.free.length, total: set.ids.length })} />
          <div className="deeds">
            {set.free.map((id) => {
              const sp = BOARD[id];
              return (
                <button className="mini-deed" key={id} style={{ ['--set' as string]: set.color }} onClick={() => onSpace(id)}>
                  <CityArt id={id} />
                  <span className="md-body">
                    <b className="md-name">{sp.name}</b>
                    <small className="md-rent">
                      <Lines
                        text={
                          sp.kind === 'property'
                            ? t('rentHotel', { base: money(sp.rent![0]), hotel: money(sp.rent![5]) })
                            : sp.kind === 'railroad'
                              ? t('rentRails', { a: money(RAIL_RENT), b: money(RAIL_RENT * 8) })
                              : t('rentUtil')
                        }
                      />
                    </small>
                  </span>
                  <span className="md-price">{money(sp.price!)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
