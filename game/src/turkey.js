// Gobble Dash — Gus the turkey: physics, and every feather drawn in code.
// Original canvas art: a plump brown turkey with a fanned tail, red wattle
// and a determined little beak. No image files anywhere in the game.
import { GROUND_Y, PLAYER } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER.x;
    this.y = GROUND_Y - PLAYER.h;
    this.vy = 0;
    this.w = PLAYER.w;
    this.h = PLAYER.h;
    this.onGround = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.invulnerable = 0; // seconds of flashing mercy after a hit
    this.featherTimer = 0; // golden-feather power: fast + untouchable
    this.runPhase = 0; // leg cycle for the run animation
    this.squash = 0; // landing squash, decays to 0
    this.dead = false;
  }

  get speedBonus() { return this.featherTimer > 0 ? 1.25 : 1; }
  get isPowered() { return this.featherTimer > 0; }

  update(dt, input, worldSpeed) {
    if (this.dead) return;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.featherTimer = Math.max(0, this.featherTimer - dt);
    this.squash = Math.max(0, this.squash - dt * 4);

    // Jump: only from the ground, and only on a fresh press or a click.
    if ((input.consumePressed('Space') || input.consumePressed('ArrowUp') || input.consumePressed('KeyW')) && this.onGround) {
      this.vy = PLAYER.jumpVelocity;
      this.onGround = false;
      this.sliding = false;
      this.jumpQueued = false;
      return 'jump';
    }
    // Slide: a quick duck under the low-hanging knives.
    if ((input.consumePressed('ArrowDown') || input.consumePressed('KeyS')) && this.onGround && !this.sliding) {
      this.sliding = true;
      this.slideTimer = PLAYER.slideTime;
      return 'slide';
    }
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }

    // Gravity and landing.
    this.vy += PLAYER.gravity * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y - this.h) {
      if (!this.onGround && this.vy > 500) this.squash = 1;
      this.y = GROUND_Y - this.h;
      this.vy = 0;
      this.onGround = true;
    }
    this.runPhase += dt * (worldSpeed / 28);
    return null;
  }

  hurt() {
    this.invulnerable = 1.6;
    this.featherTimer = 0;
  }

  // Collision box: smaller than the drawing while sliding, so a duck
  // under a swinging knife feels fair instead of cheap.
  bounds() {
    if (this.sliding) return { x: this.x + 4, y: this.y + 42, w: this.w - 8, h: this.h - 42 };
    return { x: this.x + 10, y: this.y + 6, w: this.w - 22, h: this.h - 6 };
  }

  draw(ctx) {
    if (this.invulnerable > 0 && Math.floor(this.invulnerable * 14) % 2 === 0) return; // mercy flash
    const squashY = 1 - this.squash * 0.18;
    const squashX = 1 + this.squash * 0.18;
    ctx.save();
    ctx.translate(this.x + this.w / 2, this.y + this.h);
    ctx.scale(squashX, squashY);
    if (this.sliding) ctx.scale(1.25, 0.62);
    this.drawTurkey(ctx);
    ctx.restore();

    if (this.isPowered) {
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(performance.now() / 90);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(this.x + this.w / 2, this.y + this.h / 2, 52, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawTurkey(ctx) {
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 10 : 6;
    const bob = this.onGround ? Math.abs(Math.sin(this.runPhase)) * -3 : 0;

    // Fanned tail feathers behind the body.
    ctx.save();
    ctx.translate(-26, -46 + bob);
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.42);
      ctx.fillStyle = i % 2 === 0 ? '#8d5a2b' : '#a9713f';
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.ellipse(0, -40, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Legs, mid-stride.
    ctx.strokeStyle = '#e07b39';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -16); ctx.lineTo(-4 + legSwing, 0);
    ctx.moveTo(6, -16); ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();

    // Plump body.
    const bodyGrad = ctx.createLinearGradient(0, -58, 0, -10);
    bodyGrad.addColorStop(0, '#b07a45');
    bodyGrad.addColorStop(1, '#7a4a21');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, -34, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6b3f1d';
    ctx.beginPath();
    ctx.ellipse(-4, -32, 17, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.ellipse(-4, -30, 12, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Neck and head, leaning forward into the run.
    ctx.fillStyle = '#c98a4b';
    ctx.fillRect(14, -72 + bob, 12, 26);
    ctx.fillStyle = '#d9a066';
    ctx.beginPath();
    ctx.arc(24, -76 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f4a259';
    ctx.beginPath();
    ctx.moveTo(34, -78 + bob); ctx.lineTo(46, -73 + bob); ctx.lineTo(34, -69 + bob);
    ctx.closePath(); ctx.fill();
    // Wattle — the red giveaway.
    ctx.fillStyle = '#d62828';
    ctx.beginPath();
    ctx.ellipse(30, -64 + bob, 5, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Determined eye.
    ctx.fillStyle = '#1d1108';
    ctx.beginPath();
    ctx.arc(27, -80 + bob, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(28, -81 + bob, 1, 0, Math.PI * 2);
    ctx.fill();
    // Little red head tuft.
    ctx.strokeStyle = '#d62828';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(20, -88 + bob); ctx.quadraticCurveTo(24, -96 + bob, 28, -89 + bob);
    ctx.stroke();
  }
}
