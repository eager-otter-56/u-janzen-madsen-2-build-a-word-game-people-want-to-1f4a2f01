// The letter rack. Every rack is built around a hidden ANCHOR word — the
// "Volcano Word" — whose letters are all dealt into the rack, marked with a
// gold rim, plus two extra friendly letters, then shuffled. That guarantees
// every rack can make at least one long word, so a player is never stuck.
// Anchor tiles never melt; extra tiles heat up, crack and melt back into
// the lava, bubbling up as fresh letters (see gameState's melt step).

import { EXTRA_LETTERS, RACK_SIZE } from './config.js';

/** Anchor words: long, friendly words whose letters seed each rack. */
export const ANCHOR_WORDS = [
  'PLANET', 'GARDEN', 'STREAM', 'ORANGE', 'CASTLE', 'SILVER',
  'BRIDGE', 'MARKET', 'FOREST', 'CAMERA', 'PENCIL', 'ROCKET',
  'WINDOW', 'SUMMER', 'TRAVEL', 'LETTER', 'VOLCANO', 'HARVEST',
  'CRYSTAL', 'LANTERN', 'MEADOW', 'ISLAND',
];

/** One tile: its letter, whether it belongs to the anchor, and its age. */
export function makeTile(letter, anchor) {
  return { letter, anchor: Boolean(anchor), age: 0, used: false };
}

/** Shuffle an array in place with the seeded random source. */
function shuffle(items, random) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

/** A random friendly extra letter. */
export function randomExtraLetter(random) {
  return EXTRA_LETTERS[Math.floor(random() * EXTRA_LETTERS.length)];
}

/**
 * Deal a fresh rack: returns { tiles, anchor } where tiles are tile objects
 * and every letter of the anchor is present on a gold-rimmed tile.
 */
export function dealRack(random, previousAnchor) {
  let anchor = ANCHOR_WORDS[Math.floor(random() * ANCHOR_WORDS.length)];
  if (anchor === previousAnchor && ANCHOR_WORDS.length > 1) {
    anchor = ANCHOR_WORDS[(ANCHOR_WORDS.indexOf(anchor) + 1) % ANCHOR_WORDS.length];
  }
  const tiles = anchor.split('').map((letter) => makeTile(letter, true));
  while (tiles.length < RACK_SIZE) tiles.push(makeTile(randomExtraLetter(random), false));
  shuffle(tiles, random);
  // Never deal the anchor in reading order: that would give the word away.
  if (tiles.map((t) => t.letter).join('') === anchor) shuffle(tiles, random);
  return { tiles, anchor };
}

/** True when `word` can be built from the rack's letters (each used once). */
export function canBuild(word, tiles) {
  const pool = tiles.map((t) => t.letter);
  for (const letter of word) {
    const at = pool.indexOf(letter);
    if (at === -1) return false;
    pool.splice(at, 1);
  }
  return true;
}
