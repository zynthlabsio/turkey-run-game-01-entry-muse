// Gobble Dash — the HUD and the screens: title, pause, caught, escaped.
// Buttons are hit-tested rectangles so keyboard and mouse both work.
import { VIEW_W, VIEW_H, STAGES, ESCAPE_DISTANCE } from './config.js';

export function makeButton(x, y, w, h, label) {
  return { x, y, w, h, label, hover: false };
}

export function buttonHit(btn, px, py) {
  return px >= btn.x && px <= btn.x + btn.w && py >= btn.y && py <= btn.y + btn.h;
}

export class Hud {
  drawBar(ctx, state) {
    // Top bar: score, distance, lives, stage — the judge's HUD.
    ctx.save();
    ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
    ctx.beginPath();
    ctx.roundRect(0, 0, VIEW_W, 64, 12);
    ctx.fill();
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 20, 34);

    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    const dist = Math.min(ESCAPE_DISTANCE, Math.floor(state.distance));
    ctx.fillText(`DISTANCE ${dist}m / ${ESCAPE_DISTANCE}m`, VIEW_W / 2, 34);

    // Lives as hearts.
    for (let i = 0; i < 3; i++) {
      const hx = VIEW_W - 190 + i * 34;
      this.drawHeart(ctx, hx, 32, i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)');
    }

    // Stage chip.
    ctx.fillStyle = '#f4d35e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(STAGES[state.stageIndex].name, VIEW_W - 20, 52);

    // Farmer proximity: the red bar that says how close dinner is.
    const gapFrac = Math.max(0, Math.min(1, state.farmerGap / 340));
    const bw = 220, bx = 20, by = VIEW_H - 34;
    ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx - 8, by - 8, bw + 86, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', bx, by + 7);
    ctx.fillStyle = '#3d2b1f';
    ctx.fillRect(bx + 66, by, bw, 14);
    const danger = 1 - gapFrac;
    ctx.fillStyle = danger > 0.66 ? '#e63946' : danger > 0.33 ? '#f4a259' : '#7fb069';
    ctx.fillRect(bx + 66, by, bw * gapFrac, 14);
    if (danger > 0.66) {
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", bx + 66 + bw + 12, by + 7);
    }
    ctx.restore();
  }

  drawHeart(ctx, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-12, -4, -6, -12, 0, -5);
    ctx.bezierCurveTo(6, -12, 12, -4, 0, 8);
    ctx.fill();
    ctx.restore();
  }

  drawTitle(ctx, buttons, best) {
    ctx.save();
    // Warm autumn backdrop with a big farm scene silhouette.
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    sky.addColorStop(0, '#f4845f');
    sky.addColorStop(0.6, '#f7b267');
    sky.addColorStop(1, '#8a5a2b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1080, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
    for (const [cx, cy] of [[220, 120], [520, 80], [820, 140]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, cy + 8, 46, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rolling hills and a barn silhouette.
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.arc(200, VIEW_H + 40, 320, Math.PI, 0);
    ctx.arc(1050, VIEW_H + 60, 380, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#a34a28';
    ctx.fillRect(880, 470, 190, 150);
    ctx.beginPath();
    ctx.moveTo(860, 470); ctx.lineTo(975, 400); ctx.lineTo(1090, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARN', 975, 560);

    // Title.
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2 + 4, 208);
    ctx.fillStyle = '#fff8e7';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 204);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('— The Great Turkey Escape —', VIEW_W / 2, 258);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 300);
    ctx.fillText('Run 1,500 metres to the forest — dodge the oven, duck the carving knife,', VIEW_W / 2, 330);
    ctx.fillText('and do NOT become dinner.', VIEW_W / 2, 360);

    // Controls card.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - 330, 396, 660, 96, 12);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('SPACE / CLICK — jump      ↓ / S — slide under the knife', VIEW_W / 2, 428);
    ctx.fillText('SHIFT or HOLD CLICK — dash      P — pause      M — sound', VIEW_W / 2, 458);
    ctx.fillText('Corn +25  •  Golden feather = speed + safety  •  3 lives', VIEW_W / 2, 482);

    // Buttons.
    for (const b of buttons) this.drawButton(ctx, b);
    if (best > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(`BEST SCORE: ${Math.floor(best)}`, VIEW_W / 2, 660);
    }
    ctx.restore();
  }

  drawButton(ctx, b) {
    ctx.save();
    ctx.fillStyle = b.hover ? '#ffd166' : '#f4a259';
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b1a0e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.restore();
  }

  drawPause(ctx, buttons) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 10, 5, 0.65)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, 300);
    ctx.font = '22px Georgia, serif';
    ctx.fillText('The farmer waits. He is patient. He is also hungry.', VIEW_W / 2, 350);
    for (const b of buttons) this.drawButton(ctx, b);
    ctx.restore();
  }

  drawEnd(ctx, state, buttons) {
    ctx.save();
    ctx.fillStyle = state.escaped ? 'rgba(20, 60, 30, 0.72)' : 'rgba(60, 10, 10, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 78px Georgia, serif';
    ctx.fillText(state.escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 220);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(
      state.escaped
        ? 'Gus slips through the forest gate. Thanksgiving is cancelled — for him.'
        : 'Barnaby grabs Gus by the tail feathers. The oven was already hot.',
      VIEW_W / 2, 280,
    );
    ctx.fillStyle = '#fff8e7';
    ctx.font = '26px Georgia, serif';
    ctx.fillText(`SCORE ${Math.floor(state.score)}    •    DISTANCE ${Math.floor(state.distance)}m`, VIEW_W / 2, 350);
    ctx.fillText(`CORN ${state.corn}    •    ${STAGES[state.stageIndex].name}`, VIEW_W / 2, 392);
    if (state.best > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(`BEST SCORE: ${Math.floor(state.best)}`, VIEW_W / 2, 432);
    }
    for (const b of buttons) this.drawButton(ctx, b);
    ctx.fillStyle = 'rgba(255, 248, 231, 0.8)';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Press R or click RUN AGAIN to escape once more', VIEW_W / 2, 620);
    ctx.restore();
  }

  // A floating "+25" or "STAGE CLEAR!" that rises and fades.
  drawFloaters(ctx, floaters) {
    ctx.save();
    ctx.textAlign = 'center';
    for (const f of floaters) {
      ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
      ctx.fillStyle = f.color;
      ctx.font = `bold ${f.size}px Georgia, serif`;
      ctx.fillText(f.text, f.x, f.y - f.age * 46);
    }
    ctx.restore();
  }

  // "SPOTTED!" flash when the farmer gets dangerously close.
  drawSpotted(ctx, alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha * (0.5 + 0.5 * Math.sin(performance.now() / 120));
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', VIEW_W / 2, 150);
    ctx.restore();
  }
}
