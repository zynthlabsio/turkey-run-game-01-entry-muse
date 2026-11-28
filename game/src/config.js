// Gobble Dash — tuning constants. One place holds every number the
// designers tune: speeds, distances, spawn rates and stage boundaries.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;

export const STAGES = [
  { name: 'THE FARMYARD', from: 0,    to: 500,  sky: '#f7b267', skyTop: '#f4845f', ground: '#8a5a2b', grass: '#7fb069' },
  { name: 'THE BARN',     from: 500,  to: 1000, sky: '#e07a5f', skyTop: '#8d5a7a', ground: '#6b4423', grass: '#a9713f' },
  { name: 'THE KITCHEN',  from: 1000, to: 1500, sky: '#f4d35e', skyTop: '#ee964b', ground: '#5d4037', grass: '#c97b4a' },
];

export const ESCAPE_DISTANCE = 1500; // metres to the forest gate
export const START_LIVES = 3;
export const START_GAP = 220; // px between turkey and farmer at start
export const CATCH_GAP = 4; // px — the farmer's hand closes on the turkey

export const PLAYER = {
  x: 300,
  w: 78,
  h: 84,
  jumpVelocity: -1180,
  gravity: 3200,
  slideTime: 0.55,
  dashMultiplier: 1.45,
};

export const FARMER = {
  baseSpeed: 218, // world px/s the farmer covers when the turkey dawdles
  catchUpPerHit: 70, // px the farmer gains each time the turkey is hurt
  fallBackPerCorn: 6, // px the farmer loses per corn cob eaten
  tauntEvery: 7, // seconds between the farmer's shouts
};

export const WORLD = {
  baseSpeed: 330, // world px/s at the start of a run
  maxSpeed: 620, // world px/s near the forest gate
  metresPerPixel: 0.045, // distance score per world pixel
  cornScore: 25,
  stageBonus: 250,
};

export const SPAWN = {
  minGap: 320, // px between obstacle groups, shrinks with difficulty
  maxGap: 620,
  cornChance: 0.55, // chance an obstacle gap also holds a corn cob
  featherChance: 0.08, // chance of a golden feather power-up
};

export const DIFFICULTY = {
  // Difficulty ramps with distance: 0 at the farm gate, 1 at the forest.
  speedAt(distance) {
    const t = Math.min(1, distance / ESCAPE_DISTANCE);
    return WORLD.baseSpeed + (WORLD.maxSpeed - WORLD.baseSpeed) * t;
  },
  gapAt(distance) {
    const t = Math.min(1, distance / ESCAPE_DISTANCE);
    return SPAWN.maxGap - (SPAWN.maxGap - SPAWN.minGap) * t;
  },
  // How many obstacles a group holds: 1 early, up to 3 near the kitchen.
  groupSizeAt(distance) {
    const t = Math.min(1, distance / ESCAPE_DISTANCE);
    return 1 + Math.floor(t * 2.999);
  },
};
