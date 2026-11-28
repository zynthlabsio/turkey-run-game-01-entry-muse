// Gobble Dash — keyboard and mouse input. One object owns every key and
// pointer: the game asks it what the player did this frame, never the DOM.
// Pointer positions are reported in the game's logical 1280x720 space.
import { VIEW_W, VIEW_H } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set(); // keys pressed since the last consume
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.onFirstGesture = null; // unlock audio on the first interaction

    this.toLogical = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((clientX - r.left) / r.width) * VIEW_W,
        y: ((clientY - r.top) / r.height) * VIEW_H,
      };
    };

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.keys.add(e.code);
      this.unlock();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('pointerdown', (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.down = true;
      this.mouse.clicked = true;
      this.unlock();
    });
    window.addEventListener('pointerup', () => { this.mouse.down = false; });
    canvas.addEventListener('pointermove', (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  unlock() {
    if (this.onFirstGesture) { const f = this.onFirstGesture; this.onFirstGesture = null; f(); }
  }

  consumePressed(code) {
    if (this.pressed.has(code)) { this.pressed.delete(code); return true; }
    return false;
  }

  consumeClick() {
    if (this.mouse.clicked) { this.mouse.clicked = false; return { x: this.mouse.x, y: this.mouse.y }; }
    return null;
  }

  endFrame() { this.pressed.clear(); this.mouse.clicked = false; }

  get jumpHeld() { return this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW'); }
  get slideHeld() { return this.keys.has('ArrowDown') || this.keys.has('KeyS'); }
  get dashHeld() { return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.mouse.down; }
  get leftHeld() { return this.keys.has('ArrowLeft') || this.keys.has('KeyA'); }
  get rightHeld() { return this.keys.has('ArrowRight') || this.keys.has('KeyD'); }
}
