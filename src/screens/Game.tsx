import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { BOARD, GO_TO_JAIL } from '../data/board';
import { DECKS } from '../data/cards';
import { tokenColor } from '../data/tokens';
import { botAction } from '../engine/bot';
import { actor, reduce } from '../engine/reducer';
import { canResign, hasAuction } from '../engine/rules';
import type { Action, Announcement, GameState, Payment } from '../engine/types';
import { MoneyFlash } from '../ui/MoneyFlash';
import { BuyFlash } from '../ui/BuyFlash';
import { BoardTab } from '../tabs/BoardTab';
import { MarketTab } from '../tabs/MarketTab';
import { MyPropsTab } from '../tabs/MyPropsTab';
import { ProfileTab } from '../tabs/ProfileTab';
import { TradeTab, type TradeDraft } from '../tabs/TradeTab';
import { Modal } from '../ui/Modal';
import { CosmeticsProvider, useWallet } from '../ui/Cosmetics';
import { award, GAME_REWARD, skinOf } from '../ui/shop';
import { sfx } from '../ui/sound';
import { CardReveal } from '../ui/CardReveal';
import { buzz } from '../ui/haptic';
import { PropertyCard } from '../ui/PropertyCard';
import { Token } from '../ui/Token';
import { Winner } from './Winner';
import { Icon, type IconName } from '../ui/TabIcons';
import './Game.css';
import { dir, t, type Key } from '../i18n';
import { applyEdition, money } from '../data/editions';

/** Time per board space while a token walks: slow enough to follow on a phone. */
const STEP_MS = 340;
const SAVE_KEY = 'tycoon-save';

export function saveGame(g: GameState | null) {
  try {
    if (g && g.phase.t !== 'gameover') localStorage.setItem(SAVE_KEY, JSON.stringify(g));
    else localStorage.removeItem(SAVE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as GameState;
    g.pot ??= 0;
    for (const p of g.players) p.color = tokenColor(p.token);
    g.rules ??= { mortgage: true };
    g.round ??= 1;
    g.feeStart ??= null;
    g.rollSeq ??= 0;
    g.payEvents ??= [];
    g.paySeq ??= 0;
    g.announce ??= null;
    g.announceSeq ??= 0;
    g.blocks ??= [];
    for (const p of g.players) p.owes ??= [];
    for (const p of g.players) p.lapped ??= g.round > 1;
    return g;
  } catch {
    return null;
  }
}

type Tab = 'board' | 'mine' | 'market' | 'trade' | 'profile';

const TABS: { id: Tab; icon: IconName; label: Key }[] = [
  { id: 'board', icon: 'board', label: 'tabBoard' },
  { id: 'mine', icon: 'mine', label: 'tabMine' },
  { id: 'market', icon: 'market', label: 'tabMarket' },
  { id: 'trade', icon: 'trade', label: 'tabTrade' },
  { id: 'profile', icon: 'profile', label: 'tabProfile' },
];

/** An online game: the shared state comes from the room, and moves are sent back to it. */
export interface OnlineLink {
  myUid: string;
  isHost: boolean;
  state: GameState;
  send: (next: GameState) => void;
}

interface Props {
  initial: GameState;
  online?: OnlineLink;
  onExit: () => void;
  onNewGame: () => void;
}

export function Game({ initial, online, onExit, onNewGame }: Props) {
  const [localGame, dispatch] = useReducer(reduce, initial);
  const game = online ? online.state : localGame;
  // the board's streets, cards and money follow this game's edition
  applyEdition(game.lang ?? 'he');
  const gameRef = useRef(game);
  gameRef.current = game;
  const onlineRef = useRef(online);
  onlineRef.current = online;
  const [shown, setShown] = useState(() => initial.players.map((p) => p.pos));
  const [rolling, setRolling] = useState(false);
  const [info, setInfo] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>('board');

  // The "viewer" is the real player the screens belong to: fixed online, handed around on one phone.
  const humans = game.players.filter((p) => !p.isBot);
  const mySeat = online ? game.players.findIndex((p) => p.uid === online.myUid) : -1;
  const firstViewer = initial.players[initial.current].isBot ? humans[0].id : initial.current;
  const [localViewer, setViewer] = useState(firstViewer);
  const viewer = online ? Math.max(0, mySeat) : localViewer;
  /** May this screen make the move for player `pid`? */
  const controls = (pid: number) =>
    online ? game.players[pid].uid === online.myUid && !game.players[pid].isBot : !game.players[pid].isBot;
  /** Online host only: a remote player's seat can be handed to the computer (and back). */
  const canTakeOver = (pid: number) => {
    const p = game.players[pid];
    return !!online?.isHost && !!p.uid && p.uid !== online.myUid && !p.bankrupt && game.phase.t !== 'gameover';
  };
  const setBot = (pid: number, isBot: boolean) => act({ type: 'SET_BOT', player: pid, isBot });

  // offer the takeover only after a remote player has been silent for a while
  const [stalled, setStalled] = useState(false);
  useEffect(() => {
    setStalled(false);
    if (!online?.isHost) return;
    const t = window.setTimeout(() => setStalled(true), 15000);
    return () => window.clearTimeout(t);
  }, [game, online?.isHost]);

  const moving = shown.some((pos, i) => pos !== game.players[i].pos);
  const busy = rolling || moving;
  const me = game.players[viewer];
  const acting = actor(game);
  const actingPlayer = game.players[acting];
  const cur = game.players[game.current];
  const handoff =
    !online && !busy && !actingPlayer.isBot && acting !== viewer && game.phase.t !== 'gameover';
  const [tradeDraft, setTradeDraft] = useState<TradeDraft | null>(null);
  const myTurn = game.current === viewer && controls(viewer) && game.phase.t !== 'gameover';
  const needsBoard = myTurn && !busy && (game.phase.t === 'roll' || game.phase.t === 'end');

  const act = useCallback((a: Action) => {
    const link = onlineRef.current;
    if (!link) return dispatch(a);
    const now = gameRef.current;
    const next = reduce(now, a);
    if (next !== now) link.send(next);
  }, []);

  // animate the dice on every roll, whoever rolled (rollSeq travels with the shared state)
  const lastRoll = useRef(game.rollSeq);
  const rollTimer = useRef<number | undefined>(undefined);
  // the token walks exactly what the dice show; a jump (to jail) only comes after it lands
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const diceWalk = useRef<{ player: number; left: number } | null>(null);
  useEffect(() => {
    if (game.rollSeq === lastRoll.current) return;
    lastRoll.current = game.rollSeq;
    const pid = game.current;
    const p = game.players[pid];
    const from = shownRef.current[pid];
    const steps = game.dice[0] + game.dice[1];
    // a roll that moved the token, or one that landed on "מעצר" (walk there, then jail)
    const moved = !p.inJail && p.pos !== from;
    const toGoToJail = p.inJail && (from + steps) % 40 === GO_TO_JAIL;
    diceWalk.current = moved || toGoToJail ? { player: pid, left: steps } : null;
    setRolling(true);
    sfx.dice();
    window.clearTimeout(rollTimer.current);
    rollTimer.current = window.setTimeout(() => setRolling(false), 900);
  }, [game.rollSeq]);

  // show each payment between players once the token has landed
  const lastPay = useRef(game.paySeq);
  const [payQueue, setPayQueue] = useState<{ payment: Payment; key: string }[]>([]);
  useEffect(() => {
    if (busy || game.paySeq === lastPay.current) return;
    lastPay.current = game.paySeq;
    const fresh = game.payEvents.map((payment, i) => ({ payment, key: `${game.paySeq}-${i}` }));
    if (fresh.length) setPayQueue((q) => [...q, ...fresh].slice(-6));
  }, [game.paySeq, game.payEvents, busy]);
  const flash = payQueue[0] ?? null;
  // big banner for purchases, auction wins and new buildings
  const lastAnnounce = useRef(game.announceSeq);
  const [banner, setBanner] = useState<{ a: Announcement; key: number } | null>(null);
  useEffect(() => {
    if (busy || game.announceSeq === lastAnnounce.current) return;
    lastAnnounce.current = game.announceSeq;
    if (game.announce) setBanner({ a: game.announce, key: game.announceSeq });
  }, [game.announceSeq, game.announce, busy]);
  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 2400);
    return () => window.clearTimeout(t);
  }, [banner]);

  // sounds for each money animation and big banner, from the viewer's side of the table
  useEffect(() => {
    if (!flash) return;
    const p = flash.payment;
    if (p.to === viewer) sfx.gain();
    else if (p.from === viewer) {
      sfx.loss();
      if (p.kind === 'rent') buzz(40);
    }
    else sfx.coin();
  }, [flash?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!banner) return;
    const k = banner.a.kind;
    const mine = banner.a.player === viewer;
    if ((k === 'buy' || k === 'auction') && mine) buzz(30);
    else if (k === 'jail' && mine) buzz([60, 40, 60]);
    if (k === 'buy' || k === 'auction') sfx.buy();
    else if (k === 'house' || k === 'hotel') sfx.build(k === 'hotel');
    else if (k === 'trade') sfx.trade();
    else if (k === 'jail') sfx.jail();
  }, [banner?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const cardKey = game.phase.t === 'card' && !busy ? `${game.turn}-${game.phase.deck}-${game.phase.card}` : null;
  useEffect(() => {
    if (!cardKey) return;
    if (cardKey.includes('-chest-')) sfx.chest();
    else sfx.chance();
  }, [cardKey]);
  const over = game.phase.t === 'gameover' && !busy;
  useEffect(() => {
    if (over) sfx.win();
  }, [over]);

  // the shop: this device's skin on the players it controls, and its board design
  const wallet = useWallet();
  const cosmetics = {
    skinFor: (pid: number) => (controls(pid) ? skinOf(wallet, game.players[pid].token) : 'skin-none'),
    board: wallet.board,
  };
  // coins for finishing a game, once: more for winning
  const gameKey = useRef(`g${Date.now()}`);
  const [earned, setEarned] = useState(0);
  useEffect(() => {
    if (!over || game.phase.t !== 'gameover') return;
    const won = controls(game.phase.winner);
    // giving up early is not a way to farm coins
    const mine = game.players.filter((p) => controls(p.id));
    const gaveUp = mine.length > 0 && mine.every((p) => p.resigned);
    if (!won && gaveUp) return;
    const coins = won ? GAME_REWARD.won : GAME_REWARD.played;
    if (award(gameKey.current, coins)) setEarned(coins);
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setPayQueue((q) => q.slice(1)), 1850);
    return () => window.clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    if (!online) saveGame(game);
  }, [game, online]);

  // walk tokens one space at a time
  useEffect(() => {
    if (rolling || !moving) return;
    const walk = diceWalk.current;
    // after the dice walk ends off target (landed on "מעצר"), pause on that square before the jump
    const pause = !!walk && walk.left === 0;
    const t = setTimeout(
      () => {
        if (walk && walk.left === 0) diceWalk.current = null;
        else if (walk) walk.left--;
        const next = shown.map((pos, i) => {
          const target = game.players[i].pos;
          if (walk && i === walk.player && !pause) return (pos + 1) % 40;
          if (pos === target) return pos;
          if (walk && i === walk.player) return pos;
          return (target - pos + 40) % 40 <= 12 ? (pos + 1) % 40 : target;
        });
        // the walk ended right on the real square: nothing left to show
        if (walk && walk.left === 0 && next[walk.player] === game.players[walk.player].pos) diceWalk.current = null;
        sfx.step();
        setShown(next);
      },
      pause ? 450 : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [shown, game, rolling, moving]);

  // computer players
  useEffect(() => {
    if (busy || (online && !online.isHost)) return;
    const a = botAction(game);
    if (!a) return;
    // a drawn card stays up long enough for its opening animation and text to be read
    const delay = game.phase.t === 'card' ? 3000 : game.phase.t === 'auction' ? 500 : 1000;
    const t = setTimeout(() => act(a), delay);
    return () => clearTimeout(t);
  }, [game, busy, act, online]);

  const ph = game.phase;

  const auctionModal = () => {
    if (ph.t !== 'auction') return null;
    const bidder = ph.bidder !== null ? game.players[ph.bidder] : null;
    const step = (n: number) => ph.bid + n;
    const humanBids = controls(acting) && !busy;
    return (
      <Modal title={t('auctionTitle', { space: BOARD[ph.space].name })}>
        <div className="auction">
          <PropertyCard id={ph.space} />
          <div className="auction-side">
            <div className="auction-bid">
              <small>{t('currentBid')}</small>
              <b>{money(ph.bid)}</b>
              <span>{bidder ? bidder.name : t('noBids')}</span>
            </div>
            <div className="auction-list">
              {game.players
                .filter((p) => !p.bankrupt && p.id !== game.current)
                .map((p) => (
                  <span key={p.id} className={ph.active.includes(p.id) ? '' : 'passed'} style={{ borderColor: p.color }}>
                    {p.name}
                  </span>
                ))}
            </div>
            <div className="auction-seller">{t('auctionSeller', { name: cur.name })}</div>
            {humanBids ? (
              <div className="auction-btns">
                <div className="auction-turn">{t('auctionTurn', { name: actingPlayer.name })}</div>
                {[5, 10, 25, 50, 100, 150, 200].map((n) => (
                  <button
                    key={n}
                    className="btn btn-red btn-sm"
                    disabled={step(n) > actingPlayer.money}
                    onClick={() => act({ type: 'BID', amount: step(n) })}
                  >
                    +{n}
                  </button>
                ))}
                <button className="btn btn-black btn-sm" onClick={() => act({ type: 'PASS' })}>
                  {t('pass')}
                </button>
              </div>
            ) : (
              <div className="waiting">
                {t(actingPlayer.isBot ? 'thinking' : 'deciding', { name: actingPlayer.name })}
                {stalled && canTakeOver(acting) && !actingPlayer.isBot && (
                  <button className="btn btn-black btn-sm takeover" onClick={() => setBot(acting, true)}>
                    {t('toBot')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>
    );
  };

  const phaseModal = () => {
    if (busy) return null;
    if (handoff) {
      return (
        <Modal title={t('passPhone')}>
          <div className="handoff">
            <Token token={actingPlayer.token} color={actingPlayer.color} size="56px" />
            <b>{ph.t === 'trade' ? t('tradeOfferFor', { name: actingPlayer.name }) : t('turnOf', { name: actingPlayer.name })}</b>
            <button className="btn btn-red" onClick={() => setViewer(acting)}>
              {t('itsMe', { name: actingPlayer.name })}
            </button>
          </div>
        </Modal>
      );
    }
    if (ph.t === 'buy' && myTurn && tab !== 'mine') {
      const price = BOARD[ph.space].price!;
      return (
        <Modal title={t('freeProperty')}>
          <PropertyCard id={ph.space} />
          <div className="modal-actions">
            <button className="btn btn-red" disabled={me.money < price} onClick={() => act({ type: 'BUY' })}>
              {t('buyFor', { price: money(price) })}
            </button>
            <button className="btn btn-black" onClick={() => act({ type: 'DECLINE' })}>
              {hasAuction(game) ? t('toAuction') : t('noThanks')}
            </button>
          </div>
          {me.money < price && (
            <>
              <div className="modal-note">
                {t('noMoneyBuy', { auction: hasAuction(game) ? 1 : 0 })}
              </div>
              <button className="btn btn-white" onClick={() => setTab('mine')}>
                {t('toMyProps')}
              </button>
            </>
          )}
        </Modal>
      );
    }
    if (ph.t === 'auction') return auctionModal();
    if (ph.t === 'trade') {
      const o = ph.offer;
      const from = game.players[o.from];
      const list = (side: typeof o.give) => {
        const parts = side.props.map((id) => BOARD[id].name);
        if (side.money > 0) parts.push(money(side.money));
        if (side.jailCards > 0) parts.push(t('jailCardsN', { n: side.jailCards }));
        return parts.length ? parts : [t('nothing')];
      };
      if (!controls(ph.awaiting)) {
        return (
          <div className="trade-wait" role="status">
            <Token token={actingPlayer.token} color={actingPlayer.color} size="20px" />
            {t('thinksOffer', { name: actingPlayer.name })}
          </div>
        );
      }
      if (tab === 'trade' && tradeDraft?.counter) return null;
      return (
        <Modal title={t(o.round > 1 ? 'counterFrom' : 'offerFrom', { name: from.name })}>
          <div className="trade-offer">
            <div className="to-col gain">
              <b>{t('youGet')}</b>
              {list(o.give).map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div className="to-col loss">
              <b>{t('youGive')}</b>
              {list(o.get).map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-red" onClick={() => act({ type: 'ACCEPT_TRADE' })}>
              {t('accept')}
            </button>
            <button className="btn btn-black" onClick={() => act({ type: 'REJECT_TRADE' })}>
              {t('refuse')}
            </button>
            <button className="btn btn-black" onClick={() => act({ type: 'BLOCK_TRADE' })}>
              {t('refuseBlock')}
            </button>
            {o.round < 3 && (
              <button
                className="btn btn-white"
                onClick={() => {
                  setTradeDraft({ to: o.from, give: o.get, get: o.give, counter: true });
                  setTab('trade');
                }}
              >
                {t('counterOffer')}
              </button>
            )}
          </div>
          <div className="modal-note">{t('blockNote', { name: from.name })}</div>
        </Modal>
      );
    }
    if (ph.t === 'card') {
      const card = DECKS[ph.deck][ph.card];
      return (
        <Modal tone="blue">
          <div className="card-pop">
            <CardReveal key={cardKey ?? ''} deck={ph.deck} who={cur.name} text={card.text} />
            {myTurn && (
              <button className="btn btn-red" onClick={() => act({ type: 'ACK_CARD' })}>
                {t('ok')}
              </button>
            )}
          </div>
        </Modal>
      );
    }
    if (ph.t === 'debt' && myTurn && tab !== 'mine' && tab !== 'trade') {
      const total = ph.owed.reduce((a, o) => a + o.amount, 0);
      return (
        <Modal title={t('debtTitle')}>
          <div className="debt">
            {ph.resume === 'roll' && <p>{t('debtOld')}</p>}
            <p>
              {t('debtYouOwe', { total: money(total), money: money(me.money) })}
            </p>
            <p>{t('debtHelp')}</p>
            <div className="modal-actions">
              <button className="btn btn-red" disabled={me.money < total} onClick={() => act({ type: 'PAY_DEBT' })}>
                {t('pay')}
              </button>
              <button className="btn btn-gold" onClick={() => setTab('trade')}>
                {t('sellToPlayer')}
              </button>
              <button className="btn btn-white" onClick={() => setTab('mine')}>
                {t('toMyProps')}
              </button>
              <button className="btn btn-black" onClick={() => act({ type: 'BANKRUPT' })}>
                {t('bankrupt')}
              </button>
            </div>
          </div>
        </Modal>
      );
    }
    return null;
  };

  return (
    <CosmeticsProvider value={cosmetics}>
    <div className="game" dir={dir()}>
      <nav className="tabbar" aria-label={t('gameTabs')}>
        {TABS.map((tb) => (
          <button
            key={tb.id}
            className={`tab${tab === tb.id ? ' on' : ''}${tb.id === 'board' && needsBoard && tab !== 'board' ? ' ping' : ''}`}
            onClick={() => setTab(tb.id)}
            aria-current={tab === tb.id ? 'page' : undefined}
          >
            <span className="tab-icon">
              <Icon name={tb.icon} />
            </span>
            <span className="tab-label">{t(tb.label)}</span>
            {tb.id === 'mine' && <span className="tab-sub">{money(me.money)}</span>}
            {tb.id === 'market' && game.pot > 0 && <span className="tab-sub gold">{t('potShort', { n: game.pot })}</span>}
          </button>
        ))}
      </nav>

      <main className="tab-page">
          <div className="turn-pill" style={{ borderColor: cur.color }} title={t('turnOf', { name: cur.name })}>
            <Token token={cur.token} color={cur.color} size="18px" />
            <span>{cur.id === me.id ? (humans.length > 1 ? t('yourTurnName', { name: me.name }) : t('yourTurn')) : cur.name}</span>
          </div>
        {tab === 'board' && (
          <BoardTab game={game} shown={shown} rolling={rolling} busy={busy} myTurn={myTurn}
            act={act}
            onSpace={setInfo}
            onBuild={() => setTab('mine')}
            flash={flash?.payment ?? null}
            onTakeover={stalled && canTakeOver(game.current) && !cur.isBot ? () => setBot(game.current, true) : undefined}
          />
        )}
        {tab === 'mine' && <MyPropsTab
            game={game}
            me={me.id}
            myTurn={myTurn && !busy}
            act={act}
            onSpace={setInfo}
            onTrade={() => setTab('trade')}
            onBackToBuy={ph.t === 'buy' && myTurn ? () => setTab('board') : undefined}
          />}
        {tab === 'market' && <MarketTab game={game} onSpace={setInfo} />}
        {tab === 'trade' && (
          <TradeTab
            game={game}
            me={me.id}
            canPropose={myTurn && !busy && (ph.t === 'roll' || ph.t === 'end' || ph.t === 'debt')}
            act={act}
            draft={tradeDraft?.counter && ph.t === 'trade' && controls(ph.awaiting) ? tradeDraft : null}
            onSent={() => {
              setTradeDraft(null);
              setTab('board');
            }}
          />
        )}
        {tab === 'profile' && (
          <ProfileTab
            game={game}
            me={me.id}
            onExit={onExit}
            onNewGame={onNewGame}
            canTakeOver={canTakeOver}
            onSetBot={setBot}
            onResign={() => act({ type: 'RESIGN', player: me.id })}
            canResign={canResign(game, me.id)}
          />
        )}
        <div className="toast" key={game.log.length + game.log[0]}>
          {game.log[0]}
        </div>
      </main>

      {banner ? (
        <BuyFlash key={`b${banner.key}`} game={game} a={banner.a} />
      ) : (
        flash && <MoneyFlash key={flash.key} game={game} payment={flash.payment} />
      )}
      {phaseModal()}
      {info !== null && (
        <Modal onClose={() => setInfo(null)}>
          <PropertyCard
            id={info}
            ownerName={game.props[info].owner !== null ? game.players[game.props[info].owner!].name : undefined}
          />
        </Modal>
      )}
      {ph.t === 'gameover' && !busy && <Winner game={game} onNewGame={onNewGame} onMenu={onExit} earned={earned} />}
    </div>
    </CosmeticsProvider>
  );
}
