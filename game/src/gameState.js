// The rules of LETTER VOLCANO, with no drawing and no browser in it:
// the rack, the word being built, score, combo, lava, melting tiles, the
// surge clock and the run timer. step() advances the world; launchWord()
// judges the built word and returns an event the caller can show and sound.

import {
  LAVA_DROP_PER_LETTER, LAVA_RISE_PER_SECOND, LETTER_VALUES, MEGA_LAVA_BONUS,
  MEGA_LENGTH, MIN_WORD, RUN_SECONDS, SURGE_EVERY, SURGE_MULTIPLIER, SURGE_SECONDS,
} from './config.js';
import { isWord } from './dictionary.js';
import { dealRack, makeTile, randomExtraLetter } from './rack.js';

/** Seconds before an extra tile starts to crack, and before it melts. */
export const TILE_HEAT_AGE = 14;
export const TILE_MELT_AGE = 26;

export const EVENT_NONE = 0;
export const EVENT_WORD = 1;
export const EVENT_MEGA = 2;
export const EVENT_BAD = 4;
export const EVENT_MELT = 8;
export const EVENT_SURGE = 16;
export const EVENT_OVER = 32;

export function letterScore(word) {
  let total = 0;
  for (const letter of word) total += LETTER_VALUES[letter] ?? 1;
  return total;
}

/** Points for a word: letter values, a length bonus, times the combo. */
export function wordScore(word, combo) {
  const lengthBonus = 1 + Math.max(0, word.length - MIN_WORD) * 0.5;
  return Math.round(letterScore(word) * lengthBonus * combo);
}

/** The eruption grade shown on the end screen for a final score. */
export function gradeFor(score) {
  if (score >= 1400) return 'VOLCANO GOD';
  if (score >= 1000) return 'WORD WIZARD';
  if (score >= 700) return 'LAVA LORD';
  if (score >= 450) return 'EMBER ADEPT';
  if (score >= 250) return 'SPARK STARTER';
  return 'ASH APPRENTICE';
}

export function createGame(random) {
  const state = {
    tiles: [],
    anchor: '',
    built: [], // indexes into tiles, in the order the player picked them
    score: 0,
    combo: 1,
    bestCombo: 1,
    lava: 22, // 0..100; the run ends when it reaches 100
    timeLeft: RUN_SECONDS,
    elapsed: 0,
    surgeLeft: 0,
    nextSurgeAt: SURGE_EVERY,
    foundWords: [], // { word, points, mega }
    lastEvent: '',
    lastPoints: 0,
    over: false,
    overReason: '',
    shake: 0,
    flash: 0, // seconds of red/green flash left on the built word
    flashGood: false,
    burst: 0, // seconds of eruption burst left (mega or anchor word)
    message: 'Build a word from the tiles!',
    messageTime: 0,
  };

  function dealFreshRack() {
    const dealt = dealRack(random, state.anchor);
    state.tiles = dealt.tiles;
    state.anchor = dealt.anchor;
    state.built = [];
  }

  function reset() {
    state.score = 0;
    state.combo = 1;
    state.bestCombo = 1;
    state.lava = 22;
    state.timeLeft = RUN_SECONDS;
    state.elapsed = 0;
    state.surgeLeft = 0;
    state.nextSurgeAt = SURGE_EVERY;
    state.foundWords = [];
    state.lastEvent = '';
    state.lastPoints = 0;
    state.over = false;
    state.overReason = '';
    state.shake = 0;
    state.flash = 0;
    state.burst = 0;
    state.message = 'Build a word from the tiles!';
    state.messageTime = 0;
    state.anchor = '';
    dealFreshRack();
  }

  /** The word the player has built so far, as a string. */
  function builtWord() {
    return state.built.map((index) => state.tiles[index].letter).join('');
  }

  /** Pick (or unpick) a tile for the word being built. */
  function toggleTile(index) {
    const at = state.built.indexOf(index);
    if (at >= 0) state.built.splice(at, 1);
    else if (index >= 0 && index < state.tiles.length) state.built.push(index);
  }

  /** Remove the last picked tile, if any. */
  function undoLetter() {
    state.built.pop();
  }

  /** Put every picked tile back. */
  function clearBuilt() {
    state.built = [];
  }

  function setMessage(text) {
    state.message = text;
    state.messageTime = 4;
  }

  /**
   * Judge the built word. On a valid word: score it, push the lava down,
   * replace the used tiles, and deal a brand-new rack when the anchor word
   * itself was found. On an invalid word: lose the combo and say why.
   */
  function launchWord() {
    const word = builtWord();
    if (word.length < MIN_WORD) {
      setMessage(`Too short — a word needs ${MIN_WORD}+ letters!`);
      return EVENT_NONE;
    }
    if (!isWord(word)) {
      state.combo = 1;
      state.shake = 0.45;
      state.flash = 0.7;
      state.flashGood = false;
      setMessage(`"${word}" is not in the dictionary — combo lost!`);
      return EVENT_BAD;
    }
    const wasAnchor = word === state.anchor;
    const mega = word.length >= MEGA_LENGTH || wasAnchor;
    const points = wordScore(word, state.combo) * (wasAnchor ? 2 : 1);
    state.score += points;
    state.lastPoints = points;
    state.foundWords.push({ word, points, mega });
    state.lava = Math.max(0, state.lava - word.length * LAVA_DROP_PER_LETTER - (mega ? MEGA_LAVA_BONUS : 0));
    state.flash = 0.7;
    state.flashGood = true;
    if (mega) state.burst = 1.4;
    setMessage(
      wasAnchor
        ? `VOLCANO WORD FOUND! "${word}" ×2 — +${points} points!`
        : mega
          ? `MEGA ERUPTION! "${word}" — +${points} points, lava halved back!`
          : `"${word}" erupts! +${points} points — lava pushed down!`,
    );
    state.combo = Math.min(6, state.combo + 1);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const usedIndexes = state.built.slice();
    state.built = [];
    if (wasAnchor) {
      dealFreshRack();
    } else {
      for (const index of usedIndexes) {
        const old = state.tiles[index];
        state.tiles[index] = makeTile(randomExtraLetter(random), false);
        // A used anchor tile is replaced by a plain tile; if that breaks
        // the anchor, the hint simply stops promising it (see hintText).
        void old;
      }
    }
    return mega ? EVENT_MEGA : EVENT_WORD;
  }

  /** Is the anchor word still buildable from the tiles on the rack? */
  function anchorAlive() {
    const pool = state.tiles.map((t) => t.letter);
    for (const letter of state.anchor) {
      const at = pool.indexOf(letter);
      if (at === -1) return false;
      pool.splice(at, 1);
    }
    return state.anchor.length > 0;
  }

  /** One fixed step of the run: timer, lava, surges and melting tiles. */
  function step(dt) {
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, RUN_SECONDS - state.elapsed);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.burst > 0) state.burst = Math.max(0, state.burst - dt);
    if (state.messageTime > 0) state.messageTime = Math.max(0, state.messageTime - dt);

    if (state.surgeLeft > 0) state.surgeLeft = Math.max(0, state.surgeLeft - dt);
    else if (state.elapsed >= state.nextSurgeAt) {
      state.surgeLeft = SURGE_SECONDS;
      state.nextSurgeAt += SURGE_EVERY;
      setMessage('MAGMA SURGE! The lava is rising fast — launch a word!');
      events |= EVENT_SURGE;
    }
    const rise = LAVA_RISE_PER_SECOND * (state.surgeLeft > 0 ? SURGE_MULTIPLIER : 1);
    state.lava = Math.min(100, state.lava + rise * dt);

    // Extra tiles age, crack, and melt back into the lava as new letters.
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = state.tiles[index];
      if (tile.anchor || state.built.includes(index)) continue;
      tile.age += dt;
      if (tile.age >= TILE_MELT_AGE) {
        state.tiles[index] = makeTile(randomExtraLetter(random), false);
        setMessage('A tile melted into the lava — a new letter bubbled up!');
        events |= EVENT_MELT;
      }
    }

    if (state.lava >= 100) {
      state.over = true;
      state.overReason = 'The lava filled the crater!';
      events |= EVENT_OVER;
    } else if (state.timeLeft <= 0) {
      state.over = true;
      state.overReason = 'Time up — the volcano rests.';
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, builtWord, toggleTile, undoLetter, clearBuilt, launchWord, anchorAlive, step };
}
