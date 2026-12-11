// How the town's people look in the story pictures (drawn with the character art).

import type { Look } from '../../shared/protocol';
import { VENDORS } from './vendors';

export type Person = 'fah' | 'daeng' | 'pim' | 'boon' | 'yai' | 'grandma' | 'som' | 'mon' | 'jaeng' | 'pong' | 'jit' | 'chai' | 'mo' | 'taew' | 'barry' | 'kru' | 'lek' | 'jum' | 'mak' | 'phlu' | 'tani' | 'percy' | 'khiao';

export const LOOKS: Partial<Record<Person, Look>> = {
  fah: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 },
  daeng: VENDORS.daeng.look,
  pim: VENDORS.pim.look,
  boon: VENDORS.boon.look,
  yai: VENDORS.yai.look,
  grandma: { skin: 4, hair: 2, hairColor: 7, outfit: 5, style: 2, extra: 'apron', brows: 1 },
  som: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'farmer' },
  mon: { skin: 2, hair: 2, hairColor: 0, outfit: 2, extra: 'farmer', hat: 4 },
  jaeng: VENDORS.jaeng.look,
  pong: { skin: 2, hair: 0, hairColor: 0, outfit: 2, hat: 1 },
  jit: { skin: 1, hair: 2, hairColor: 1, outfit: 0, extra: 'apron', acc: 2 },
  chai: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'apron' },
  mo: { skin: 5, hair: 3, hairColor: 3, outfit: 6, hat: 1 },
  taew: { skin: 0, hair: 2, hairColor: 7, outfit: 3, style: 2, acc: 1 },
  barry: { skin: 5, hair: 1, hairColor: 4, outfit: 2, style: 0 },
  kru: { skin: 3, hair: 0, hairColor: 0, outfit: 7, style: 0, brows: 2, beard: 1 },
  lek: VENDORS.lek.look,
  jum: { skin: 0, hair: 2, hairColor: 0, outfit: 5, extra: 'apron', style: 2 },
  khiao: { skin: 3, hair: 0, hairColor: 7, outfit: 1, style: 0, brows: 1 },
  mak: { skin: 2, hair: 0, hairColor: 7, outfit: 6, style: 2, brows: 1, beard: 1 },
  phlu: { skin: 1, hair: 2, hairColor: 7, outfit: 8, style: 2, brows: 1 },
  tani: { skin: 1, hair: 2, hairColor: 0, outfit: 2, style: 1 },
  percy: { skin: 0, hair: 1, hairColor: 7, outfit: 7, style: 0, brows: 1 },
};
