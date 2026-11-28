// Gobble Dash — bootstrap: size the canvas to the window (kept at the
// game's 1280x720 logical resolution), wire input, and run the loop.
import { VIEW_W, VIEW_H } from './config.js';
import { Input } from './input.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  // Keep the 16:9 playfield undistorted: letterbox inside the window.
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const cssW = Math.floor(VIEW_W * scale);
  const cssH = Math.floor(VIEW_H * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - cssW) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - cssH) / 2)}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const input = new Input(canvas);
const game = new Game(canvas, input);

function loop(time) {
  game.frame(time);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
