# Comet Harvest — a neon starfall arcade

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/fazri141114/comet-harvest/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/fazri141114/comet-harvest/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Pilot a comet-ship through a neon starfall: catch falling star shards, dodge
the void rocks, dash straight through them for bonus points, and chase the
golden comets — worth 50 points and a restored life. Every 30 seconds a new
wave falls faster, and every fifth wave is a meteor storm.

## How to play

- **← →** or **A / D** or the mouse to steer
- **SPACE** to dash (briefly invulnerable, smashes rocks for +25)
- **P** pause, **M** mute, **R** restart after game over

Score sits at the top, lives in the top-right corner, the wave number
top-left, and game over shows the final score with the run's stats.

## Run it

Open `game/index.html` in desktop Chrome, or serve the folder:

```sh
npx serve game
```

No build step, no network requests, no third-party code — plain ES modules
and canvas, with sounds synthesised by WebAudio.

## Entry

Built for make.fun's [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000)
bounty (`best-arcade-game-20261201-2000`). `main.ts` hands the game in with
the kit's vendored `vendor/makefun-game.ts` library.
