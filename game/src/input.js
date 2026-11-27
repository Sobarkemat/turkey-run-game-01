// Keyboard and pointer input. Held keys give the turkey's posture (ducking); one-shot
// presses (jump, start, restart, pause) are queued as bit flags and taken once by the loop,
// so a press between two frames is never lost and never counted twice. A pointer tap on the
// canvas counts as a jump while playing and as confirm on the menus.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyJ', 'KeyX']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let ducking = false;
  let actions = 0;

  function pressJump() {
    actions |= ACTION_JUMP | ACTION_CONFIRM;
  }

  window.addEventListener('keydown', (event) => {
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) pressJump();
    } else if (DUCK_KEYS.has(event.code)) {
      ducking = true;
    } else if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else {
      return;
    }
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (DUCK_KEYS.has(event.code)) ducking = false;
  });

  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    ducking = false;
  });

  target.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pressJump();
  });

  return {
    /** True while a duck key is held down. */
    isDucking() {
      return ducking;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
