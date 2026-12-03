// Keyboard and pointer input. Letters are queued as the player types them,
// ENTER launches, BACKSPACE undoes a letter, ESC clears the word, and
// one-shot presses (start / restart, pause) are queued as bit flags and
// taken once by the loop, so a press between frames is never lost or
// counted twice. Tile clicks and the on-screen LAUNCH button arrive as
// pointer events the main loop routes to the renderer hit-test.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput() {
  const letters = [];
  let actions = 0;
  let launchQueued = false;
  let undoQueued = false;
  let clearQueued = false;

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter') {
      if (!event.repeat) launchQueued = true;
    } else if (event.code === 'Backspace') {
      if (!event.repeat) undoQueued = true;
    } else if (event.code === 'Escape') {
      if (!event.repeat) clearQueued = true;
    } else if (event.code === 'KeyP') {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'Space') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (/^Key[A-Z]$/.test(event.code)) {
      if (!event.repeat) letters.push(event.code.slice(3));
    } else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    letters.length = 0;
  });

  return {
    /** Typed letters since the last call, in order. */
    takeLetters() {
      const taken = letters.slice();
      letters.length = 0;
      return taken;
    },
    /** True once when ENTER (or the LAUNCH button) was pressed. */
    takeLaunch() {
      const taken = launchQueued;
      launchQueued = false;
      return taken;
    },
    queueLaunch() { launchQueued = true; },
    takeUndo() {
      const taken = undoQueued;
      undoQueued = false;
      return taken;
    },
    takeClear() {
      const taken = clearQueued;
      clearQueued = false;
      return taken;
    },
    /** The one-shot ACTION_* presses since the last call. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
