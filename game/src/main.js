// Comet Harvest — the game loop. In a browser it runs the title screen, the
// game, pause and game over; with ?shot=title|play|storm|over it stages one
// screenshot scene and draws a single frame instead.
import { FIELD, STEP } from './config.js';
import { World, EVENT_OVER } from './world.js';
import { Renderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const world = new World(20261203);
const sounds = new SoundBank();
world.sounds = sounds;
const input = new Input(canvas);
input.onFirstGesture = () => sounds.ensure();

let best = 0;
try {
  best = Number(window.localStorage.getItem('comet-harvest-best') || 0) || 0;
} catch {
  best = 0;
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  best = Math.max(best, world.state.score);
  renderer.draw(world, staged.screen, best);
} else {
  let screen = SCREEN_TITLE;
  let paused = false;
  let last = performance.now();
  let acc = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    if (input.take('KeyP') && screen === SCREEN_PLAY) paused = !paused;
    if (input.take('KeyM')) sounds.toggleMute();
    if (paused) {
      renderer.draw(world, screen, best);
      return;
    }
    if (screen === SCREEN_TITLE) {
      world.step(dt, 0, null, false);
      if (input.take('Enter') || input.take('Space') || input.take('MouseClick')) {
        world.reset();
        world.state.best = best;
        screen = SCREEN_PLAY;
        input.clear();
      }
      renderer.draw(world, SCREEN_TITLE, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      if (input.take('KeyR') || input.take('Enter') || input.take('MouseClick')) {
        world.reset();
        world.state.best = best;
        screen = SCREEN_PLAY;
        input.clear();
      }
      renderer.draw(world, SCREEN_OVER, best);
      return;
    }
    const dash = input.take('Space');
    const steer = input.steer();
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      const events = world.step(STEP, steer, input.mouseX, dash);
      if (events & EVENT_OVER) {
        screen = SCREEN_OVER;
        best = Math.max(best, world.state.score);
        try {
          window.localStorage.setItem('comet-harvest-best', String(best));
        } catch {
          // Storage may be unavailable; the best score is garnish.
        }
        break;
      }
    }
    renderer.draw(world, SCREEN_PLAY, best);
  }
  requestAnimationFrame(frame);
}
