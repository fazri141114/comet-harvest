// Comet Harvest — staged screenshot scenes behind ?shot=title|play|storm|over.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot, so the frame is what a
// short real game looks like and the same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER, KIND_ROCK } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 24;
const STORM_SECONDS = 9;
const OVER_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];

/** Seconds until moving in `direction` runs the ship into a rock; Infinity if never. */
function timeToHit(state, items, direction, horizon) {
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - 84, Math.max(0, state.shipX + direction * 620 * t));
    for (const item of items) {
      if (!item.active || item.kind !== KIND_ROCK) continue;
      const y = item.y + item.speed * t;
      if (y + item.size > state.shipY - 8 && y < state.shipY + 26 && item.x < x + 90 && item.x + item.size > x - 6) return t;
    }
  }
  return Infinity;
}

/** Steer toward the lowest shard among the safe directions; else the safest one. */
function autopilot(world, horizon) {
  const s = world.state;
  let shard = null;
  for (const item of world.items) {
    if (item.active && item.kind !== KIND_ROCK && (shard === null || item.y > shard.y)) shard = item;
  }
  const target = shard === null ? FIELD.width / 2 : shard.x + shard.size / 2;
  const centre = s.shipX + 42;
  const wanted = target > centre + 10 ? 1 : target < centre - 10 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToHit(s, world.items, wanted, horizon);
  for (const dir of DIRECTIONS) {
    if (bestTime === Infinity) break;
    const time = timeToHit(s, world.items, dir, horizon);
    if (time > bestTime) {
      bestTime = time;
      best = dir;
    }
  }
  return best;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * `title` idles on the title screen, `play` is mid-game, `storm` is a wave-5
 * meteor storm, `over` plays badly on purpose until the ship is destroyed.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'title') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, 0, null, false);
    return { screen: SCREEN_TITLE };
  }
  if (name === 'over') {
    for (let i = 0; i < OVER_LIMIT_SECONDS / STEP; i += 1) {
      // A careless pilot: stand still and never dash, so the rocks find the ship.
      if (world.step(STEP, 0, null, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER };
  }
  const seconds = name === 'storm' ? STORM_SECONDS : PLAY_SECONDS;
  // Fast-forward the clock so the storm scene really is wave 5.
  if (name === 'storm') {
    world.state.wave = 4;
    world.state.waveTime = 29.2;
  }
  for (let i = 0; i < seconds / STEP; i += 1) {
    if (world.step(STEP, autopilot(world, 0.7), null, false) & EVENT_OVER) break;
  }
  return { screen: SCREEN_PLAY };
}
