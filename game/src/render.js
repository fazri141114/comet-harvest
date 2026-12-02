// Comet Harvest — every pixel the player sees: the starfield, the ship, the
// falling shards and rocks, the particles, and the HUD with score on top,
// lives in a corner and the wave number, plus the title and game-over screens.
import { FIELD, SHIP } from './config.js';
import { KIND_COMET, KIND_ROCK, KIND_SHARD } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  drawBackground(world, time) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, '#070a1e');
    grad.addColorStop(0.6, '#0a1030');
    grad.addColorStop(1, '#120a2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of world.stars) {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#cfe4ff';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // A faint horizon glow the ship flies above.
    const glow = ctx.createLinearGradient(0, FIELD.height - 140, 0, FIELD.height);
    glow.addColorStop(0, 'rgba(90, 120, 255, 0)');
    glow.addColorStop(1, 'rgba(90, 120, 255, 0.16)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, FIELD.height - 140, FIELD.width, 140);
    void time;
  }

  drawShip(world) {
    const ctx = this.ctx;
    const s = world.state;
    const cx = s.shipX + SHIP.width / 2;
    const cy = s.shipY + SHIP.height / 2;
    const dashing = s.dashIn > 0;
    ctx.save();
    if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * s.shake, (Math.random() - 0.5) * 10 * s.shake);
    // Engine flame.
    const flame = 16 + Math.sin(s.time * 22) * 6 + (dashing ? 26 : 0);
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 12);
    ctx.lineTo(cx, cy + 12 + flame);
    ctx.lineTo(cx + 12, cy + 12);
    ctx.closePath();
    ctx.fillStyle = dashing ? '#ffe9a3' : '#ff9d3c';
    ctx.fill();
    // Hull: a swept comet-ship with a glowing rim.
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx + SHIP.width / 2, cy + 12);
    ctx.lineTo(cx + 14, cy + 12);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx - 14, cy + 12);
    ctx.lineTo(cx - SHIP.width / 2, cy + 12);
    ctx.closePath();
    const hull = ctx.createLinearGradient(cx, cy - 16, cx, cy + 12);
    hull.addColorStop(0, '#bdf3ff');
    hull.addColorStop(0.55, '#4aa8ff');
    hull.addColorStop(1, '#2b4fd8');
    ctx.fillStyle = hull;
    ctx.fill();
    ctx.strokeStyle = dashing ? '#fff3c4' : '#7ee7ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Cockpit.
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#eafcff';
    ctx.fill();
    // Dash cooldown bar under the ship.
    const cd = Math.max(0, s.dashCooldown) / 2.5;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(cx - 30, cy + 26, 60, 5);
    ctx.fillStyle = cd <= 0 ? '#7dffb0' : '#ffd75e';
    ctx.fillRect(cx - 30, cy + 26, 60 * (1 - cd), 5);
    ctx.restore();
  }

  drawItems(world) {
    const ctx = this.ctx;
    for (const item of world.items) {
      if (!item.active) continue;
      const cx = item.x + item.size / 2;
      const cy = item.y + item.size / 2;
      ctx.save();
      ctx.translate(cx, cy);
      if (item.kind === KIND_ROCK) {
        ctx.rotate(item.angle * 0.4);
        ctx.beginPath();
        const r = item.size / 2;
        for (let i = 0; i < 7; i += 1) {
          const a = (i / 7) * Math.PI * 2;
          const rad = r * (0.72 + ((i * 37) % 10) / 28);
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.strokeStyle = '#ff8a7a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.arc(-r * 0.25, -r * 0.25, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === KIND_COMET) {
        ctx.rotate(item.angle);
        ctx.shadowColor = '#ffe9a3';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#ffe9a3';
        ctx.beginPath();
        ctx.arc(0, 0, item.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff6d8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-item.size * 1.4, item.size * 0.5);
        ctx.lineTo(-item.size * 0.3, 0);
        ctx.moveTo(-item.size * 1.1, -item.size * 0.4);
        ctx.lineTo(-item.size * 0.2, -item.size * 0.15);
        ctx.stroke();
      } else {
        ctx.rotate(item.angle);
        ctx.shadowColor = item.color;
        ctx.shadowBlur = 12;
        const r = item.size / 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i += 1) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? r : r * 0.4;
          const x = Math.cos(a) * rad;
          const y = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  drawHud(world) {
    const ctx = this.ctx;
    const s = world.state;
    ctx.fillStyle = 'rgba(4, 8, 24, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = '#8fa8ff';
    ctx.font = '700 15px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`WAVE ${s.wave}${s.storm > 0 ? '  —  METEOR STORM!' : ''}`, 24, 40);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 30px Verdana, sans-serif';
    ctx.fillText(`${s.score}`, FIELD.width / 2, 42);
    ctx.fillStyle = '#8fa8ff';
    ctx.font = '700 13px Verdana, sans-serif';
    ctx.fillText('SCORE', FIELD.width / 2, 20);
    ctx.textAlign = 'right';
    for (let i = 0; i < SHIP.maxLives; i += 1) {
      const x = FIELD.width - 30 - i * 34;
      ctx.fillStyle = i < s.lives ? '#ff5e7a' : 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(x, 46);
      ctx.bezierCurveTo(x - 12, 34, x - 22, 44, x, 56);
      ctx.bezierCurveTo(x + 22, 44, x + 12, 34, x, 46);
      ctx.fill();
    }
    ctx.fillStyle = '#8fa8ff';
    ctx.font = '700 13px Verdana, sans-serif';
    ctx.fillText('LIVES', FIELD.width - 30 - SHIP.maxLives * 34 - 12, 40);
    if (s.combo >= 2) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffd75e';
      ctx.font = '700 20px Verdana, sans-serif';
      ctx.fillText(`COMBO x${(1 + Math.min(8, s.combo) * 0.25).toFixed(2)}  (${s.combo})`, 24, 92);
    }
    if (s.flashIn > 0 && s.flash) {
      ctx.globalAlpha = Math.min(1, s.flashIn);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe9a3';
      ctx.font = '700 44px Verdana, sans-serif';
      ctx.fillText(s.flash, FIELD.width / 2, 190);
      ctx.globalAlpha = 1;
    }
  }

  drawTitle(world, best) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(4, 8, 24, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7ee7ff';
    ctx.font = '700 26px Verdana, sans-serif';
    ctx.fillText('A NEON STARFALL ARCADE', FIELD.width / 2, 168);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 92px Verdana, sans-serif';
    ctx.fillText('COMET', FIELD.width / 2, 268);
    ctx.fillStyle = '#ffd75e';
    ctx.fillText('HARVEST', FIELD.width / 2, 360);
    ctx.fillStyle = '#cfe4ff';
    ctx.font = '400 21px Verdana, sans-serif';
    ctx.fillText('Catch falling star shards. Dodge the void rocks. Dash through them for bonus points.', FIELD.width / 2, 420);
    ctx.fillText('Golden comets are worth 50 — and restore a life.', FIELD.width / 2, 452);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px Verdana, sans-serif';
    const blink = Math.sin(world.state.time * 4) > -0.2;
    if (blink) ctx.fillText('PRESS ENTER OR CLICK TO PLAY', FIELD.width / 2, 528);
    ctx.fillStyle = '#8fa8ff';
    ctx.font = '400 18px Verdana, sans-serif';
    ctx.fillText('← → or A / D or mouse to steer   •   SPACE to dash   •   P pause   •   M mute', FIELD.width / 2, 580);
    if (best > 0) {
      ctx.fillStyle = '#ffd75e';
      ctx.font = '700 20px Verdana, sans-serif';
      ctx.fillText(`BEST SCORE  ${best}`, FIELD.width / 2, 628);
    }
  }

  drawGameOver(world) {
    const ctx = this.ctx;
    const s = world.state;
    ctx.fillStyle = 'rgba(10, 4, 16, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5e7a';
    ctx.font = '700 72px Verdana, sans-serif';
    ctx.fillText('GAME OVER', FIELD.width / 2, 218);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px Verdana, sans-serif';
    ctx.fillText('FINAL SCORE', FIELD.width / 2, 292);
    ctx.fillStyle = '#ffd75e';
    ctx.font = '700 84px Verdana, sans-serif';
    ctx.fillText(`${s.score}`, FIELD.width / 2, 386);
    ctx.fillStyle = '#cfe4ff';
    ctx.font = '400 22px Verdana, sans-serif';
    ctx.fillText(`Wave ${s.wave}   •   ${s.caught} shards caught   •   Best combo x${s.maxCombo}   •   ${s.dashed} rocks dashed`, FIELD.width / 2, 448);
    if (s.score >= s.best && s.score > 0) {
      ctx.fillStyle = '#7dffb0';
      ctx.font = '700 24px Verdana, sans-serif';
      ctx.fillText('★ NEW BEST SCORE ★', FIELD.width / 2, 500);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px Verdana, sans-serif';
    const blink = Math.sin(s.time * 4) > -0.2;
    if (blink) ctx.fillText('PRESS R TO PLAY AGAIN', FIELD.width / 2, 566);
  }

  draw(world, screen, best) {
    const ctx = this.ctx;
    ctx.save();
    this.drawBackground(world, world.state.time);
    this.drawItems(world);
    if (screen !== SCREEN_TITLE) this.drawShip(world);
    if (screen === SCREEN_PLAY) this.drawHud(world);
    if (screen === SCREEN_TITLE) {
      this.drawHud(world);
      this.drawTitle(world, best);
    }
    if (screen === SCREEN_OVER) {
      this.drawHud(world);
      this.drawGameOver(world);
    }
    ctx.restore();
  }
}
