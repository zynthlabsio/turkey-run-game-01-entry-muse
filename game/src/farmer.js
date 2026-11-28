// Gobble Dash — Barnaby the farmer: the chaser. He never stops coming.
// His gap to the turkey is the real health bar: every mistake lets him
// close in, every corn cob buys a little room. He searches, he corners,
// and when he is close he shouts — the "SPOTTED!" warning is the tell.
import { GROUND_Y, FARMER, START_GAP, CATCH_GAP } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = START_GAP; // px behind the turkey
    this.runPhase = 0;
    this.tauntTimer = 3;
    this.taunt = '';
    this.tauntAlpha = 0;
    this.armSwing = 0;
  }

  get x() { return 300 - 78 - this.gap; } // turkey x minus gap
  get caught() { return this.gap <= CATCH_GAP; }

  gainGround(px) { this.gap = Math.max(0, this.gap - px); }
  loseGround(px) { this.gap = Math.min(340, this.gap + px); }

  // The gap is a race, not a timer: it grows when the turkey outruns the
  // farmer's pace (dashing, or eating corn) and shrinks when the turkey
  // slows, slides, or is hurt. Cruising holds roughly steady, so the
  // farmer only becomes a threat after mistakes — never in seconds.
  update(dt, worldSpeed, baseSpeed, turkeySlowing) {
    this.runPhase += dt * (worldSpeed / 26);
    this.armSwing = Math.sin(this.runPhase) * 0.9;
    const relative = (worldSpeed - baseSpeed) * 0.55 - 4; // px/s
    const slowingPenalty = turkeySlowing ? -26 : 0;
    this.gap = Math.max(0, Math.min(340, this.gap + (relative + slowingPenalty) * dt));

    this.tauntTimer -= dt;
    if (this.tauntTimer <= 0) {
      this.tauntTimer = FARMER.tauntEvery + Math.random() * 3;
      const lines = [
        'COME BACK HERE!',
        'THAT BIRD IS DINNER!',
        'GOBBLE GOBBLE... GOTCHA!',
        'NO TURKEY ESCAPES ME!',
        'THE OVEN IS ALREADY HOT!',
      ];
      this.taunt = lines[Math.floor(Math.random() * lines.length)];
      this.tauntAlpha = 1;
    }
    this.tauntAlpha = Math.max(0, this.tauntAlpha - dt * 0.35);
  }

  draw(ctx) {
    const x = this.x;
    if (x < -160) return; // off-screen left, still hunting
    const legSwing = Math.sin(this.runPhase) * 14;
    const bob = Math.abs(Math.sin(this.runPhase)) * -4;

    ctx.save();
    ctx.translate(x + 40, GROUND_Y);
    // Legs: big boots pounding.
    ctx.strokeStyle = '#3d2b1f';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -34); ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -34); ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#2f5d8a';
    ctx.fillRect(-18, -78 + bob, 40, 46);
    ctx.fillStyle = '#274b70';
    ctx.fillRect(-18, -78 + bob, 40, 10);
    // Red shirt sleeves and reaching arms.
    ctx.fillStyle = '#c0392b';
    ctx.save();
    ctx.translate(16, -66 + bob);
    ctx.rotate(0.5 + this.armSwing * 0.25);
    ctx.fillRect(0, -7, 34, 14);
    ctx.restore();
    ctx.save();
    ctx.translate(-14, -66 + bob);
    ctx.rotate(-0.4 - this.armSwing * 0.25);
    ctx.fillRect(-30, -7, 34, 14);
    ctx.restore();
    // Head, red with effort.
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(2, -96 + bob, 16, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.ellipse(2, -106 + bob, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -122 + bob, 24, 16);
    ctx.fillStyle = '#b0893a';
    ctx.fillRect(-10, -110 + bob, 24, 4);
    // Angry moustache and eyes.
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-6, -90 + bob, 16, 4);
    ctx.fillStyle = '#1d1108';
    ctx.beginPath();
    ctx.arc(-3, -99 + bob, 2.2, 0, Math.PI * 2);
    ctx.arc(8, -99 + bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Open shouting mouth.
    ctx.fillStyle = '#7a1f1f';
    ctx.beginPath();
    ctx.ellipse(3, -84 + bob, 5, 4 + Math.abs(Math.sin(this.runPhase * 2)) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Taunt bubble when he shouts.
    if (this.taunt && this.tauntAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.tauntAlpha;
      ctx.font = 'bold 20px Georgia, serif';
      const w = ctx.measureText(this.taunt).width + 24;
      const bx = Math.min(x + 30, 1280 - w - 12);
      const by = GROUND_Y - 190;
      ctx.fillStyle = '#fff8e7';
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, 34, 10);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 18, by + 34); ctx.lineTo(bx + 30, by + 48); ctx.lineTo(bx + 38, by + 34);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a1f1f';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.taunt, bx + 12, by + 18);
      ctx.restore();
    }
  }
}
