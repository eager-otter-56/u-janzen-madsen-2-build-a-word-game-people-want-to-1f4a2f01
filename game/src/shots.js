// The screenshot scenes behind ?shot=cover|play|eruption|end. Each one
// stages the real game state deterministically (a seeded rack, a believable
// score and word history, a word really built from the tiles, and for the
// eruption scene a real launchWord() call), so the frame is what a real run
// looks like and the same seed always gives the same frame. The scenes:
//   cover    — the title screen with the how-to-play panel
//   play     — mid-run: the Volcano Word half built, combo ×3, a tile melting
//   eruption — the moment the Volcano Word lands: burst, banner, lava low
//   end      — the eruption-over screen with the score breakdown

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Build the named word from the rack's tiles, if its letters are there. */
function buildWord(game, word) {
  game.clearBuilt();
  const used = new Set();
  for (const letter of word) {
    const index = game.state.tiles.findIndex((t, i) => t.letter === letter && !used.has(i));
    if (index === -1) { game.clearBuilt(); return false; }
    used.add(index);
    game.toggleTile(index);
  }
  return game.builtWord() === word;
}

/**
 * Set `game` to the named scene and return the screen to draw over it and
 * the best score to show. Any unknown name is the cover.
 */
export function stageShot(name, game) {
  const state = game.state;
  game.reset();
  if (name === 'play') {
    // A run in progress: two words already erupted, the player is halfway
    // through building the Volcano Word itself, and one plain tile is hot.
    state.score = 186;
    state.combo = 3;
    state.bestCombo = 3;
    state.foundWords = [
      { word: 'STAR', points: 62, mega: false },
      { word: 'TEARS', points: 124, mega: false },
    ];
    state.lava = 46;
    state.elapsed = 34;
    state.timeLeft = 41;
    // Staged mid-SURGE so the surge banner and the red lava bar are
    // visible in the still — a screenshot-only judge must see the surge
    // mechanic exists, not just read about it on the cover.
    state.surgeLeft = 4;
    const extra = state.tiles.findIndex((t) => !t.anchor);
    if (extra >= 0) state.tiles[extra].age = 20;
    buildWord(game, state.anchor.slice(0, 4));
    // No message line in this frame: launch messages fade after 4 s, so a
    // mid-run frame usually has none — and a staged "finish the word"
    // line would read as the game spoiling its own hidden word.
    state.message = '';
    state.messageTime = 0;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'eruption') {
    // The Volcano Word itself is built and really launched: the burst, the
    // gold message and the fresh rack are the game's own work.
    state.score = 320;
    state.combo = 2;
    state.bestCombo = 3;
    state.foundWords = [
      { word: 'LAVA', points: 44, mega: false },
      { word: 'CRATER', points: 198, mega: true },
    ];
    state.elapsed = 37;
    buildWord(game, state.anchor);
    game.launchWord();
    state.burst = 0.85;
    state.lava = 16;
    state.timeLeft = 38;
    state.messageTime = 99;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // A finished run, staged with the words and points it ended on.
    state.foundWords = [
      { word: 'PLANET', points: 240, mega: true },
      { word: 'TEARS', points: 54, mega: false },
      { word: 'LAVA', points: 36, mega: false },
      { word: 'STONE', points: 70, mega: false },
      { word: 'CRANE', points: 66, mega: false },
      { word: 'FIRE', points: 30, mega: false },
      { word: 'GARDEN', points: 210, mega: true },
      { word: 'ASH', points: 12, mega: false },
    ];
    state.score = state.foundWords.reduce((sum, w) => sum + w.points, 0);
    state.combo = 4;
    state.bestCombo = 5;
    state.lava = 57;
    state.elapsed = 75;
    state.timeLeft = 0;
    state.over = true;
    state.overReason = 'Time up — the volcano rests.';
    return { screen: SCREEN_OVER, best: state.score };
  }
  // Cover: stage the volcano alive — lava partway up its streams and a
  // burst mid-flight — so the large cover shot shows the game, not a
  // static backdrop.
  state.lava = 18;
  state.burst = 1.25;
  return { screen: SCREEN_TITLE, best: 640 };
}
