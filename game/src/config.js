// Every tuning number and colour for LETTER VOLCANO in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** One run lasts this long unless the lava fills the crater first. */
export const RUN_SECONDS = 75;

/** The rack always holds this many letter tiles. */
export const RACK_SIZE = 8;

/** A launched word needs at least this many letters. */
export const MIN_WORD = 3;

/** A word of at least this many letters is a MEGA ERUPTION. */
export const MEGA_LENGTH = 6;

/** Lava (0..100) rises by this much per second in calm times. */
export const LAVA_RISE_PER_SECOND = 0.85;

/** During a surge the lava rises this many times faster. */
export const SURGE_MULTIPLIER = 2.6;

/** A surge starts every SURGE_EVERY seconds and lasts SURGE_SECONDS. */
export const SURGE_EVERY = 16;
export const SURGE_SECONDS = 5;

/** Each letter of a valid word pushes the lava down by this much. */
export const LAVA_DROP_PER_LETTER = 2.4;

/** A mega eruption also removes this extra lava. */
export const MEGA_LAVA_BONUS = 18;

/** Scrabble-style letter values: common letters are cheap, rare ones pay. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** Extra letters dealt beside an anchor word: friendly, common letters. */
export const EXTRA_LETTERS = 'EAIRSTONLUDEAIRST';

export const PALETTE = {
  skyTop: '#171a26',
  skyBottom: '#2b2033',
  rock: '#3a2e39',
  rockDark: '#241c26',
  lava: '#ff6a00',
  lavaHot: '#ffb03a',
  lavaDeep: '#d63c00',
  crater: '#4a3428',
  tile: '#fdf3d8',
  tileEdge: '#d9b96a',
  tileText: '#2a1c10',
  tileUsed: '#8a7a5c',
  panel: '#fff7e6',
  panelText: '#33241a',
  ink: '#fff7e6',
  muted: '#cdbfa8',
  good: '#7be382',
  bad: '#ff5a4e',
  gold: '#ffd23e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letter-volcano.best';
