// Drawing only: the game state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred. Every
// mechanic is labelled on screen in big, short type — TIME, SCORE,
// COMBO ▸ NEXT, the LAVA percentage, the gold-rimmed anchor tiles and a
// one-line hint that a Volcano Word hides in them — because a player
// (and anyone looking at a small screenshot) should read the state at a
// glance. Sentences live on the cover panel, not in the play HUD.

import { FIELD, FONT, MEGA_LENGTH, PALETTE } from './config.js';
import { TILE_HEAT_AGE } from './gameState.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Tile geometry on the rack row (logical pixels). */
export const TILE = { size: 104, gap: 18, y: 548 };
export const RACK_WIDTH = 8 * TILE.size + 7 * TILE.gap;
export const RACK_X = (FIELD.width - RACK_WIDTH) / 2;

export function tileRect(index) {
  return { x: RACK_X + index * (TILE.size + TILE.gap), y: TILE.y, w: TILE.size, h: TILE.size };
}

/** The on-screen LAUNCH button, right of the built-word slot. */
export const LAUNCH_RECT = { x: 1010, y: 428, w: 218, h: 76 };
/** The START / PLAY AGAIN button on the title and end panels. */
export const START_RECT = { x: 490, y: 596, w: 300, h: 64 };

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, weight) {
    context.font = `${weight ?? 700} ${size}px ${FONT}`;
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.roundRect(x, y, w, h, r);
  }

  // ---- scenery -------------------------------------------------------

  function drawScene(state, now) {
    const grad = context.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = grad;
    context.fillRect(0, 0, FIELD.width, FIELD.height);

    // The volcano: a broad cone behind the rack, crater glowing on top.
    context.fillStyle = '#5d4353';
    context.beginPath();
    context.moveTo(170, 548);
    context.lineTo(498, 190);
    context.lineTo(782, 190);
    context.lineTo(1110, 548);
    context.closePath();
    context.fill();
    context.fillStyle = '#483343';
    context.beginPath();
    context.moveTo(498, 190);
    context.lineTo(640, 548);
    context.lineTo(1110, 548);
    context.lineTo(782, 190);
    context.closePath();
    context.fill();
    // Rock strata, so the cone reads as a mountain at a glance.
    context.strokeStyle = '#6d5261';
    context.lineWidth = 5;
    for (const [y, half] of [[300, 205], [392, 268], [478, 322]]) {
      context.beginPath();
      context.moveTo(640 - half, y);
      context.lineTo(640 + half, y);
      context.stroke();
    }
    // Crater rim and lava, brighter while a surge runs or a burst is live.
    const glow = state.burst > 0 || state.surgeLeft > 0;
    context.fillStyle = '#33222e';
    context.beginPath();
    context.ellipse(640, 196, 128, 24, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = glow ? PALETTE.lavaHot : PALETTE.lava;
    context.beginPath();
    context.ellipse(640, 194, 108, 17, 0, 0, Math.PI * 2);
    context.fill();
    // Lava streams run down the cone's face, longer as the meter fills.
    const stream = 70 + state.lava * 2.0;
    context.strokeStyle = PALETTE.lava;
    context.lineWidth = 12;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(606, 206);
    context.lineTo(590, 206 + stream * 0.55);
    context.lineTo(600, 206 + stream);
    context.moveTo(676, 206);
    context.lineTo(692, 206 + stream * 0.4);
    context.lineTo(684, 206 + stream * 0.72);
    context.stroke();
    context.lineCap = 'butt';

    // Eruption burst: flying sparks and letters while the burst lasts.
    if (state.burst > 0) {
      const t = 1.4 - state.burst;
      for (let i = 0; i < 26; i += 1) {
        const angle = -Math.PI / 2 + (i % 13 - 6) * 0.16;
        const speed = 190 + (i * 53) % 190;
        const x = 640 + Math.cos(angle) * speed * t;
        const y = 190 + Math.sin(angle) * speed * t + 260 * t * t;
        context.fillStyle = i % 3 === 0 ? PALETTE.gold : PALETTE.lavaHot;
        context.beginPath();
        context.arc(x, y, 5 + (i % 4), 0, Math.PI * 2);
        context.fill();
      }
      void now;
    }

    // The lava pool at the foot of the volcano, behind the rack.
    const poolY = 668 - state.lava * 0.28;
    context.fillStyle = PALETTE.lavaDeep;
    context.fillRect(0, poolY + 14, FIELD.width, FIELD.height - poolY);
    context.fillStyle = PALETTE.lava;
    context.fillRect(0, poolY, FIELD.width, 16);
    context.fillStyle = PALETTE.lavaHot;
    for (let i = 0; i < 9; i += 1) {
      const bx = 70 + i * 140 + Math.sin(now / 700 + i) * 8;
      context.beginPath();
      context.arc(bx, poolY + 4, 7, 0, Math.PI * 2);
      context.fill();
    }
  }

  // ---- HUD -----------------------------------------------------------

  function drawHud(state) {
    context.fillStyle = 'rgba(10,8,14,0.72)';
    context.fillRect(0, 0, FIELD.width, 108);
    text(`TIME  ${Math.ceil(state.timeLeft)}s`, 28, 52, 40, state.timeLeft <= 10 ? PALETTE.bad : PALETTE.ink, 'left');
    text(`SCORE  ${state.score}`, FIELD.width / 2, 52, 40, PALETTE.gold, 'center');
    text(`COMBO ×${state.combo} ▸ NEXT`, FIELD.width - 28, 54, 34, PALETTE.good, 'right');

    // The lava bar: one bold percentage, no sentence — a thumbnail must
    // read it at a glance (the "words push it down" rule lives on the
    // cover's how-to-play panel).
    text(`LAVA ${Math.round(state.lava)}%`, 28, 96, 30, PALETTE.lavaHot, 'left');
    context.fillStyle = '#00000088';
    roundRect(268, 70, 984, 30, 8);
    context.fill();
    context.fillStyle = state.surgeLeft > 0 ? PALETTE.bad : PALETTE.lava;
    if (state.lava > 0.5) {
      roundRect(268, 70, Math.max(18, 950 * state.lava / 100), 30, 8);
      context.fill();
    }
  }

  function drawSurgeStrip(state) {
    if (state.surgeLeft <= 0) return;
    context.fillStyle = PALETTE.bad;
    context.fillRect(0, 108, FIELD.width, 44);
    text('⚠ MAGMA SURGE! LAVA ×2.6', FIELD.width / 2, 142, 30, '#ffffff', 'center', 800);
  }

  // ---- word building -------------------------------------------------

  function drawBuiltWord(state) {
    const word = state.built.map((i) => state.tiles[i].letter).join('');
    const shakeX = state.shake > 0 ? Math.sin(state.elapsed * 70) * 8 * state.shake : 0;
    context.save();
    context.translate(shakeX, 0);
    text('YOUR WORD:', 52, 410, 26, PALETTE.muted, 'left');
    if (word.length === 0) {
      text('type or click tiles…', 52, 500, 40, '#ffffff99', 'left', 600);
    } else {
      const flash = state.flash > 0;
      const color = flash ? (state.flashGood ? PALETTE.good : PALETTE.bad) : PALETTE.ink;
      for (let i = 0; i < word.length; i += 1) {
        const x = 52 + i * 62;
        context.fillStyle = '#00000088';
        roundRect(x, 424, 56, 68, 8);
        context.fill();
        text(word[i], x + 28, 474, 46, color, 'center');
      }
    }
    // The LAUNCH button, always on screen while playing.
    context.fillStyle = PALETTE.lava;
    roundRect(LAUNCH_RECT.x, LAUNCH_RECT.y, LAUNCH_RECT.w, LAUNCH_RECT.h, 12);
    context.fill();
    text('⏎ LAUNCH', LAUNCH_RECT.x + LAUNCH_RECT.w / 2, LAUNCH_RECT.y + 50, 32, '#ffffff', 'center');
    context.restore();

    if (state.messageTime > 0 && state.message) {
      text(state.message, FIELD.width / 2, 536, 27, PALETTE.gold, 'center');
    }
  }

  function drawTile(tile, index, state) {
    const rect = tileRect(index);
    const used = state.built.includes(index);
    const hot = !tile.anchor && tile.age >= TILE_HEAT_AGE;
    const y = rect.y - (used ? 10 : 0);
    context.fillStyle = used ? PALETTE.tileUsed : PALETTE.tile;
    roundRect(rect.x, y, rect.w, rect.h, 12);
    context.fill();
    if (tile.anchor) {
      context.strokeStyle = PALETTE.gold;
      context.lineWidth = 6;
      roundRect(rect.x + 3, y + 3, rect.w - 6, rect.h - 6, 10);
      context.stroke();
      text('★', rect.x + rect.w - 20, y + 26, 20, '#b8860b', 'center');
    } else if (hot) {
      context.strokeStyle = PALETTE.lava;
      context.lineWidth = 4;
      roundRect(rect.x + 2, y + 2, rect.w - 4, rect.h - 4, 10);
      context.stroke();
      // Cracks on a heating tile: it is about to melt.
      context.strokeStyle = PALETTE.lavaDeep;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(rect.x + 18, y + 8);
      context.lineTo(rect.x + 34, y + 34);
      context.lineTo(rect.x + 26, y + 58);
      context.moveTo(rect.x + rect.w - 16, y + rect.h - 8);
      context.lineTo(rect.x + rect.w - 32, y + rect.h - 30);
      context.stroke();
    }
    text(tile.letter, rect.x + rect.w / 2, y + 70, 56, PALETTE.tileText, 'center', 800);
    if (hot) text('MELTING!', rect.x + rect.w / 2, y + 97, 19, PALETTE.lavaDeep, 'center', 900);
  }

  function drawRack(state, game) {
    for (let i = 0; i < state.tiles.length; i += 1) drawTile(state.tiles[i], i, state);
    const hint = game.anchorAlive()
      ? `★ GOLD TILES = VOLCANO WORD (${state.anchor.length}) — ×2 + MEGA ERUPTION!`
      : '★ VOLCANO WORD BROKEN — SHORT WORDS STILL WORK!';
    text(hint, FIELD.width / 2, 694, 28, PALETTE.gold, 'center', 800);
  }

  // ---- panels --------------------------------------------------------

  function drawPanel(x, y, w, h) {
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, w, h, 18);
    context.fill();
    context.strokeStyle = PALETTE.tileEdge;
    context.lineWidth = 3;
    roundRect(x, y, w, h, 18);
    context.stroke();
  }

  function drawStartButton(label) {
    context.fillStyle = PALETTE.lava;
    roundRect(START_RECT.x, START_RECT.y, START_RECT.w, START_RECT.h, 12);
    context.fill();
    text(label, START_RECT.x + START_RECT.w / 2, START_RECT.y + 44, 32, '#ffffff', 'center');
  }

  function drawTitle(state, best) {
    // No panel: the cover IS the game — title over the sky, the volcano
    // in full view, and the rules in one translucent band across the
    // cone's base. A cream panel read as an instruction manual; this
    // reads as a game cover.
    text('LETTER VOLCANO', FIELD.width / 2 + 4, 128 + 4, 84, '#1a0d08', 'center', 900);
    text('LETTER VOLCANO', FIELD.width / 2, 128, 84, '#ff8c2e', 'center', 900);
    text('Build words. Feed the eruption. Don\'t let the lava win.', FIELD.width / 2 + 2, 176 + 2, 30, '#1a0d08', 'center', 700);
    text('Build words. Feed the eruption. Don\'t let the lava win.', FIELD.width / 2, 176, 30, '#ffe9c9', 'center', 700);
    context.fillStyle = 'rgba(10,8,14,0.80)';
    roundRect(120, 400, 1040, 162, 16);
    context.fill();
    text('HOW TO PLAY — one 75-second run', FIELD.width / 2, 440, 27, PALETTE.gold, 'center', 800);
    const left = [
      '1. BUILD a word — type or click tiles',
      '2. LAUNCH it! Lava goes DOWN',
      '3. ★ GOLD TILES = VOLCANO WORD ×2',
    ];
    const right = [
      '4. Plain tiles MELT — use them fast!',
      '5. Combos boost your NEXT word',
      '6. SURGE! 100% lava ends the run',
    ];
    left.forEach((line, i) => text(line, 160, 478 + i * 32, 24, '#ffe9c9', 'left', 600));
    right.forEach((line, i) => text(line, 690, 478 + i * 32, 24, '#ffe9c9', 'left', 600));
    text(best > 0 ? `Best score so far: ${best}` : 'No runs yet — set the first best score!', FIELD.width / 2, 584, 24, PALETTE.gold, 'center', 700);
    drawStartButton('▶  START');
  }

  function drawOver(state, best, grade) {
    drawPanel(190, 64, 900, 592);
    text('ERUPTION OVER!', FIELD.width / 2, 132, 54, '#b33c00', 'center', 900);
    text(state.overReason, FIELD.width / 2, 172, 26, PALETTE.panelText, 'center', 600);
    // The score and grade are the heroes of this screen — everything else
    // is small print below them, so a thumbnail reads as a celebration.
    text('FINAL SCORE', FIELD.width / 2, 224, 28, PALETTE.panelText, 'center', 800);
    text(`${state.score}`, FIELD.width / 2, 312, 96, '#b33c00', 'center', 900);
    text(`★ ${grade} ★`, FIELD.width / 2, 382, 54, '#b8860b', 'center', 900);
    const words = state.foundWords;
    const bestWord = words.reduce((a, b) => (b.points > (a?.points ?? -1) ? b : a), null);
    const anchors = words.filter((w) => w.mega).length;
    text(
      words.length
        ? `${words.length} words · Best: ${bestWord.word} (+${bestWord.points}) · Top combo ×${state.bestCombo} · Mega ×${anchors}`
        : 'No words erupted — type a word and press ENTER!',
      FIELD.width / 2, 424, 25, PALETTE.panelText, 'center', 600,
    );
    if (words.length) {
      // The word list as large pill badges, two centred rows at most.
      const items = words.slice(0, 10).map((w) => ({ label: `${w.word} +${w.points}`, mega: w.mega }));
      const rows = [items.slice(0, 5), items.slice(5)].filter((r) => r.length);
      rows.forEach((row, rowIndex) => {
        const widths = row.map((it) => it.label.length * 14 + 34);
        const total = widths.reduce((a, b) => a + b, 0) + (row.length - 1) * 14;
        let px = FIELD.width / 2 - total / 2;
        const py = 446 + rowIndex * 54;
        row.forEach((it, i) => {
          context.fillStyle = it.mega ? '#f3d27a' : '#e8dcc4';
          roundRect(px, py, widths[i], 42, 21);
          context.fill();
          text(it.label, px + widths[i] / 2, py + 29, 23, '#5a4632', 'center', 700);
          px += widths[i] + 14;
        });
      });
    }
    drawStartButton('↻  PLAY AGAIN');
  }

  function drawPaused() {
    drawPanel(340, 220, 600, 240);
    text('PAUSED', FIELD.width / 2, 310, 52, '#b33c00', 'center', 900);
    text('The lava is waiting for you.', FIELD.width / 2, 362, 26, PALETTE.panelText, 'center', 600);
    text('Press P or SPACE to resume', FIELD.width / 2, 420, 26, PALETTE.panelText, 'center');
  }

  /** Paint one frame for the given screen. */
  function draw(state, screen, best, grade, game, now) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#0b0a10';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScene(state, now);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawHud(state);
    drawSurgeStrip(state);
    if (screen === SCREEN_OVER) {
      drawOver(state, best, grade);
      return;
    }
    drawBuiltWord(state);
    drawRack(state, game);
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  /** Convert a client (CSS pixel) point to logical playfield coords. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const px = (clientX - rect.left) * ratio;
    const py = (clientY - rect.top) * ratio;
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  function inside(point, rect) {
    return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical, inside };
}
