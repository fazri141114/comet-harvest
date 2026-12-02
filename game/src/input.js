// Comet Harvest — keyboard and mouse input. The ship answers in the same
// frame: arrows or A/D steer, mouse position steers too, Space dashes,
// Enter starts, R restarts, P pauses, M mutes.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.pressed = new Set();
    this.onFirstGesture = null;
    const key = (event, down) => {
      const code = event.code;
      if (code === 'ArrowLeft' || code === 'KeyA') this.left = down;
      if (code === 'ArrowRight' || code === 'KeyD') this.right = down;
      if (down) {
        this.pressed.add(code);
        if (this.onFirstGesture) {
          const fn = this.onFirstGesture;
          this.onFirstGesture = null;
          fn();
        }
        if (code.startsWith('Arrow')) event.preventDefault();
      }
    };
    window.addEventListener('keydown', (e) => key(e, true));
    window.addEventListener('keyup', (e) => key(e, false));
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    });
    canvas.addEventListener('mousedown', () => {
      this.pressed.add('MouseClick');
      if (this.onFirstGesture) {
        const fn = this.onFirstGesture;
        this.onFirstGesture = null;
        fn();
      }
    });
  }

  /** -1, 0 or 1 from the keys held this frame. */
  steer() {
    if (this.left && !this.right) return -1;
    if (this.right && !this.left) return 1;
    return 0;
  }

  /** True once for a key pressed since the last check. */
  take(code) {
    if (this.pressed.has(code)) {
      this.pressed.delete(code);
      return true;
    }
    return false;
  }

  clear() {
    this.pressed.clear();
  }
}
