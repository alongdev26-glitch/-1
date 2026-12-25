import type { GameState } from '../engine/types';
import type { SetInfo } from './groups';

/** The title of a color set, with a pip per property: filled in its owner's color, hollow while it's free. */
export function SetHead({ set, game, note }: { set: SetInfo; game: GameState; note: string }) {
  return (
    <div className={`set-head${set.key === 'yellow' ? ' dark-ink' : ''}`} style={{ ['--set' as string]: set.color }}>
      <b>{set.title}</b>
      <span className="set-pips" aria-hidden="true">
        {set.ids.map((id) => {
          const owner = game.props[id].owner;
          return <i key={id} className={owner === null ? 'free' : ''} style={owner === null ? undefined : { background: game.players[owner].color }} />;
        })}
      </span>
      <span className="set-note">{note}</span>
    </div>
  );
}
