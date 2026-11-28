// Gobble Dash — the world the turkey runs through: a parallax farmyard
// that turns into a barn and then a kitchen, and the forest gate at the
// end of the road. All scenery is drawn in code, in an autumn palette.
import { VIEW_W, VIEW_H, GROUND_Y, STAGES, ESCAPE_DISTANCE } from './config.js';

export class World {
  constructor() {
    this.scroll = 0;
    this.hills = this.makeHills();
    this.trees = this.makeTrees();
    this.clouds = this.makeClouds();
  }

  makeHills() {
    const hills = [];
    for (let i = 0; i < 14; i++) {
      hills.push({ x: i * 260 + Math.random() * 120, r: 180 + Math.random() * 160, hue: i % 2 ? '#a9713f' : '#8a5a2b' });
    }
    return hills;
  }

  makeTrees() {
    const trees = [];
    for (let i = 0; i < 18; i++) {
      trees.push({ x: i * 210 + Math.random() * 90, h: 90 + Math.random() * 70, color: ['#c96f2e', '#d9a441', '#a34a28', '#7fb069'][i % 4] });
    }
    return trees;
  }

  makeClouds() {
    const clouds = [];
    for (let i = 0; i < 7; i++) {
      clouds.push({ x: Math.random() * VIEW_W, y: 40 + Math.random() * 130, s: 0.7 + Math.random() * 0.8 });
    }
    return clouds;
  }

  stageAt(distance) {
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  update(dt, worldSpeed) {
    this.scroll += worldSpeed * dt;
    for (const c of this.clouds) {
      c.x -= worldSpeed * dt * 0.05 + 6 * dt;
      if (c.x < -160) { c.x = VIEW_W + 40; c.y = 40 + Math.random() * 130; }
    }
  }

  draw(ctx, distance) {
    const stage = STAGES[this.stageAt(distance)];
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.sky);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1120, 90, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ctx.beginPath();
    ctx.arc(1120, 90, 62, 0, Math.PI * 2);
    ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
    for (const c of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 52 * c.s, 18 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 30 * c.s, c.y + 6 * c.s, 36 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - 32 * c.s, c.y + 7 * c.s, 30 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far hills (slow parallax).
    const hillOff = (this.scroll * 0.25) % 3640;
    ctx.fillStyle = '#b07a45';
    for (const h of this.hills) {
      let hx = h.x - hillOff;
      if (hx < -h.r) hx += 3640;
      ctx.beginPath();
      ctx.arc(hx, GROUND_Y + 6, h.r, Math.PI, 0);
      ctx.fill();
    }
    // Trees and fences (mid parallax), or kitchen walls in stage 3.
    const treeOff = (this.scroll * 0.55) % 3780;
    if (this.stageAt(distance) >= 2) {
      this.drawKitchenWall(ctx, treeOff);
    } else {
      for (const t of this.trees) {
        let tx = t.x - treeOff;
        if (tx < -60) tx += 3780;
        this.drawTree(ctx, tx, t);
      }
      // A low farm fence line.
      ctx.fillStyle = '#8a5a2b';
      const fenceOff = (this.scroll * 0.55) % 90;
      for (let x = -fenceOff; x < VIEW_W; x += 90) {
        ctx.fillRect(x, GROUND_Y - 34, 5, 34);
        ctx.fillRect(x + 84, GROUND_Y - 34, 5, 34);
      }
      ctx.fillStyle = '#a9713f';
      ctx.fillRect(0, GROUND_Y - 30, VIEW_W, 6);
      ctx.fillRect(0, GROUND_Y - 16, VIEW_W, 6);
    }
    // The forest gate: the finish line, visible as the escape nears.
    const gateX = VIEW_W - ((ESCAPE_DISTANCE - distance) / 0.045) + 300;
    if (gateX < VIEW_W + 220 && gateX > -220) this.drawForestGate(ctx, gateX);
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
    // Scattered autumn leaves on the ground.
    ctx.fillStyle = 'rgba(217, 164, 65, 0.8)';
    const leafOff = this.scroll % 120;
    for (let x = -leafOff; x < VIEW_W; x += 120) {
      ctx.beginPath();
      ctx.ellipse(x + 30, GROUND_Y + 52, 7, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTree(ctx, tx, t) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(tx - 5, GROUND_Y - 60, 10, 60);
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.arc(tx, GROUND_Y - 60 - t.h * 0.5, 34, 0, Math.PI * 2);
    ctx.arc(tx - 22, GROUND_Y - 60 - t.h * 0.3, 24, 0, Math.PI * 2);
    ctx.arc(tx + 22, GROUND_Y - 60 - t.h * 0.3, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  drawKitchenWall(ctx, off) {
    ctx.fillStyle = '#7a4a3a';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.fillStyle = '#8d5a48';
    for (let y = 30; y < GROUND_Y; y += 64) {
      ctx.fillRect(0, y, VIEW_W, 3);
    }
    // Hanging pans and a window with the farm outside.
    const panOff = off % 320;
    for (let x = -panOff; x < VIEW_W; x += 320) {
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 40, 150, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 40, 124); ctx.lineTo(x + 40, 96);
      ctx.stroke();
    }
    ctx.fillStyle = '#f7b267';
    ctx.fillRect(880, 90, 200, 130);
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 6;
    ctx.strokeRect(880, 90, 200, 130);
    ctx.beginPath();
    ctx.moveTo(980, 90); ctx.lineTo(980, 220);
    ctx.moveTo(880, 155); ctx.lineTo(1080, 155);
    ctx.stroke();
  }

  drawForestGate(ctx, gx) {
    // Two tall pines and a wooden arch: freedom, 1,500 metres out.
    ctx.fillStyle = '#2d6a4f';
    for (const px of [gx - 70, gx + 70]) {
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y - 230);
      ctx.lineTo(px - 46, GROUND_Y - 120);
      ctx.lineTo(px + 46, GROUND_Y - 120);
      ctx.closePath();
      ctx.moveTo(px, GROUND_Y - 180);
      ctx.lineTo(px - 38, GROUND_Y - 90);
      ctx.lineTo(px + 38, GROUND_Y - 90);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(px - 7, GROUND_Y - 90, 14, 90);
      ctx.fillStyle = '#2d6a4f';
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(gx - 64, GROUND_Y - 190, 128, 16);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST — FREEDOM!', gx, GROUND_Y - 196);
  }
}
