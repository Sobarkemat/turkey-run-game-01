// All the Thanksgiving art, drawn with canvas paths — no image files, nothing to download.
// The turkey faces right, tail fanned behind it; the farmer chases from the left; the oven
// glows with fire and the carving knife shines. Every function takes the context and the box
// to draw in, so the renderer stays free of shape code.
import { PALETTE } from './config.js';

function ellipse(context, x, y, rx, ry, color) {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

/** The turkey: fanned tail, plump body, flapping wing, head with beak and red wattle. */
export function drawTurkey(context, x, y, width, height, runPhase, ducking) {
  const cx = x + width * 0.5;
  const ground = y + height;
  const squash = ducking ? 0.62 : 1;
  const bodyY = ground - height * 0.36 * squash;
  const bodyRx = width * 0.34;
  const bodyRy = height * 0.3 * squash;

  // Tail fan: four overlapping arcs behind the body, fanning up and left, each tipped
  // with a darker eye-spot so the fan reads at a glance even when shrunk.
  const tailColors = PALETTE.turkeyTail;
  for (let index = 0; index < 4; index += 1) {
    const spread = (index - 1.5) * 0.5;
    const tx = cx - bodyRx * 0.72;
    const ty = bodyY - bodyRy * 0.25;
    const radius = width * (0.42 - index * 0.045);
    context.fillStyle = tailColors[index];
    context.beginPath();
    context.arc(tx, ty, radius, Math.PI * (0.55 + spread * 0.28), Math.PI * (1.45 + spread * 0.28));
    context.closePath();
    context.fill();
    const tipAngle = Math.PI * (1.0 + spread * 0.28);
    ellipse(context, tx + Math.cos(tipAngle) * radius * 0.72, ty + Math.sin(tipAngle) * radius * 0.72, 5, 7, PALETTE.turkeyDark);
  }

  // Legs: two thin legs stepping with the run cycle; hidden while ducking low.
  if (!ducking) {
    const stepA = Math.sin(runPhase) * 10;
    const stepB = Math.sin(runPhase + Math.PI) * 10;
    context.strokeStyle = PALETTE.turkeyBeak;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(cx - 12, ground - 8);
    context.lineTo(cx - 12 + stepA, ground);
    context.moveTo(cx + 12, ground - 8);
    context.lineTo(cx + 12 + stepB, ground);
    context.stroke();
  }

  // Body and wing.
  ellipse(context, cx, bodyY, bodyRx, bodyRy, PALETTE.turkeyBody);
  const flap = Math.sin(runPhase * 2) * 4;
  context.fillStyle = PALETTE.turkeyDark;
  context.beginPath();
  context.ellipse(cx - 4, bodyY + 2 + flap, bodyRx * 0.55, bodyRy * 0.5, -0.3, 0, Math.PI * 2);
  context.fill();

  // Neck, head, beak, wattle and eye — the head bobs gently as it runs.
  const bob = Math.sin(runPhase * 2) * 2;
  const headX = cx + bodyRx * 0.82;
  const headY = y + height * 0.16 * squash + bob;
  context.strokeStyle = PALETTE.turkeyBody;
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(cx + bodyRx * 0.5, bodyY - bodyRy * 0.4);
  context.lineTo(headX - 4, headY + 10);
  context.stroke();
  ellipse(context, headX, headY, 13, 12, PALETTE.turkeyHead);
  // Beak pointing right.
  context.fillStyle = PALETTE.turkeyBeak;
  context.beginPath();
  context.moveTo(headX + 8, headY - 2);
  context.lineTo(headX + 24, headY + 3);
  context.lineTo(headX + 8, headY + 8);
  context.closePath();
  context.fill();
  // Red wattle under the beak.
  ellipse(context, headX + 8, headY + 12, 4, 7, PALETTE.wattle);
  // Eye, wide open: something is chasing it.
  ellipse(context, headX + 4, headY - 4, 2.6, 2.6, '#1c1410');
}

/** The farmer, mid-chase: straw hat, checked shirt, overalls, one arm reaching for the turkey. */
export function drawFarmer(context, x, y, width, height, runPhase) {
  const cx = x + width * 0.5;
  const ground = y + height;
  const stepA = Math.sin(runPhase) * 12;
  const stepB = Math.sin(runPhase + Math.PI) * 12;

  // Legs in overalls, pumping.
  context.strokeStyle = PALETTE.farmerOveralls;
  context.lineWidth = 13;
  context.beginPath();
  context.moveTo(cx - 8, ground - 52);
  context.lineTo(cx - 14 + stepA, ground);
  context.moveTo(cx + 8, ground - 52);
  context.lineTo(cx + 14 + stepB, ground);
  context.stroke();
  // Boots.
  context.fillStyle = '#4a2c14';
  context.fillRect(cx - 20 + stepA, ground - 8, 18, 8);
  context.fillRect(cx + 8 + stepB, ground - 8, 18, 8);

  // Body: checked shirt under overall straps.
  context.fillStyle = PALETTE.farmerShirt;
  context.fillRect(cx - 22, ground - 108, 44, 58);
  context.fillStyle = PALETTE.farmerOveralls;
  context.fillRect(cx - 22, ground - 62, 44, 14);
  context.fillRect(cx - 16, ground - 108, 7, 48);
  context.fillRect(cx + 9, ground - 108, 7, 48);
  // Shirt checks.
  context.strokeStyle = 'rgba(255,255,255,0.35)';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(cx - 22, ground - 88);
  context.lineTo(cx + 22, ground - 88);
  context.moveTo(cx, ground - 108);
  context.lineTo(cx, ground - 50);
  context.stroke();

  // Reaching arm, grabbing forward.
  const reach = Math.sin(runPhase) * 5;
  context.strokeStyle = PALETTE.farmerShirt;
  context.lineWidth = 11;
  context.beginPath();
  context.moveTo(cx + 16, ground - 96);
  context.lineTo(cx + 40, ground - 78 + reach);
  context.stroke();
  ellipse(context, cx + 44, ground - 76 + reach, 7, 7, PALETTE.farmerSkin);

  // Head with a moustache and a straw hat.
  ellipse(context, cx + 2, ground - 126, 15, 15, PALETTE.farmerSkin);
  context.fillStyle = '#3a2a18';
  context.fillRect(cx - 8, ground - 128, 20, 5);
  // Straw hat: wide brim and dome.
  context.fillStyle = PALETTE.farmerHat;
  context.beginPath();
  context.ellipse(cx + 2, ground - 138, 26, 6, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(cx + 2, ground - 144, 14, 9, 0, Math.PI, 0);
  context.fill();
  // Angry eyes under the brim.
  ellipse(context, cx + 6, ground - 130, 2.2, 2.2, '#1c1410');
}

/** A burning oven: dark body, a door glowing with animated fire, dials and a chimney. */
export function drawOven(context, x, y, width, height, time) {
  // Chimney with a wisp of smoke.
  context.fillStyle = PALETTE.ovenBody;
  context.fillRect(x + width * 0.62, y - 18, 16, 20);
  context.fillStyle = PALETTE.smoke;
  context.beginPath();
  context.arc(x + width * 0.7 + Math.sin(time * 2) * 4, y - 28, 7, 0, Math.PI * 2);
  context.fill();

  // Body and legs.
  context.fillStyle = PALETTE.ovenBody;
  context.fillRect(x, y, width, height);
  context.fillRect(x + 6, y + height, 10, 8);
  context.fillRect(x + width - 16, y + height, 10, 8);

  // The door: a window of live fire, flickering with time.
  const flicker = Math.sin(time * 11) * 3 + Math.sin(time * 23) * 2;
  context.fillStyle = PALETTE.ovenDoor;
  context.fillRect(x + 10, y + 16, width - 20, height - 30);
  const fireColors = PALETTE.ovenFire;
  for (let index = 0; index < 3; index += 1) {
    context.fillStyle = fireColors[index];
    context.beginPath();
    const fw = (width - 28 - index * 10) / 2;
    const fh = (height - 42 - index * 8) / 2 + flicker * 0.4;
    context.ellipse(x + width / 2, y + height - 18 - index * 4, Math.max(4, fw), Math.max(4, fh), 0, 0, Math.PI * 2);
    context.fill();
  }

  // Dials on top and a handle across the door.
  context.fillStyle = PALETTE.knifeBlade;
  for (let index = 0; index < 3; index += 1) {
    context.beginPath();
    context.arc(x + 18 + index * 16, y + 8, 4, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = '#c9ced6';
  context.fillRect(x + 10, y + 12, width - 20, 3);
}

/** A carving knife, point down: brown handle on top, a shining blade below. */
export function drawKnife(context, x, y, width, height) {
  const handle = height * 0.3;
  context.fillStyle = PALETTE.knifeHandle;
  context.fillRect(x + width * 0.32, y, width * 0.36, handle);
  context.fillStyle = PALETTE.knifeBlade;
  context.beginPath();
  context.moveTo(x, y + handle);
  context.lineTo(x + width, y + handle);
  context.lineTo(x + width / 2, y + height);
  context.closePath();
  context.fill();
  // A bright edge line down the middle of the blade.
  context.strokeStyle = PALETTE.knifeEdge;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x + width / 2, y + handle + 4);
  context.lineTo(x + width / 2, y + height - 6);
  context.stroke();
}

/** A corn cob: yellow kernels in rows, green husk leaves, and a glow when it is golden. */
export function drawCorn(context, x, y, size, golden) {
  if (golden) {
    context.fillStyle = 'rgba(242, 201, 76, 0.3)';
    context.beginPath();
    context.arc(x + size / 2, y + size / 2, size * 0.85, 0, Math.PI * 2);
    context.fill();
  }
  // Husk leaves behind the cob.
  context.fillStyle = PALETTE.cornHusk;
  context.beginPath();
  context.moveTo(x + size * 0.2, y + size);
  context.lineTo(x - size * 0.25, y + size * 1.25);
  context.lineTo(x + size * 0.35, y + size * 0.9);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(x + size * 0.8, y + size);
  context.lineTo(x + size * 1.25, y + size * 1.25);
  context.lineTo(x + size * 0.65, y + size * 0.9);
  context.closePath();
  context.fill();
  // The cob itself, with kernel dots.
  ellipse(context, x + size / 2, y + size / 2, size * 0.32, size * 0.48, golden ? '#ffd94a' : PALETTE.cornYellow);
  context.fillStyle = golden ? '#b8860b' : '#d9a521';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      context.beginPath();
      context.arc(x + size * (0.36 + col * 0.14), y + size * (0.2 + row * 0.2), 2, 0, Math.PI * 2);
      context.fill();
    }
  }
}

/** One tumbling autumn leaf. */
export function drawLeaf(context, leaf) {
  context.save();
  context.translate(leaf.x, leaf.y);
  context.rotate(leaf.rot);
  context.fillStyle = leaf.color;
  context.beginPath();
  context.ellipse(0, 0, leaf.size * 0.6, leaf.size * 0.32, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** One feather (or dust puff) particle. */
export function drawParticle(context, mote) {
  const alpha = Math.max(0, mote.life / mote.maxLife);
  context.save();
  context.globalAlpha = alpha;
  if (mote.kind === 'dust') {
    context.fillStyle = mote.color;
    context.beginPath();
    context.arc(mote.x, mote.y, mote.size * (1.6 - alpha * 0.6), 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = mote.color;
    context.beginPath();
    context.ellipse(mote.x, mote.y, mote.size, mote.size * 0.45, 0.6, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}
