// Boot and the one loop: input is read every frame, the game advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens:
// title, play, paused and eruption over.
//
// ?seed=N fixes the rack pattern. ?shot=cover|play|eruption|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createGame, EVENT_BAD, EVENT_MEGA, EVENT_MELT, EVENT_OVER, EVENT_SURGE, EVENT_WORD, gradeFor,
} from './gameState.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import {
  createRenderer, LAUNCH_RECT, START_RECT, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, tileRect,
} from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen, scene.best, gradeFor(game.state.score), game, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput();
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing Letter Volcano. Build a word from the tiles and press Enter.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (game.state.score > best) {
      best = game.state.score;
      saveBest(best);
    }
    announce(`Eruption over. Score ${game.state.score}. Grade ${gradeFor(game.state.score)}.`);
  }

  /** React to the events one launch or step produced. */
  function react(events) {
    if (events & EVENT_MEGA) sound.mega();
    else if (events & EVENT_WORD) sound.word();
    if (events & EVENT_BAD) sound.bad();
    if (events & EVENT_MELT) sound.melt();
    if (events & EVENT_SURGE) sound.surge();
    if (events & EVENT_OVER) endGame();
  }

  function typeLetter(letter) {
    // Pick the first unused tile carrying this letter, if there is one.
    const index = game.state.tiles.findIndex(
      (tile, i) => tile.letter === letter && !game.state.built.includes(i),
    );
    if (index >= 0) {
      game.toggleTile(index);
      sound.pick();
    }
  }

  function handlePlayInput() {
    for (const letter of input.takeLetters()) typeLetter(letter);
    if (input.takeUndo()) game.undoLetter();
    if (input.takeClear()) game.clearBuilt();
    if (input.takeLaunch()) react(game.launchWord());
    const actions = input.takeActions();
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      // ENTER also starts: the launch queue doubles as the confirm key.
      if ((actions & ACTION_CONFIRM) || input.takeLaunch()) startGame();
    } else if (screen === SCREEN_PAUSED) {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    sound.unlock();
    const point = renderer.toLogical(event.clientX, event.clientY);
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (renderer.inside(point, START_RECT)) startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (renderer.inside(point, LAUNCH_RECT)) {
      react(game.launchWord());
      return;
    }
    for (let i = 0; i < game.state.tiles.length; i += 1) {
      if (renderer.inside(point, tileRect(i))) {
        game.toggleTile(i);
        sound.pick();
        return;
      }
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY) handlePlayInput();
    else handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        react(game.step(STEP));
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game.state, screen, best, gradeFor(game.state.score), game, now);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Letter Volcano. Press Enter or click Start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
