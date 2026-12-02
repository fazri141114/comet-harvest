// Comet Harvest — tuning constants. One place for every number the game
// balances on, so a wave, a speed or a score value changes here and nowhere else.
export const FIELD = { width: 1280, height: 720 };
export const SHIP = {
  width: 84,
  height: 26,
  y: 648,
  speed: 620,
  dashSpeed: 1500,
  dashTime: 0.35,
  dashCooldown: 2.5,
  maxLives: 5,
  startLives: 3,
};
export const FALL = {
  shardSpeed: 190,
  rockSpeed: 230,
  cometSpeed: 320,
  speedPerWave: 16,
  spawnInterval: 0.45,
  spawnPerWave: -0.03,
  minSpawnInterval: 0.2,
  rockChance: 0.34,
  rockChancePerWave: 0.012,
  cometChance: 0.05,
};
export const SCORE = {
  shard: 10,
  comet: 50,
  dashRock: 25,
  waveBonus: 100,
  comboStep: 5,
  maxCombo: 8,
};
export const WAVE = { seconds: 30, stormEvery: 5, stormSeconds: 12 };
export const STEP = 1 / 60;
