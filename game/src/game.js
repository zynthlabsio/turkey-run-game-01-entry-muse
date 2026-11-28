// Gobble Dash — the game itself: state machine, collisions, scoring,
// difficulty, and the debug hook the maker uses to stage screenshots.
// States: title → playing ⇄ paused → caught | escaped.
import {
  VIEW_W, VIEW_H, GROUND_Y, STAGES, ESCAPE_DISTANCE, START_LIVES,
  WORLD, FARMER, DIFFICULTY,
} from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField } from './obstacles.js';
import { World } from './world.js';
import { Hud, makeButton, buttonHit } from './hud.js';
import { SoundBank } from './audio.js';

export class Game {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.sound = new SoundBank();
    this.hud = new Hud();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.field = new ObstacleField();
    this.world = new World();
    this.state = 'title';
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.corn = 0;
    this.stageIndex = 0;
    this.best = 0;
    this.worldSpeed = WORLD.baseSpeed;
    this.floaters = [];
    this.spottedAlpha = 0;
    this.shake = 0;
    this.announce = '';
    this.titleButtons = [makeButton(VIEW_W / 2 - 130, 520, 260, 60, '▶  START THE RUN')];
    this.pauseButtons = [makeButton(VIEW_W / 2 - 130, 400, 260, 60, 'RESUME')];
    this.endButtons = [makeButton(VIEW_W / 2 - 140, 480, 280, 60, '↻  RUN AGAIN')];
    this.statusEl = document.getElementById('status');
    this.lastTime = 0;
    this.setStatus('Gobble Dash loaded. Press Enter or click Start to run.');

    input.onFirstGesture = () => this.sound.unlock();

    // Debug hook for the maker's screenshots: stages real game states
    // (title, mid-run, caught, escaped) through the real state machine.
    // It changes nothing about how the game plays.
    window.TURKEY_DEBUG = {
      state: () => this.state,
      play: () => this.startRun(),
      stage: (name) => this.debugStage(name),
      snapshot: () => ({
        state: this.state, score: Math.floor(this.score),
        distance: Math.floor(this.distance), lives: this.lives, corn: this.corn,
      }),
    };
  }

  setStatus(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  }

  debugStage(name) {
    if (name === 'title') { this.state = 'title'; return; }
    if (name === 'play') {
      this.startRun();
      // A lively mid-run moment: some distance, a knife overhead,
      // the farmer breathing down the turkey's neck.
      this.distance = 640;
      this.score = 1240;
      this.corn = 7;
      this.farmer.gap = 110;
      this.field.items = [
        { kind: 'fence', x: 980, y: GROUND_Y - 64, w: 34, h: 64, seed: 1 },
        { kind: 'corn', x: 700, y: GROUND_Y - 150, w: 26, h: 30, eaten: false, bob: 1 },
        { kind: 'corn', x: 746, y: GROUND_Y - 150, w: 26, h: 30, eaten: false, bob: 2 },
        { kind: 'knife', x: 900, y: 0, w: 26, h: 300, seed: 2, swing: 0.4, swingSpeed: 2.2, ropeLen: 260 },
        { kind: 'oven', x: 1150, y: GROUND_Y - 118, w: 92, h: 118, flame: 1, seed: 3 },
      ];
      this.field.nextSpawnX = VIEW_W + 500;
      this.stageIndex = 1;
      return;
    }
    if (name === 'caught') {
      this.startRun();
      this.distance = 812;
      this.score = 1730;
      this.corn = 9;
      this.lives = 0;
      this.stageIndex = 1;
      this.endRun(false);
      return;
    }
    if (name === 'escaped') {
      this.startRun();
      this.distance = ESCAPE_DISTANCE;
      this.score = 4860;
      this.corn = 21;
      this.stageIndex = 2;
      this.endRun(true);
    }
  }

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.field.reset();
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.corn = 0;
    this.stageIndex = 0;
    this.floaters = [];
    this.spottedAlpha = 0;
    this.shake = 0;
    this.worldSpeed = WORLD.baseSpeed;
    this.state = 'playing';
    this.sound.gobble();
    this.setStatus('Running! Jump with Space, slide with Down, dash with Shift.');
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.best = Math.max(this.best, this.score);
    if (escaped) this.sound.escaped();
    else this.sound.caught();
    this.setStatus(escaped
      ? `Escaped! Score ${Math.floor(this.score)}. Press R to run again.`
      : `Caught! Score ${Math.floor(this.score)}. Press R to run again.`);
  }

  addFloater(text, x, y, color = '#ffd166', size = 22) {
    this.floaters.push({ text, x, y, color, size, age: 0, life: 1.1 });
  }

  frame(time) {
    const dt = Math.min(0.05, (time - this.lastTime) / 1000 || 0.016);
    this.lastTime = time;
    this.update(dt);
    this.render();
    this.input.endFrame();
  }

  update(dt) {
    const click = this.input.consumeClick();
    if (this.state === 'title') {
      for (const b of this.titleButtons) b.hover = this.input.mouse.x >= b.x && this.input.mouse.x <= b.x + b.w && this.input.mouse.y >= b.y && this.input.mouse.y <= b.y + b.h;
      if (click && buttonHit(this.titleButtons[0], click.x, click.y)) { this.sound.click(); this.startRun(); return; }
      if (this.input.consumePressed('Enter') || this.input.consumePressed('Space')) { this.sound.click(); this.startRun(); return; }
      if (this.input.consumePressed('KeyM')) this.sound.toggleMute();
      this.world.update(dt, 60);
      return;
    }

    if (this.state === 'paused') {
      for (const b of this.pauseButtons) b.hover = this.input.mouse.x >= b.x && this.input.mouse.x <= b.x + b.w && this.input.mouse.y >= b.y && this.input.mouse.y <= b.y + b.h;
      if (click && buttonHit(this.pauseButtons[0], click.x, click.y)) { this.state = 'playing'; return; }
      if (this.input.consumePressed('KeyP') || this.input.consumePressed('Escape')) { this.state = 'playing'; return; }
      return;
    }

    if (this.state === 'caught' || this.state === 'escaped') {
      for (const b of this.endButtons) b.hover = this.input.mouse.x >= b.x && this.input.mouse.x <= b.x + b.w && this.input.mouse.y >= b.y && this.input.mouse.y <= b.y + b.h;
      if (click && buttonHit(this.endButtons[0], click.x, click.y)) { this.sound.click(); this.startRun(); return; }
      if (this.input.consumePressed('KeyR') || this.input.consumePressed('Enter') || this.input.consumePressed('Space')) { this.sound.click(); this.startRun(); return; }
      return;
    }

    // --- playing ---
    if (this.input.consumePressed('KeyP') || this.input.consumePressed('Escape')) { this.state = 'paused'; return; }
    if (this.input.consumePressed('KeyM')) this.sound.toggleMute();

    const dashing = this.input.dashHeld;
    const slowing = this.input.leftHeld && !this.input.rightHeld;
    this.worldSpeed = DIFFICULTY.speedAt(this.distance)
      * this.turkey.speedBonus
      * (dashing ? 1.45 : 1)
      * (slowing ? 0.82 : 1);
    const dx = this.worldSpeed * dt;
    this.distance += dx * WORLD.metresPerPixel;
    this.score += dx * 0.12;

    const action = this.turkey.update(dt, this.input, this.worldSpeed);
    if (action === 'jump') this.sound.jump();
    if (action === 'slide') this.sound.slide();

    // A click anywhere (not on a button) also jumps — mouse players.
    if (click && this.turkey.onGround) {
      this.turkey.vy = -1180;
      this.turkey.onGround = false;
      this.sound.jump();
    }

    this.world.update(dt, this.worldSpeed);
    this.field.update(dt, this.worldSpeed, this.distance, this.stageIndex);
    this.farmer.update(dt, this.worldSpeed, DIFFICULTY.speedAt(this.distance), slowing || this.turkey.sliding);

    // Stage changes: a fanfare and a bonus each time the scenery turns.
    const stage = this.world.stageAt(this.distance);
    if (stage !== this.stageIndex) {
      this.stageIndex = stage;
      this.score += WORLD.stageBonus;
      this.sound.stageClear();
      this.addFloater(`${STAGES[stage].name}  +${WORLD.stageBonus}`, VIEW_W / 2, 240, '#ffd166', 30);
    }

    // Farmer proximity warning.
    const danger = 1 - Math.max(0, Math.min(1, this.farmer.gap / 340));
    this.spottedAlpha = danger > 0.66 ? 1 : 0;
    if (danger > 0.8 && Math.random() < dt * 0.5) this.sound.spotted();

    // Collisions.
    const tb = this.turkey.bounds();
    for (const it of this.field.items) {
      if (it.eaten) continue;
      const b = this.field.boundsOf(it);
      const overlap = tb.x < b.x + b.w && tb.x + tb.w > b.x && tb.y < b.y + b.h && tb.y + tb.h > b.y;
      if (!overlap) continue;
      if (it.kind === 'corn') {
        it.eaten = true;
        this.corn += 1;
        this.score += WORLD.cornScore;
        this.farmer.loseGround(FARMER.fallBackPerCorn);
        this.sound.corn();
        this.addFloater(`+${WORLD.cornScore}`, it.x, it.y - 10);
      } else if (it.kind === 'feather') {
        it.eaten = true;
        this.turkey.featherTimer = 4;
        this.score += 100;
        this.sound.feather();
        this.addFloater('GOLDEN FEATHER! +100', this.turkey.x, this.turkey.y - 20, '#ffd700', 26);
      } else if (this.turkey.invulnerable <= 0 && this.turkey.featherTimer <= 0) {
        this.lives -= 1;
        this.turkey.hurt();
        this.farmer.gainGround(FARMER.catchUpPerHit);
        this.shake = 0.35;
        this.sound.hurt();
        this.addFloater('OUCH!', this.turkey.x, this.turkey.y - 24, '#ff6b6b', 28);
        if (this.lives <= 0) {
          this.turkey.dead = true;
          this.endRun(false);
          return;
        }
      }
    }
    this.field.items = this.field.items.filter((it) => !it.eaten);

    // The farmer catches up: game over even with lives left.
    if (this.farmer.caught) {
      this.turkey.dead = true;
      this.endRun(false);
      return;
    }
    // The forest gate: freedom.
    if (this.distance >= ESCAPE_DISTANCE) {
      this.score += 1000;
      this.endRun(true);
      return;
    }

    for (const f of this.floaters) f.age += dt;
    this.floaters = this.floaters.filter((f) => f.age < f.life);
    this.shake = Math.max(0, this.shake - dt);
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 22, (Math.random() - 0.5) * this.shake * 22);
    }
    if (this.state === 'title') {
      this.hud.drawTitle(ctx, this.titleButtons, this.best);
      ctx.restore();
      return;
    }

    this.world.draw(ctx, this.distance);
    this.field.draw(ctx);
    this.farmer.draw(ctx);
    this.turkey.draw(ctx);

    if (this.state === 'playing' || this.state === 'paused') {
      this.hud.drawBar(ctx, {
        score: this.score, distance: this.distance, lives: this.lives,
        stageIndex: this.stageIndex, farmerGap: this.farmer.gap,
      });
      this.hud.drawFloaters(ctx, this.floaters);
      this.hud.drawSpotted(ctx, this.spottedAlpha);
    }
    if (this.state === 'paused') this.hud.drawPause(ctx, this.pauseButtons);
    if (this.state === 'caught' || this.state === 'escaped') {
      this.hud.drawEnd(ctx, {
        escaped: this.state === 'escaped', score: this.score,
        distance: this.distance, corn: this.corn,
        stageIndex: this.stageIndex, best: this.best,
      }, this.endButtons);
    }
    ctx.restore();
  }
}
