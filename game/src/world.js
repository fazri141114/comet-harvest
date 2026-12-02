// Comet Harvest — the world: ship, falling shards, rocks and golden comets,
// waves, combo scoring, dash, lives, and the storm. Pure rules, no drawing.
import { FIELD, SHIP, FALL, SCORE, WAVE, STEP } from './config.js';
import { makeRng, range, pick } from './random.js';

export const KIND_SHARD = 'shard';
export const KIND_ROCK = 'rock';
export const KIND_COMET = 'comet';
export const EVENT_OVER = 1;
export const EVENT_WAVE = 2;
export const EVENT_STORM = 4;

const SHARD_COLORS = ['#ffd75e', '#7ee7ff', '#ff9de2', '#a5ff7a'];
const ROCK_COLORS = ['#b0563a', '#8a4a5a', '#6e5a7a'];

export class World {
  constructor(seed = 20261203) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.sounds = null;
    this.reset();
  }

  reset() {
    this.rng = makeRng(this.seed);
    this.state = {
      score: 0,
      best: 0,
      lives: SHIP.startLives,
      wave: 1,
      combo: 0,
      maxCombo: 0,
      caught: 0,
      dashed: 0,
      time: 0,
      waveTime: 0,
      storm: 0,
      stormCooldown: 0,
      spawnIn: 0.4,
      shipX: FIELD.width / 2 - SHIP.width / 2,
      shipY: SHIP.y,
      dashIn: 0,
      dashCooldown: 0,
      dashDir: 0,
      shake: 0,
      flash: '',
      flashIn: 0,
      over: false,
    };
    this.items = [];
    this.particles = [];
    this.stars = [];
    for (let i = 0; i < 110; i += 1) {
      this.stars.push({
        x: this.rng() * FIELD.width,
        y: this.rng() * FIELD.height,
        size: range(this.rng, 0.6, 2.2),
        twinkle: range(this.rng, 0, Math.PI * 2),
      });
    }
  }

  get waveSpeed() {
    return 1 + (this.state.wave - 1) * 0.09;
  }

  get spawnInterval() {
    const base = FALL.spawnInterval + (this.state.wave - 1) * FALL.spawnPerWave;
    return Math.max(FALL.minSpawnInterval, base) * (this.state.storm > 0 ? 0.55 : 1);
  }

  get rockChance() {
    const chance = FALL.rockChance + (this.state.wave - 1) * FALL.rockChancePerWave;
    return Math.min(0.55, chance) * (this.state.storm > 0 ? 1.4 : 1);
  }

  spawnItem(bonus = false) {
    const roll = this.rng();
    const storm = this.state.storm > 0;
    let kind = KIND_SHARD;
    if (roll < FALL.cometChance) kind = KIND_COMET;
    else if (roll < FALL.cometChance + this.rockChance) kind = KIND_ROCK;
    const speedBase = kind === KIND_ROCK ? FALL.rockSpeed : kind === KIND_COMET ? FALL.cometSpeed : FALL.shardSpeed;
    const speed = (speedBase + (this.state.wave - 1) * FALL.speedPerWave) * this.waveSpeed * range(this.rng, 0.9, 1.15);
    const size = kind === KIND_ROCK ? range(this.rng, 26, 46) : kind === KIND_COMET ? 30 : range(this.rng, 16, 24);
    this.items.push({
      kind,
      x: range(this.rng, 20, FIELD.width - 20 - size),
      y: -size - range(this.rng, 0, 60),
      size,
      speed,
      drift: range(this.rng, -28, 28),
      spin: range(this.rng, -1.6, 1.6),
      angle: range(this.rng, 0, Math.PI * 2),
      color: kind === KIND_ROCK ? pick(this.rng, ROCK_COLORS) : kind === KIND_COMET ? '#ffe9a3' : pick(this.rng, SHARD_COLORS),
      active: true,
      caught: false,
    });
    if (storm && !bonus && this.rng() < 0.8) this.spawnItem(true);
  }

  burst(x, y, color, count, power) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.rng() * Math.PI * 2;
      const speed = range(this.rng, 40, power);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: range(this.rng, 0.3, 0.7),
        maxLife: 0.7,
        size: range(this.rng, 2, 5),
        color,
      });
    }
  }

  startDash(direction) {
    const s = this.state;
    if (s.dashCooldown > 0 || s.dashIn > 0 || s.over) return false;
    s.dashIn = SHIP.dashTime;
    s.dashCooldown = SHIP.dashCooldown;
    s.dashDir = direction !== 0 ? direction : (this.rng() < 0.5 ? -1 : 1);
    if (this.sounds) this.sounds.dash();
    return true;
  }

  /** Advance the world one step. `steer` is -1/0/1, `mouseX` steers by pointer. */
  step(dt, steer, mouseX, dash) {
    const s = this.state;
    if (s.over) return 0;
    let events = 0;
    s.time += dt;
    s.waveTime += dt;
    if (s.storm > 0) s.storm -= dt;
    if (s.dashCooldown > 0) s.dashCooldown -= dt;
    if (s.flashIn > 0) s.flashIn -= dt;
    if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 3);

    // Wave clock: a new wave every WAVE.seconds, a meteor storm every 5th.
    if (s.waveTime >= WAVE.seconds) {
      s.waveTime -= WAVE.seconds;
      s.wave += 1;
      s.score += SCORE.waveBonus;
      s.flash = `WAVE ${s.wave}`;
      s.flashIn = 1.6;
      if (s.wave % WAVE.stormEvery === 0) {
        s.storm = WAVE.stormSeconds;
        s.flash = 'METEOR STORM!';
        events |= EVENT_STORM;
      } else {
        events |= EVENT_WAVE;
      }
      if (this.sounds) this.sounds.waveUp();
    }

    // Ship movement: keys win over the mouse; dash overrides both.
    if (dash) this.startDash(steer);
    if (s.dashIn > 0) {
      s.dashIn -= dt;
      s.shipX += s.dashDir * SHIP.dashSpeed * dt;
    } else if (steer !== 0) {
      s.shipX += steer * SHIP.speed * dt;
    } else if (mouseX !== null && mouseX !== undefined) {
      const target = mouseX - SHIP.width / 2;
      const diff = target - s.shipX;
      s.shipX += Math.max(-SHIP.speed * dt, Math.min(SHIP.speed * dt, diff));
    }
    s.shipX = Math.max(0, Math.min(FIELD.width - SHIP.width, s.shipX));

    // Spawning.
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) {
      this.spawnItem();
      s.spawnIn = this.spawnInterval * range(this.rng, 0.75, 1.25);
    }

    // Falling items, collisions with the ship's catch zone.
    const shipLeft = s.shipX - 6;
    const shipRight = s.shipX + SHIP.width + 6;
    const shipTop = s.shipY - 8;
    const shipBottom = s.shipY + SHIP.height;
    for (const item of this.items) {
      if (!item.active) continue;
      item.y += item.speed * dt;
      item.x += item.drift * dt;
      item.angle += item.spin * dt;
      if (item.x < 0 || item.x > FIELD.width - item.size) item.drift *= -1;
      const cx = item.x + item.size / 2;
      const cy = item.y + item.size / 2;
      const overlaps = cx > shipLeft && cx < shipRight && cy > shipTop && cy < shipBottom;
      if (overlaps) {
        if (item.kind === KIND_ROCK) {
          if (s.dashIn > 0) {
            item.active = false;
            s.score += SCORE.dashRock;
            s.dashed += 1;
            this.burst(cx, cy, '#ff7a5e', 14, 260);
          } else {
            item.active = false;
            s.lives -= 1;
            s.combo = 0;
            s.shake = 1;
            this.burst(cx, cy, '#ff5e5e', 22, 320);
            if (this.sounds) this.sounds.hitRock();
            if (s.lives <= 0) {
              s.over = true;
              s.best = Math.max(s.best, s.score);
              if (this.sounds) this.sounds.gameOver();
              return events | EVENT_OVER;
            }
          }
        } else {
          item.active = false;
          const mult = 1 + Math.min(SCORE.maxCombo, s.combo) * 0.25;
          const value = Math.round((item.kind === KIND_COMET ? SCORE.comet : SCORE.shard) * mult);
          s.score += value;
          s.combo += 1;
          s.maxCombo = Math.max(s.maxCombo, s.combo);
          s.caught += 1;
          this.burst(cx, cy, item.color, item.kind === KIND_COMET ? 26 : 10, 220);
          if (this.sounds) {
            if (item.kind === KIND_COMET) this.sounds.catchComet();
            else this.sounds.catchShard(s.combo);
          }
          if (item.kind === KIND_COMET && s.lives < SHIP.maxLives) s.lives += 1;
        }
      } else if (item.y > FIELD.height + 60) {
        item.active = false;
        if (item.kind === KIND_SHARD) s.combo = 0;
      }
    }
    this.items = this.items.filter((item) => item.active);

    // Particles.
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const star of this.stars) star.twinkle += dt * 2;
    return events;
  }
}

export { STEP };
