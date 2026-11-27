// The screenshot scenes behind ?scene=title|play|end. The title scene lets the farm scroll
// behind the panel; the play scene is a frozen mid-run moment staged by hand — the turkey
// mid-jump over an oven, a knife falling ahead, corn on the jump arc, three lives kept and
// the farmer still far behind — so the frame is what a good run really looks like and the
// same seed always gives the same frame; the end scene stages the escape itself — 1000 m
// reached, farmer left behind, score on the board.
import { CORN, FIELD, KNIFE, OVEN, STEP, TURKEY } from './config.js';
import { KIND_KNIFE, KIND_OVEN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
/** Example scores the staged scenes show. */
const EXAMPLE_BEST = 1230;
const EXAMPLE_ESCAPE_SCORE = 1450;

/**
 * The frozen mid-run moment the play scene shows: the turkey is mid-jump over an
 * oven at 240 m with 350 points and all three lives, the farmer still a full gap
 * behind. Nothing here advances, so the frame is identical however long the
 * screenshot takes — the old autopilot used to get caught before the shutter,
 * which is why this scene showed the game-over panel instead of live action.
 */
const STAGED_DISTANCE = 240;
const STAGED_SCORE = 350;
/** How high above the ground the turkey hangs, mid-jump over the oven (its jump
 * peaks near 250 px, so 120 px reads clearly as rising over the obstacle). */
const STAGED_JUMP_HEIGHT = 120;

/**
 * Set `world` to the named scene (title, play, end or caught; any other name is title) and
 * return the screen to draw over it, the outcome, and the best score to show.
 */
export function stageScene(name, world) {
  world.reset();
  if (name === 'play') {
    // Frozen, never simulated: the turkey hangs mid-jump over the oven under it,
    // a knife is falling ahead, a golden cob rides the jump arc and a plain cob
    // sits low further on, a second oven waits in the distance. Reset already
    // leaves 3 lives and the farmer a full startGap behind, so the HUD shows
    // SKOR 350, 240 m / 1000 m, three full hearts and an empty farmer meter.
    const turkey = world.state.turkey;
    turkey.y = FIELD.groundY - TURKEY.height - STAGED_JUMP_HEIGHT;
    turkey.vy = 0;
    turkey.grounded = false;
    turkey.runPhase = 2;
    world.state.distance = STAGED_DISTANCE;
    world.state.score = STAGED_SCORE;
    const oven = world.state.obstacles[0];
    oven.active = true;
    oven.kind = KIND_OVEN;
    oven.width = OVEN.width;
    oven.height = OVEN.height;
    oven.x = 300;
    oven.y = FIELD.groundY - OVEN.height;
    oven.vy = 0;
    oven.stuck = 0;
    oven.scored = false;
    const knife = world.state.obstacles[1];
    knife.active = true;
    knife.kind = KIND_KNIFE;
    knife.width = KNIFE.width;
    knife.height = KNIFE.height;
    knife.x = 640;
    knife.y = 180;
    knife.vy = KNIFE.fallSpeed;
    knife.stuck = 0;
    knife.scored = false;
    const farOven = world.state.obstacles[2];
    farOven.active = true;
    farOven.kind = KIND_OVEN;
    farOven.width = OVEN.width;
    farOven.height = OVEN.height;
    farOven.x = 980;
    farOven.y = FIELD.groundY - OVEN.height;
    farOven.vy = 0;
    farOven.stuck = 0;
    farOven.scored = false;
    const golden = world.state.corns[0];
    golden.active = true;
    golden.golden = true;
    golden.size = CORN.size + 8;
    golden.x = 520;
    golden.y = FIELD.groundY - 190;
    const plain = world.state.corns[1];
    plain.active = true;
    plain.golden = false;
    plain.size = CORN.size;
    plain.x = 760;
    plain.y = FIELD.groundY - 44;
    return { screen: SCREEN_PLAY, outcome: null, best: EXAMPLE_BEST };
  }
  if (name === 'end' || name === 'caught') {
    if (name === 'end') {
      // The escape, staged: full distance, a proud score, three lives kept.
      world.state.distance = 1000;
      world.state.score = EXAMPLE_ESCAPE_SCORE;
      world.state.lives = 3;
      world.state.outcome = 'escaped';
      for (let index = 0; index < Math.floor(2 / STEP); index += 1) {
        world.step(STEP, false, false, true);
      }
      world.state.distance = 1000;
      world.state.score = EXAMPLE_ESCAPE_SCORE;
      world.state.outcome = 'escaped';
      return { screen: SCREEN_OVER, outcome: 'escaped', best: EXAMPLE_ESCAPE_SCORE };
    }
    world.state.distance = 640;
    world.state.score = 820;
    world.state.lives = 0;
    world.state.farmerGap = 40;
    world.state.outcome = 'caught';
    return { screen: SCREEN_OVER, outcome: 'caught', best: EXAMPLE_BEST };
  }
  for (let index = 0; index < Math.floor(TITLE_SECONDS / STEP); index += 1) {
    world.step(STEP, false, false, true);
  }
  return { screen: SCREEN_TITLE, outcome: null, best: EXAMPLE_BEST };
}
