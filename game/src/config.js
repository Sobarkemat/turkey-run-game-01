// Turkey Run — Kabur dari Thanksgiving.
// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// The turkey runs right at a fixed x while the farm scrolls past it; distance is measured
// in metres and the run ends at the farmhouse kitchen, 1000 m away.

export const FIELD = { width: 1280, height: 720, groundY: 618 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How many world pixels one metre of running is worth. */
export const PX_PER_METRE = 40;

/** The finish line: reach this many metres and the turkey escapes Thanksgiving. */
export const FINISH_METRES = 1000;

export const TURKEY = {
  x: 220,
  width: 96,
  height: 84,
  duckHeight: 46,
  jumpVelocity: -1100,
  gravity: 2400,
  invulnerable: 1.6,
};

export const RUN = {
  startSpeed: 340,
  maxSpeed: 740,
  /** Extra px/s of speed for every 100 m already run. */
  speedPer100m: 16,
};

export const LIVES = 3;

/** The farmer starts this far behind the turkey; every hit lets him close in. */
export const FARMER = {
  startGap: 300,
  closePerHit: 95,
  catchGap: 46,
};

export const OVEN = {
  width: 72,
  height: 78,
  /** Ovens sit on the ground and must be jumped. */
  points: 5,
};

export const KNIFE = {
  width: 30,
  height: 96,
  /** A knife drops from the sky ahead of the turkey and sticks in the ground briefly. */
  fallSpeed: 900,
  stickSeconds: 1.1,
  points: 5,
};

export const CORN = {
  size: 30,
  points: 10,
  goldenPoints: 50,
  /** Chance a spawned corn cob is golden (worth more, placed on a riskier arc). */
  goldenChance: 0.18,
};

export const SPAWN = {
  firstGap: 1.25,
  intervalStart: 1.15,
  intervalEnd: 0.55,
  /** The share of spawns that are knives rather than ovens, growing with distance. */
  knifeShareStart: 0.25,
  knifeShareEnd: 0.5,
};

/** Seconds of play per difficulty stage; the farm changes look as the run goes on. */
export const STAGE = { metres: 320, max: 3 };

/** How many obstacles, pickups and particles can exist at once; pools are allocated at boot. */
export const POOL = { obstacles: 24, corn: 24, particles: 160, leaves: 46 };

export const PALETTE = {
  backdrop: '#2a1608',
  skyTop: ['#ff9a3d', '#ff7b2f', '#e85d3d'],
  skyMid: ['#ffc46b', '#ffb347', '#f78d4e'],
  sun: '#fff3c4',
  sunGlow: 'rgba(255, 214, 120, 0.55)',
  cloud: 'rgba(255, 226, 180, 0.85)',
  hillFar: '#7a4a22',
  hillNear: '#5d3416',
  ground: '#8a5a2b',
  groundTop: '#a9713a',
  grass: '#c98a3f',
  barn: '#a83226',
  barnRoof: '#6e1f16',
  barnTrim: '#f3e2c7',
  fence: '#6b4423',
  treeTrunk: '#4a2c14',
  treeLeaf: ['#d2691e', '#e8a33c', '#b84a1f'],
  cornStalk: '#7a9a3a',
  cornLeaf: '#5d7a2a',
  house: '#e8d9b0',
  houseRoof: '#7a3b2e',
  smoke: 'rgba(230, 220, 205, 0.7)',
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c96a2e'],
  turkeyHead: '#e8e2d5',
  turkeyBeak: '#e8a33c',
  wattle: '#e5534b',
  farmerShirt: '#3a6ea5',
  farmerOveralls: '#2e4a6b',
  farmerHat: '#d9b36a',
  farmerSkin: '#e8b98a',
  ovenBody: '#3c3c46',
  ovenDoor: '#23232c',
  ovenFire: ['#ffdf6b', '#ff9a3d', '#e5534b'],
  knifeBlade: '#dfe5ec',
  knifeEdge: '#ffffff',
  knifeHandle: '#7a4a26',
  cornYellow: '#f2c94c',
  cornHusk: '#7a9a3a',
  feather: ['#a0522d', '#d2691e', '#e8a33c'],
  leaf: ['#d2691e', '#e8a33c', '#b84a1f', '#f2c94c'],
  panel: 'rgba(43, 22, 8, 0.88)',
  panelEdge: '#e8a33c',
  text: '#fff6e6',
  muted: '#e8c98f',
  danger: '#ff5a4b',
  gold: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
