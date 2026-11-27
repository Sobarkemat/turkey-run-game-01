// The game's rules and state, with no drawing and no browser in it: the turkey's run, the
// scrolling farm, ovens and falling carving knives, corn to catch, the farmer closing in from
// behind, and the 1000 m finish line. step() advances one fixed step and returns what happened
// as bit flags, so the caller can react (sound, announcements) without the world knowing
// about screens or sound. Nothing here allocates after createWorld returns: every moving
// thing comes from a pool allocated once, at boot.
import {
  CORN, FARMER, FIELD, FINISH_METRES, KNIFE, LIVES, OVEN, POOL, PX_PER_METRE, RUN, SPAWN,
  STAGE, TURKEY,
} from './config.js';
import { randomPick } from './random.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';

export const EVENT_CORN = 1;
export const EVENT_GOLDEN = 2;
export const EVENT_HIT = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const turkey = {
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    grounded: true,
    ducking: false,
    runPhase: 0,
    invulnerable: 0,
    dustTimer: 0,
  };

  const obstacles = [];
  for (let index = 0; index < POOL.obstacles; index += 1) {
    obstacles.push({ active: false, kind: KIND_OVEN, x: 0, y: 0, width: 0, height: 0, vy: 0, stuck: 0, scored: false });
  }
  const corns = [];
  for (let index = 0; index < POOL.corn; index += 1) {
    corns.push({ active: false, golden: false, x: 0, y: 0, size: 0 });
  }
  const particles = [];
  for (let index = 0; index < POOL.particles; index += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 4, color: '#ffffff', kind: 'feather' });
  }
  const leaves = [];
  for (let index = 0; index < POOL.leaves; index += 1) {
    leaves.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, sway: 0, size: 10, color: '#d2691e', rot: 0 });
  }

  const state = {
    turkey, obstacles, corns, particles, leaves,
    score: 0, lives: LIVES, distance: 0, speed: RUN.startSpeed,
    farmerGap: FARMER.startGap, elapsed: 0, outcome: null,
    spawnTimer: SPAWN.firstGap, cornTimer: 1.0, leafTimer: 0,
  };

  function reset() {
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0;
    turkey.grounded = true;
    turkey.ducking = false;
    turkey.runPhase = 0;
    turkey.invulnerable = 0;
    for (const item of obstacles) item.active = false;
    for (const cob of corns) cob.active = false;
    for (const mote of particles) mote.active = false;
    for (const leaf of leaves) leaf.active = false;
    state.score = 0;
    state.lives = LIVES;
    state.distance = 0;
    state.speed = RUN.startSpeed;
    state.farmerGap = FARMER.startGap;
    state.elapsed = 0;
    state.outcome = null;
    state.spawnTimer = SPAWN.firstGap;
    state.cornTimer = 1.0;
    state.leafTimer = 0;
  }

  /** Which stretch of the farm the run has reached: 0 farmyard, 1 cornfield, 2 kitchen. */
  function currentStage() {
    return Math.min(STAGE.max - 1, Math.floor(state.distance / STAGE.metres));
  }

  function freeObstacle() {
    for (let index = 0; index < obstacles.length; index += 1) {
      if (!obstacles[index].active) return obstacles[index];
    }
    return null;
  }

  function freeCorn() {
    for (let index = 0; index < corns.length; index += 1) {
      if (!corns[index].active) return corns[index];
    }
    return null;
  }

  function freeParticle() {
    for (let index = 0; index < particles.length; index += 1) {
      if (!particles[index].active) return particles[index];
    }
    return null;
  }

  function freeLeaf() {
    for (let index = 0; index < leaves.length; index += 1) {
      if (!leaves[index].active) return leaves[index];
    }
    return null;
  }

  function burstFeathers() {
    const cx = TURKEY.x + TURKEY.width / 2;
    const cy = turkey.y + TURKEY.height / 2;
    for (let count = 0; count < 14; count += 1) {
      const mote = freeParticle();
      if (mote === null) return;
      mote.active = true;
      mote.kind = 'feather';
      mote.x = cx + (random() - 0.5) * 40;
      mote.y = cy + (random() - 0.5) * 30;
      mote.vx = (random() - 0.7) * 260;
      mote.vy = -random() * 320;
      mote.maxLife = 0.7 + random() * 0.5;
      mote.life = mote.maxLife;
      mote.size = 5 + random() * 6;
      mote.color = randomPick(random, ['#a0522d', '#d2691e', '#e8a33c']);
    }
  }

  function puffDust() {
    const mote = freeParticle();
    if (mote === null) return;
    mote.active = true;
    mote.kind = 'dust';
    mote.x = TURKEY.x + 8;
    mote.y = FIELD.groundY - 4;
    mote.vx = -60 - random() * 60;
    mote.vy = -20 - random() * 30;
    mote.maxLife = 0.45;
    mote.life = mote.maxLife;
    mote.size = 4 + random() * 5;
    mote.color = 'rgba(201, 138, 63, 0.7)';
  }

  function spawnObstacle() {
    const item = freeObstacle();
    if (item === null) return;
    const progress = Math.min(1, state.distance / FINISH_METRES);
    const knifeShare = SPAWN.knifeShareStart + (SPAWN.knifeShareEnd - SPAWN.knifeShareStart) * progress;
    item.active = true;
    item.scored = false;
    if (random() < knifeShare) {
      item.kind = KIND_KNIFE;
      item.width = KNIFE.width;
      item.height = KNIFE.height;
      item.x = TURKEY.x + 430 + random() * 300;
      item.y = -KNIFE.height;
      item.vy = KNIFE.fallSpeed;
      item.stuck = 0;
    } else {
      item.kind = KIND_OVEN;
      item.width = OVEN.width;
      item.height = OVEN.height;
      item.x = FIELD.width + 60;
      item.y = FIELD.groundY - OVEN.height;
      item.vy = 0;
      item.stuck = 0;
    }
  }

  function spawnCorn() {
    const cob = freeCorn();
    if (cob === null) return;
    cob.active = true;
    cob.golden = random() < CORN.goldenChance;
    cob.size = CORN.size + (cob.golden ? 8 : 0);
    cob.x = FIELD.width + 40 + random() * 120;
    // Golden corn rides the top of a jump arc; plain corn sits low enough to grab running.
    cob.y = cob.golden
      ? FIELD.groundY - 190 - random() * 30
      : FIELD.groundY - 44 - random() * 60;
  }

  function spawnLeaf() {
    const leaf = freeLeaf();
    if (leaf === null) return;
    leaf.active = true;
    leaf.x = random() * FIELD.width;
    leaf.y = -16;
    leaf.vx = -30 - random() * 40;
    leaf.vy = 40 + random() * 50;
    leaf.sway = random() * Math.PI * 2;
    leaf.size = 8 + random() * 9;
    leaf.rot = random() * Math.PI;
    leaf.color = randomPick(random, ['#d2691e', '#e8a33c', '#b84a1f', '#f2c94c']);
  }

  function spawnInterval() {
    const progress = Math.min(1, state.distance / FINISH_METRES);
    return SPAWN.intervalStart + (SPAWN.intervalEnd - SPAWN.intervalStart) * progress;
  }

  function turkeyBox() {
    const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    return { x: TURKEY.x + 8, y: turkey.y + (TURKEY.height - height), width: TURKEY.width - 16, height };
  }

  /**
   * One fixed step. `jump` is a one-shot press, `ducking` a held key. With `harmless` set
   * (the title screen's backdrop) the farm scrolls and the turkey runs, but nothing spawns
   * to hurt it and nothing scores.
   */
  function step(dt, jump, ducking, harmless) {
    let events = 0;
    state.elapsed += dt;

    state.speed = harmless
      ? RUN.startSpeed * 0.55
      : Math.min(RUN.maxSpeed, RUN.startSpeed + RUN.speedPer100m * Math.floor(state.distance / 100));
    state.distance += (state.speed * dt) / PX_PER_METRE;
    turkey.runPhase += (state.speed * dt) / 26;

    // The turkey's jump and landing. Ducking mid-air slams it down fast, so a jump's
    // landing can be timed around the next obstacle.
    turkey.ducking = ducking && turkey.grounded;
    if (jump && turkey.grounded && !turkey.ducking) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.grounded = false;
    }
    if (!turkey.grounded) {
      turkey.vy += TURKEY.gravity * dt;
      if (ducking) turkey.vy += TURKEY.gravity * 1.4 * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= FIELD.groundY - TURKEY.height) {
        turkey.y = FIELD.groundY - TURKEY.height;
        turkey.vy = 0;
        turkey.grounded = true;
      }
    }
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);

    // Dust puffs at its feet while it runs on the ground.
    turkey.dustTimer -= dt;
    if (turkey.grounded && turkey.dustTimer <= 0) {
      puffDust();
      turkey.dustTimer = 0.11;
    }

    // Falling leaves, always, in every screen.
    state.leafTimer -= dt;
    if (state.leafTimer <= 0) {
      spawnLeaf();
      state.leafTimer = 0.22;
    }

    if (!harmless) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnObstacle();
        state.spawnTimer += spawnInterval() * (0.85 + random() * 0.3);
      }
      state.cornTimer -= dt;
      if (state.cornTimer <= 0) {
        spawnCorn();
        state.cornTimer += 1.1 + random() * 1.3;
      }
    }

    // Obstacles scroll left; knives also fall until they stick in the ground.
    const box = turkeyBox();
    for (let index = 0; index < obstacles.length; index += 1) {
      const item = obstacles[index];
      if (!item.active) continue;
      item.x -= state.speed * dt;
      if (item.kind === KIND_KNIFE && item.vy > 0) {
        item.y += item.vy * dt;
        if (item.y >= FIELD.groundY - item.height) {
          item.y = FIELD.groundY - item.height;
          item.vy = 0;
          item.stuck = KNIFE.stickSeconds;
        }
      } else if (item.kind === KIND_KNIFE && item.stuck > 0) {
        item.stuck -= dt;
        if (item.stuck <= 0) item.active = false;
      }
      if (item.x + item.width < -80) {
        item.active = false;
        continue;
      }
      if (!item.scored && item.x + item.width < TURKEY.x) {
        item.scored = true;
        if (!harmless) state.score += item.kind === KIND_OVEN ? OVEN.points : KNIFE.points;
      }
      if (harmless || turkey.invulnerable > 0 || !overlaps(item, box)) continue;
      item.active = false;
      state.lives -= 1;
      state.farmerGap = Math.max(0, state.farmerGap - FARMER.closePerHit);
      turkey.invulnerable = TURKEY.invulnerable;
      burstFeathers();
      events |= EVENT_HIT;
      if (state.lives === 0 || state.farmerGap <= FARMER.catchGap) {
        state.outcome = 'caught';
        events |= EVENT_CAUGHT;
        return events;
      }
    }

    // Corn scrolls left; grabbing one scores.
    for (let index = 0; index < corns.length; index += 1) {
      const cob = corns[index];
      if (!cob.active) continue;
      cob.x -= state.speed * dt;
      if (cob.x + cob.size < -40) {
        cob.active = false;
        continue;
      }
      if (harmless) continue;
      if (overlaps({ x: cob.x, y: cob.y, width: cob.size, height: cob.size }, box)) {
        cob.active = false;
        state.score += cob.golden ? CORN.goldenPoints : CORN.points;
        events |= cob.golden ? EVENT_GOLDEN : EVENT_CORN;
      }
    }

    // Feathers flutter down, dust drifts away.
    for (let index = 0; index < particles.length; index += 1) {
      const mote = particles[index];
      if (!mote.active) continue;
      mote.life -= dt;
      if (mote.life <= 0) {
        mote.active = false;
        continue;
      }
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
      if (mote.kind === 'feather') mote.vy += 500 * dt;
    }

    // Leaves tumble down and sway side to side.
    for (let index = 0; index < leaves.length; index += 1) {
      const leaf = leaves[index];
      if (!leaf.active) continue;
      leaf.sway += dt * 2.4;
      leaf.x += (leaf.vx + Math.sin(leaf.sway) * 34) * dt;
      leaf.y += leaf.vy * dt;
      leaf.rot += dt * 1.6;
      if (leaf.y > FIELD.height + 20 || leaf.x < -30) leaf.active = false;
    }

    if (!harmless && state.distance >= FINISH_METRES) {
      state.distance = FINISH_METRES;
      state.outcome = 'escaped';
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step, currentStage };
}
