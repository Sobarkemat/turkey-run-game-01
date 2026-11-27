// The farm scrolling past: an autumn sunset sky that deepens as the run goes on, low hills,
// the dirt track, and the props of each stretch of the escape — the barnyard, the cornfield,
// then the farmhouse kitchen. Everything repeats from the scroll offset, so the world never
// ends; a tiny hash of each prop's index gives it a steady, varied look.
import { FIELD, PALETTE, PX_PER_METRE } from './config.js';

function hexToRgb(hex) {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const mixed = ca.map((value, index) => Math.round(value + (cb[index] - value) * t));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

/** A steady 0..1 value for any integer index: props keep their look every lap. */
function hashIndex(index) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function drawCloud(context, x, y, scale) {
  context.fillStyle = PALETTE.cloud;
  context.beginPath();
  context.ellipse(x, y, 46 * scale, 15 * scale, 0, 0, Math.PI * 2);
  context.ellipse(x - 28 * scale, y + 5 * scale, 30 * scale, 11 * scale, 0, 0, Math.PI * 2);
  context.ellipse(x + 30 * scale, y + 5 * scale, 32 * scale, 12 * scale, 0, 0, Math.PI * 2);
  context.fill();
}

function drawBarn(context, x, groundY) {
  const w = 190;
  const h = 120;
  context.fillStyle = PALETTE.barn;
  context.fillRect(x, groundY - h, w, h);
  context.fillStyle = PALETTE.barnRoof;
  context.beginPath();
  context.moveTo(x - 12, groundY - h);
  context.lineTo(x + w / 2, groundY - h - 58);
  context.lineTo(x + w + 12, groundY - h);
  context.closePath();
  context.fill();
  // Trim, door and hayloft window.
  context.strokeStyle = PALETTE.barnTrim;
  context.lineWidth = 5;
  context.strokeRect(x + 6, groundY - h + 6, w - 12, h - 6);
  context.fillStyle = PALETTE.barnRoof;
  context.fillRect(x + w / 2 - 26, groundY - 74, 52, 74);
  context.strokeStyle = PALETTE.barnTrim;
  context.beginPath();
  context.moveTo(x + w / 2 - 26, groundY - 74);
  context.lineTo(x + w / 2 + 26, groundY);
  context.moveTo(x + w / 2 + 26, groundY - 74);
  context.lineTo(x + w / 2 - 26, groundY);
  context.stroke();
  context.fillStyle = PALETTE.barnTrim;
  context.fillRect(x + w / 2 - 12, groundY - h - 34, 24, 24);
}

function drawHouse(context, x, groundY, time) {
  const w = 220;
  const h = 130;
  // Chimney smoke curling up.
  context.fillStyle = PALETTE.smoke;
  for (let puff = 0; puff < 3; puff += 1) {
    const rise = ((time * 22 + puff * 26) % 78);
    context.beginPath();
    context.arc(x + w - 34 + Math.sin(time + puff) * 8, groundY - h - 52 - rise, 9 + puff * 2, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = PALETTE.house;
  context.fillRect(x, groundY - h, w, h);
  context.fillStyle = PALETTE.houseRoof;
  context.beginPath();
  context.moveTo(x - 14, groundY - h);
  context.lineTo(x + w / 2, groundY - h - 62);
  context.lineTo(x + w + 14, groundY - h);
  context.closePath();
  context.fill();
  // Door, windows glowing warm: the kitchen is waiting.
  context.fillStyle = '#5d3416';
  context.fillRect(x + w / 2 - 18, groundY - 62, 36, 62);
  context.fillStyle = '#ffd94a';
  context.fillRect(x + 22, groundY - h + 26, 34, 30);
  context.fillRect(x + w - 56, groundY - h + 26, 34, 30);
  context.strokeStyle = '#5d3416';
  context.lineWidth = 3;
  context.strokeRect(x + 22, groundY - h + 26, 34, 30);
  context.strokeRect(x + w - 56, groundY - h + 26, 34, 30);
}

function drawCornStalk(context, x, groundY, height) {
  context.strokeStyle = PALETTE.cornStalk;
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x, groundY);
  context.lineTo(x + 4, groundY - height);
  context.stroke();
  context.fillStyle = PALETTE.cornLeaf;
  context.beginPath();
  context.moveTo(x + 4, groundY - height * 0.6);
  context.lineTo(x - 22, groundY - height * 0.42);
  context.lineTo(x + 4, groundY - height * 0.5);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(x + 4, groundY - height * 0.75);
  context.lineTo(x + 26, groundY - height * 0.6);
  context.lineTo(x + 4, groundY - height * 0.66);
  context.closePath();
  context.fill();
  // A cob on the stalk.
  context.fillStyle = PALETTE.cornYellow;
  context.beginPath();
  context.ellipse(x + 10, groundY - height * 0.72, 6, 11, 0.3, 0, Math.PI * 2);
  context.fill();
}

function drawPumpkin(context, x, groundY, size) {
  context.fillStyle = '#d2691e';
  context.beginPath();
  context.ellipse(x, groundY - size * 0.5, size * 0.62, size * 0.5, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#a34d12';
  context.lineWidth = 2;
  for (let rib = -1; rib <= 1; rib += 1) {
    context.beginPath();
    context.ellipse(x + rib * size * 0.22, groundY - size * 0.5, size * 0.2, size * 0.48, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.fillStyle = '#5d7a2a';
  context.fillRect(x - 2, groundY - size - 6, 5, 8);
}

function drawHayBale(context, x, groundY, size) {
  context.fillStyle = '#d9a521';
  context.beginPath();
  context.arc(x, groundY - size / 2, size / 2, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#b8860b';
  context.lineWidth = 3;
  context.beginPath();
  context.arc(x, groundY - size / 2, size / 3, 0, Math.PI * 2);
  context.stroke();
}

/** Paint the whole backdrop for this frame: sky, sun, hills, ground and stage props. */
export function drawScenery(context, distance, stage, time) {
  const scroll = distance * PX_PER_METRE;
  const warmth = Math.min(1, distance / 1000);

  // Sunset sky, deepening from orange to red as the turkey nears the kitchen.
  const sky = context.createLinearGradient(0, 0, 0, FIELD.groundY);
  sky.addColorStop(0, mixHex(PALETTE.skyTop[0], PALETTE.skyTop[2], warmth));
  sky.addColorStop(0.55, mixHex(PALETTE.skyMid[0], PALETTE.skyMid[2], warmth));
  sky.addColorStop(1, '#ffe1a1');
  context.fillStyle = sky;
  context.fillRect(0, 0, FIELD.width, FIELD.groundY);

  // Low sun with a warm glow, sinking slightly as the run goes on.
  const sunX = FIELD.width - 250;
  const sunY = 150 + warmth * 90;
  const glow = context.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  glow.addColorStop(0, PALETTE.sunGlow);
  glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  context.fillStyle = glow;
  context.fillRect(sunX - 150, sunY - 150, 300, 300);
  context.fillStyle = PALETTE.sun;
  context.beginPath();
  context.arc(sunX, sunY, 52, 0, Math.PI * 2);
  context.fill();

  // Three slow clouds, and two birds crossing the sunset.
  drawCloud(context, ((220 - time * 12) % (FIELD.width + 300) + FIELD.width + 300) % (FIELD.width + 300) - 150, 96, 1);
  drawCloud(context, ((640 - time * 9) % (FIELD.width + 300) + FIELD.width + 300) % (FIELD.width + 300) - 150, 150, 0.7);
  drawCloud(context, ((1020 - time * 15) % (FIELD.width + 300) + FIELD.width + 300) % (FIELD.width + 300) - 150, 60, 1.2);
  context.strokeStyle = 'rgba(60, 30, 10, 0.8)';
  context.lineWidth = 3;
  for (let bird = 0; bird < 2; bird += 1) {
    const bx = ((300 + bird * 420 - time * (26 + bird * 8)) % (FIELD.width + 200) + FIELD.width + 200) % (FIELD.width + 200) - 100;
    const by = 120 + bird * 46 + Math.sin(time * 2 + bird * 3) * 8;
    const flap = Math.sin(time * 6 + bird * 2) * 5;
    context.beginPath();
    context.moveTo(bx - 12, by);
    context.quadraticCurveTo(bx - 4, by - 7 - flap, bx, by);
    context.quadraticCurveTo(bx + 4, by - 7 - flap, bx + 12, by);
    context.stroke();
  }

  // Far and near hills.
  context.fillStyle = PALETTE.hillFar;
  context.beginPath();
  context.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width; x += 40) {
    context.lineTo(x, FIELD.groundY - 52 - Math.sin((x + scroll * 0.3) / 260) * 26);
  }
  context.lineTo(FIELD.width, FIELD.groundY);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.hillNear;
  context.beginPath();
  context.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= FIELD.width; x += 40) {
    context.lineTo(x, FIELD.groundY - 22 - Math.sin((x + scroll * 0.55) / 190 + 2) * 14);
  }
  context.lineTo(FIELD.width, FIELD.groundY);
  context.closePath();
  context.fill();

  // The dirt track and its grassy edge.
  context.fillStyle = PALETTE.ground;
  context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  context.fillStyle = PALETTE.groundTop;
  context.fillRect(0, FIELD.groundY, FIELD.width, 10);
  context.strokeStyle = PALETTE.grass;
  context.lineWidth = 3;
  for (let x = 0; x < FIELD.width; x += 46) {
    const tuft = ((x + Math.floor(scroll)) % 92) - 46;
    context.beginPath();
    context.moveTo(x + tuft * 0.2, FIELD.groundY);
    context.lineTo(x + tuft * 0.2 - 5, FIELD.groundY - 9);
    context.moveTo(x + tuft * 0.2 + 4, FIELD.groundY);
    context.lineTo(x + tuft * 0.2 + 8, FIELD.groundY - 11);
    context.stroke();
  }

  // Stage props, repeating along the track.
  if (stage === 0) {
    // Barnyard: a barn every stretch, fence posts along the track, hay bales.
    const barnGap = 2600;
    const barnIndex = Math.floor(scroll / barnGap);
    for (let index = barnIndex - 1; index <= barnIndex + 1; index += 1) {
      const bx = index * barnGap - scroll + 420;
      if (bx > -260 && bx < FIELD.width + 60) drawBarn(context, bx, FIELD.groundY);
    }
    context.strokeStyle = PALETTE.fence;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(0, FIELD.groundY - 44);
    context.lineTo(FIELD.width, FIELD.groundY - 44);
    context.moveTo(0, FIELD.groundY - 22);
    context.lineTo(FIELD.width, FIELD.groundY - 22);
    context.stroke();
    context.fillStyle = PALETTE.fence;
    for (let x = -((Math.floor(scroll) % 90)); x < FIELD.width; x += 90) {
      context.fillRect(x, FIELD.groundY - 58, 8, 58);
    }
    const baleGap = 760;
    const baleIndex = Math.floor(scroll / baleGap);
    for (let index = baleIndex - 1; index <= baleIndex + 2; index += 1) {
      const hx = index * baleGap - scroll + 180 + hashIndex(index) * 120;
      if (hx > -80 && hx < FIELD.width + 80) drawHayBale(context, hx, FIELD.groundY, 54 + hashIndex(index + 50) * 18);
    }
  } else if (stage === 1) {
    // Cornfield: tall stalks in two depths and pumpkins by the track.
    for (let x = -((Math.floor(scroll * 0.85) % 64)); x < FIELD.width; x += 64) {
      drawCornStalk(context, x, FIELD.groundY + 6, 120 + hashIndex(Math.floor((x + scroll) / 64)) * 50);
    }
    const pumpkinGap = 620;
    const pumpkinIndex = Math.floor(scroll / pumpkinGap);
    for (let index = pumpkinIndex - 1; index <= pumpkinIndex + 2; index += 1) {
      const px = index * pumpkinGap - scroll + 240 + hashIndex(index) * 140;
      if (px > -70 && px < FIELD.width + 70) drawPumpkin(context, px, FIELD.groundY, 44 + hashIndex(index + 80) * 16);
    }
    for (let x = -((Math.floor(scroll) % 110)); x < FIELD.width; x += 110) {
      drawCornStalk(context, x, FIELD.groundY, 170 + hashIndex(Math.floor((x + scroll) / 110) + 200) * 60);
    }
  } else {
    // The farmhouse kitchen: the house itself, a clothesline, and a fence of pumpkins.
    const houseGap = 2400;
    const houseIndex = Math.floor(scroll / houseGap);
    for (let index = houseIndex - 1; index <= houseIndex + 1; index += 1) {
      const hx = index * houseGap - scroll + 380;
      if (hx > -300 && hx < FIELD.width + 60) drawHouse(context, hx, FIELD.groundY, time);
    }
    context.strokeStyle = '#3a2a18';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, FIELD.groundY - 150);
    context.lineTo(FIELD.width, FIELD.groundY - 150);
    context.stroke();
    for (let x = 90; x < FIELD.width; x += 170) {
      const sway = Math.sin(time * 1.4 + x) * 5;
      context.fillStyle = ['#e8d9b0', '#a83226', '#3a6ea5'][(Math.floor(x / 170) % 3)];
      context.fillRect(x + sway, FIELD.groundY - 150, 42, 52);
    }
    const pumpkinGap = 540;
    const pumpkinIndex = Math.floor(scroll / pumpkinGap);
    for (let index = pumpkinIndex - 1; index <= pumpkinIndex + 2; index += 1) {
      const px = index * pumpkinGap - scroll + 120 + hashIndex(index + 300) * 120;
      if (px > -70 && px < FIELD.width + 70) drawPumpkin(context, px, FIELD.groundY, 40 + hashIndex(index) * 14);
    }
  }
}
