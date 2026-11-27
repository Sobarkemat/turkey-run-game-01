// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Canvas text for the HUD and the panels; the turkey, the farmer and every prop are
// drawn by art.js and scenery.js. Text that holds a number is rebuilt only when the number
// changes, so a frame allocates nothing.
import { FARMER, FIELD, FINISH_METRES, FONT, LIVES, PALETTE, TURKEY } from './config.js';
import { drawCorn, drawFarmer, drawKnife, drawLeaf, drawOven, drawParticle, drawTurkey } from './art.js';
import { drawScenery } from './scenery.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const FARMER_WIDTH = 76;
const FARMER_HEIGHT = 150;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('SKOR ');
  const distanceLabel = cachedLabel('');
  const bestLabel = cachedLabel('Terbaik ');
  const finalLabel = cachedLabel('Skor ');
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, bold) {
    const key = size + (bold ? 'b' : '');
    if (!fonts.has(key)) fonts.set(key, `${bold ? '800 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  /**
   * Like text(), but shrinks the font (never below 12 px) until the string fits
   * maxWidth. Canvas measures the real glyph widths, so a line can never spill
   * past the panel edge however the font renders on the machine.
   */
  function fitText(value, x, y, size, color, align, bold, maxWidth) {
    let fitted = size;
    context.font = `${bold ? '800 ' : ''}${fitted}px ${FONT}`;
    while (fitted > 12 && context.measureText(value).width > maxWidth) {
      fitted -= 1;
      context.font = `${bold ? '800 ' : ''}${fitted}px ${FONT}`;
    }
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawHeart(x, y, size, filled) {
    context.fillStyle = filled ? PALETTE.wattle : 'rgba(255,255,255,0.25)';
    context.beginPath();
    context.moveTo(x, y + size * 0.9);
    context.bezierCurveTo(x - size, y + size * 0.2, x - size * 0.5, y - size * 0.5, x, y);
    context.bezierCurveTo(x + size * 0.5, y - size * 0.5, x + size, y + size * 0.2, x, y + size * 0.9);
    context.fill();
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    // Score, top left.
    text(scoreLabel(state.score), 24, 18, 30, PALETTE.text, 'left', true);
    // Distance and the road to 1000 m, top centre.
    const metres = Math.floor(state.distance);
    text(distanceLabel(`${metres} m / ${FINISH_METRES} m`), FIELD.width / 2, 18, 30, PALETTE.text, 'center', true);
    const barWidth = 340;
    const barX = FIELD.width / 2 - barWidth / 2;
    context.fillStyle = 'rgba(0, 0, 0, 0.35)';
    context.fillRect(barX, 56, barWidth, 10);
    context.fillStyle = PALETTE.gold;
    context.fillRect(barX, 56, barWidth * Math.min(1, state.distance / FINISH_METRES), 10);
    context.fillStyle = PALETTE.text;
    context.font = `700 13px ${FONT}`;
    context.textAlign = 'center';
    context.fillText('GARIS FINISH', FIELD.width / 2, 72);
    // Lives as hearts, top right.
    for (let life = 0; life < LIVES; life += 1) {
      drawHeart(FIELD.width - 30 - life * 40, 26, 13, life < state.lives);
    }
    // The farmer's gap, bottom left: a bar that fills as he closes in.
    const gapRatio = 1 - state.farmerGap / FARMER.startGap;
    context.fillStyle = 'rgba(0, 0, 0, 0.35)';
    context.fillRect(24, FIELD.height - 44, 220, 12);
    context.fillStyle = gapRatio > 0.7 ? PALETTE.danger : PALETTE.wattle;
    context.fillRect(24, FIELD.height - 44, 220 * gapRatio, 12);
    context.font = `700 14px ${FONT}`;
    context.textAlign = 'left';
    context.fillStyle = PALETTE.text;
    context.fillText('PETANI MENGEJAR', 24, FIELD.height - 66);
  }

  function drawPanel(title, titleColor, lines, prompt, time) {
    const width = 640;
    const lineHeight = 32;
    const height = 150 + lines.length * lineHeight + 78;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, width, height);
    context.textBaseline = 'alphabetic';
    fitText(title, FIELD.width / 2, y + 82, 54, titleColor, 'center', true, width - 48);
    for (let index = 0; index < lines.length; index += 1) {
      fitText(lines[index], FIELD.width / 2, y + 138 + index * lineHeight, 21, PALETTE.muted, 'center', false, width - 48);
    }
    // The prompt blinks gently so it reads as an invitation, not a label.
    context.save();
    context.globalAlpha = 0.65 + 0.35 * Math.sin(time * 3);
    fitText(prompt, FIELD.width / 2, y + height - 34, 22, PALETTE.gold, 'center', true, width - 48);
    context.restore();
  }

  function drawWorld(state, stage, time) {
    drawScenery(context, state.distance, stage, time);

    // Falling leaves drift over everything.
    for (const leaf of state.leaves) {
      if (leaf.active) drawLeaf(context, leaf);
    }

    // Corn, then obstacles, so a cob never hides behind an oven.
    for (const cob of state.corns) {
      if (cob.active) drawCorn(context, cob.x, cob.y, cob.size, cob.golden);
    }
    for (const item of state.obstacles) {
      if (!item.active) continue;
      if (item.kind === 'oven') drawOven(context, item.x, item.y, item.width, item.height, time);
      else drawKnife(context, item.x, item.y, item.width, item.height);
    }

    // Feather bursts and dust puffs.
    for (const mote of state.particles) {
      if (mote.active) drawParticle(context, mote);
    }

    // The farmer, closing in from the left edge as the gap shrinks.
    const farmerX = TURKEY.x - state.farmerGap - FARMER_WIDTH;
    if (farmerX > -FARMER_WIDTH - 10) {
      drawFarmer(context, farmerX, FIELD.groundY - FARMER_HEIGHT, FARMER_WIDTH, FARMER_HEIGHT, state.turkey.runPhase);
    }

    // The turkey, blinking while invulnerable after a hit.
    const turkey = state.turkey;
    const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    if (turkey.invulnerable === 0 || Math.floor(turkey.invulnerable * 10) % 2 === 1) {
      drawTurkey(context, TURKEY.x, turkey.y + (TURKEY.height - height), TURKEY.width, height, turkey.runPhase, turkey.ducking);
    }
  }

  // Every line is short enough for the 640 px panel at 21 px: the widest, the
  // controls line, is 49 glyphs ≈ 535 px against 592 px of inner width, and the
  // 1000 m line is 45 glyphs ≈ 490 px. drawPanel's fitText is the backstop that
  // shrinks any line that still measures too wide on a given font. Index 5 is
  // overwritten with the best score each frame in draw().
  const TITLE_LINES = [
    'Petani mengejarmu — lompat oven,',
    'hindari pisau ukir, rebut jagung.',
    'Lari 1000 m dan kamu LOLOS dari Thanksgiving!',
    'Spasi / ↑ / klik — lompat      ↓ — mendarat cepat',
    'P — jeda      M — bisu',
    '',
  ];

  /** Paint one frame: the farm, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, outcome, stage, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWorld(state, stage, time);

    if (screen === SCREEN_TITLE) {
      TITLE_LINES[5] = bestLabel(best);
      drawPanel('TURKEY RUN', PALETTE.gold, TITLE_LINES, 'TEKAN SPASI ATAU KLIK UNTUK MAIN', time);
      text('Kabur dari Thanksgiving!', FIELD.width / 2, 96, 30, PALETTE.text, 'center', true);
      return;
    }
    drawHud(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('JEDA', PALETTE.text, ['Pisaunya menunggumu.'], 'Tekan P untuk lanjut', time);
    } else if (screen === SCREEN_OVER && outcome === 'escaped') {
      drawPanel('LOLOS!', PALETTE.gold, [
        'Selamat! Kamu kabur dari Thanksgiving!',
        `${finalLabel(state.score)}   •   Jarak ${Math.floor(state.distance)} m`,
        bestLabel(best),
      ], 'Spasi / klik — main lagi', time);
    } else if (screen === SCREEN_OVER) {
      drawPanel('KETANGKAP!', PALETTE.danger, [
        'Jadi santapan Thanksgiving...',
        `${finalLabel(state.score)}   •   Jarak ${Math.floor(state.distance)} m`,
        bestLabel(best),
      ], 'Spasi / klik — coba kabur lagi', time);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
