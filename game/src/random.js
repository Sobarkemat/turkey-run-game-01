// A small seeded random number generator (xorshift32): the same seed gives the same game,
// which is what makes the screenshot scenes repeatable. The state is one 32-bit word; every
// call scrambles it with three shifts and xors, then returns the top bits as a 0..1 fraction.

export function createRandom(seed) {
  let state = (seed | 0) || 0x9e3779b9;
  if (state === 0) state = 0x2545f491;
  return function random() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/** Pick an integer in [min, max] from a random function. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** Pick one element of an array from a random function. */
export function randomPick(random, list) {
  return list[Math.floor(random() * list.length)];
}

/** Pick a floating point number in [min, max) from a random function. */
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}
