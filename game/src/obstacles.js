// Gobble Dash — everything the turkey must dodge or collect: fences,
// hay bales, the dreaded oven, swinging carving knives, corn cobs and the
// golden feather. Spawning scales with distance so the kitchen is crueller
// than the farmyard.
import { GROUND_Y, VIEW_W, SPAWN, DIFFICULTY } from './config.js';

function rand(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export class ObstacleField {
  constructor() {
    this.items = [];
    this.nextSpawnX = VIEW_W + 200;
    this.distance = 0;
  }

  reset() {
    this.items = [];
    this.nextSpawnX = VIEW_W + 200;
    this.distance = 0;
  }

  update(dt, worldSpeed, distance, stageIndex) {
    this.distance = distance;
    const gap = DIFFICULTY.gapAt(distance);
    this.nextSpawnX -= worldSpeed * dt;
    if (this.nextSpawnX <= VIEW_W + 40) {
      this.spawnGroup(VIEW_W + rand(60, 220), stageIndex);
      this.nextSpawnX = VIEW_W + gap + rand(0, 160);
    }
    for (const it of this.items) {
      it.x -= worldSpeed * dt;
      if (it.kind === 'knife') it.swing += dt * it.swingSpeed;
      if (it.kind === 'oven') it.flame = 0.5 + 0.5 * Math.sin(performance.now() / 130 + it.seed);
    }
    this.items = this.items.filter((it) => it.x + it.w > -80);
  }

  spawnGroup(x, stageIndex) {
    const size = DIFFICULTY.groupSizeAt(this.distance);
    const kinds = ['fence', 'hay', 'knife'];
    if (stageIndex >= 1) kinds.push('oven');
    if (stageIndex >= 2) kinds.push('knife', 'oven');
    let cursor = x;
    for (let i = 0; i < size; i++) {
      const kind = pick(kinds);
      const it = this.make(kind, cursor, stageIndex);
      this.items.push(it);
      cursor += it.w + rand(110, 200);
    }
    // Corn trails reward the gaps; a feather sometimes hides above them.
    if (Math.random() < SPAWN.cornChance) {
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        this.items.push({ kind: 'corn', x: x + 40 + i * 46, y: GROUND_Y - rand(90, 190), w: 26, h: 30, eaten: false, bob: Math.random() * 6 });
      }
    }
    if (Math.random() < SPAWN.featherChance) {
      this.items.push({ kind: 'feather', x: x + rand(0, 200), y: GROUND_Y - 260, w: 30, h: 34, eaten: false, bob: 0 });
    }
  }

  make(kind, x, stageIndex) {
    if (kind === 'fence') return { kind, x, y: GROUND_Y - 64, w: 34, h: 64, seed: Math.random() * 6 };
    if (kind === 'hay') return { kind, x, y: GROUND_Y - 58, w: 74, h: 58, seed: Math.random() * 6 };
    if (kind === 'oven') return { kind, x, y: GROUND_Y - 118, w: 92, h: 118, flame: 1, seed: Math.random() * 6 };
    // Carving knife: hangs from a rope and swings — duck under it or time
    // the jump. In the kitchen the swing is faster.
    return {
      kind, x, y: 0, w: 26, h: 300, seed: Math.random() * 6,
      swing: rand(0, Math.PI * 2),
      swingSpeed: (stageIndex >= 2 ? 2.6 : 1.9) + Math.random() * 0.7,
      ropeLen: rand(210, 300),
    };
  }

  // Knife blade tip position, for drawing and collision.
  knifeTip(it) {
    const swing = Math.sin(it.swing) * 0.55;
    return {
      x: it.x + Math.sin(swing) * it.ropeLen,
      y: it.ropeLen * Math.cos(swing) + 30,
      angle: swing,
    };
  }

  boundsOf(it) {
    if (it.kind === 'knife') {
      const tip = this.knifeTip(it);
      return { x: tip.x - 14, y: tip.y - 8, w: 28, h: 96 };
    }
    if (it.kind === 'corn' || it.kind === 'feather') return { x: it.x - 4, y: it.y - 4, w: it.w + 8, h: it.h + 8 };
    if (it.kind === 'oven') return { x: it.x + 6, y: it.y + 8, w: it.w - 12, h: it.h - 8 };
    return { x: it.x + 2, y: it.y, w: it.w - 4, h: it.h };
  }

  draw(ctx) {
    for (const it of this.items) {
      if (it.kind === 'fence') this.drawFence(ctx, it);
      else if (it.kind === 'hay') this.drawHay(ctx, it);
      else if (it.kind === 'oven') this.drawOven(ctx, it);
      else if (it.kind === 'knife') this.drawKnife(ctx, it);
      else if (it.kind === 'corn') this.drawCorn(ctx, it);
      else if (it.kind === 'feather') this.drawFeather(ctx, it);
    }
  }

  drawFence(ctx, it) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(it.x, it.y + 8, 6, it.h - 8);
    ctx.fillRect(it.x + it.w - 6, it.y + 8, 6, it.h - 8);
    ctx.fillStyle = '#a9713f';
    ctx.fillRect(it.x - 4, it.y + 14, it.w + 8, 9);
    ctx.fillRect(it.x - 4, it.y + 38, it.w + 8, 9);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.moveTo(it.x + 3, it.y + 8); ctx.lineTo(it.x + 3, it.y); ctx.lineTo(it.x + 9, it.y + 8);
    ctx.moveTo(it.x + it.w - 3, it.y + 8); ctx.lineTo(it.x + it.w - 3, it.y); ctx.lineTo(it.x + it.w - 9, it.y + 8);
    ctx.fill();
  }

  drawHay(ctx, it) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(it.x + it.w / 2, it.y + it.h / 2, it.w / 2, it.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(it.x + it.w / 2, it.y + it.h / 2, it.w / 2 - 8, it.h / 2 - 8 + i * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(it.x + it.w / 2 - 3, it.y - 4, 6, 10);
  }

  drawOven(ctx, it) {
    // The oven: a squat iron beast with a glowing door and a chimney.
    const glow = ctx.createLinearGradient(it.x, it.y, it.x, it.y + it.h);
    glow.addColorStop(0, '#3a3a3a');
    glow.addColorStop(1, '#1d1d1d');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.roundRect(it.x, it.y + 14, it.w, it.h - 14, 8);
    ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(it.x + it.w / 2 - 10, it.y - 6, 20, 24);
    // Fire in the little round window.
    const fg = ctx.createRadialGradient(it.x + it.w / 2, it.y + 58, 4, it.x + it.w / 2, it.y + 58, 26);
    fg.addColorStop(0, '#fff3b0');
    fg.addColorStop(0.5, `rgba(255, ${Math.floor(120 + it.flame * 80)}, 0, 0.95)`);
    fg.addColorStop(1, 'rgba(180, 40, 0, 0.9)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(it.x + it.w / 2, it.y + 58, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(it.x + it.w / 2, it.y + 58, 24, 0, Math.PI * 2);
    ctx.stroke();
    // Danger dial + "HOT!" plate.
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(it.x + 16, it.y + 26, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', it.x + it.w / 2, it.y + it.h - 12);
    // Heat shimmer lines.
    ctx.strokeStyle = `rgba(255, 140, 0, ${0.25 + it.flame * 0.35})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const hx = it.x + 14 + i * 30;
      ctx.beginPath();
      ctx.moveTo(hx, it.y - 4);
      ctx.quadraticCurveTo(hx + 6, it.y - 18, hx, it.y - 30);
      ctx.stroke();
    }
  }

  drawKnife(ctx, it) {
    const tip = this.knifeTip(it);
    // Rope from the top of the screen.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(it.x, 0);
    ctx.lineTo(tip.x, tip.y - 40);
    ctx.stroke();
    // The blade: a long carving knife, glinting.
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(tip.angle + Math.PI / 2);
    const blade = ctx.createLinearGradient(-8, 0, 8, 0);
    blade.addColorStop(0, '#cfd6dd');
    blade.addColorStop(0.5, '#f4f7f9');
    blade.addColorStop(1, '#9aa5ad');
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(-13, -56); ctx.lineTo(13, -56); ctx.lineTo(13, 46); ctx.lineTo(0, 70); ctx.lineTo(-13, 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-10, -78, 20, 24);
    ctx.restore();
    // Little glint.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(tip.x - 4, tip.y - 10, 2, 7, tip.angle, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCorn(ctx, it) {
    const bobY = Math.sin(performance.now() / 300 + it.bob) * 4;
    ctx.save();
    ctx.translate(it.x + it.w / 2, it.y + it.h / 2 + bobY);
    ctx.rotate(-0.3);
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -12); ctx.lineTo(i * 5, 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(-8, 8); ctx.lineTo(-14, 20); ctx.lineTo(-2, 14);
    ctx.moveTo(8, 8); ctx.lineTo(14, 20); ctx.lineTo(2, 14);
    ctx.fill();
    ctx.restore();
  }

  drawFeather(ctx, it) {
    const bobY = Math.sin(performance.now() / 240) * 5;
    ctx.save();
    ctx.translate(it.x + it.w / 2, it.y + it.h / 2 + bobY);
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.restore();
  }
}
