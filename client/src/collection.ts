// The phrase collection book. A phrase is collected the first time you get it right
// in flashcard review. Collect every phrase of a place to earn its stamp on the
// world map (and bonus coins).

import { bus } from './app';
import { PHRASES } from './content';
import type { ZoneId } from './map';
import { bonus } from './rewards';

const KEY = 'mp.collection';
export const STAMP_BONUS = 50;

interface State {
  got: string[]; // phrase ids ("zone.index")
  stamps: string[]; // zones completed
}

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && Array.isArray(s.got)) return { got: s.got, stamps: s.stamps ?? [] };
  } catch {
    /* blocked storage */
  }
  return { got: [], stamps: [] };
}
let st = load();
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
}

export const hasPhrase = (id: string) => st.got.includes(id);
export const hasStamp = (zone: string) => st.stamps.includes(zone);
export const stampCount = () => st.stamps.length;

export function zoneProgress(zone: ZoneId) {
  const total = PHRASES[zone]?.length ?? 0;
  const got = st.got.filter((id) => id.startsWith(zone + '.')).length;
  return { got, total, done: total > 0 && got >= total };
}

/** Marks a phrase as collected. Finishing a place gives its stamp. */
export function collect(id: string) {
  if (st.got.includes(id)) return;
  st.got.push(id);
  const zone = id.split('.')[0] as ZoneId;
  const p = zoneProgress(zone);
  let stamp = false;
  if (p.done && !st.stamps.includes(zone)) {
    st.stamps.push(zone);
    stamp = true;
  }
  save();
  bus.emit('collected', { id, zone, ...p });
  if (stamp) {
    bonus(STAMP_BONUS);
    bus.emit('stamp', { zone });
  }
}
