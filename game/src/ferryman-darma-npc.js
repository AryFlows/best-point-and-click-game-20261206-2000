// Ferryman Darma: tall, hatted, lantern in hand. He stands by the tide
// chart board and remembers what Mina does for him (see dialogue module).

import { PALETTE } from './config-game-tuning.js';

export function createFerrymanDarma() {
  return {
    x: 752,
    y: 508,
    facing: -1, // faces Mina's usual approach from the left
    lanternSway: 0,
  };
}

export function drawFerrymanDarma(ctx, darma, state, t) {
  const sway = Math.sin(t * 1.4) * 3;
  darma.lanternSway = sway;
  ctx.save();
  ctx.translate(darma.x, darma.y);
  ctx.scale(darma.facing, 1);

  ctx.fillStyle = 'rgba(30,20,10,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long coat and boots: a tall, still silhouette against the sea.
  ctx.fillStyle = PALETTE.darmaCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -118);
  ctx.lineTo(16, -118);
  ctx.lineTo(21, -26);
  ctx.lineTo(-21, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3648';
  ctx.fillRect(-15, -28, 11, 26);
  ctx.fillRect(5, -28, 11, 26);
  ctx.fillStyle = '#1d1712';
  ctx.fillRect(-17, -5, 15, 6);
  ctx.fillRect(3, -5, 15, 6);
  // Coat buttons and a rope belt.
  ctx.fillStyle = '#c9973f';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -104 + i * 18, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.rope;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, -72);
  ctx.lineTo(18, -72);
  ctx.stroke();

  // Head with a layered grey beard, weathered cheeks, and a wide
  // ferryman's hat with a brass-buckled band.
  ctx.fillStyle = PALETTE.darmaSkin;
  ctx.beginPath();
  ctx.arc(0, -132, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(176,110,70,0.5)';
  ctx.beginPath();
  ctx.arc(8, -127, 3.6, 0, Math.PI * 2); // sea-weathered cheek
  ctx.fill();
  ctx.fillStyle = '#cfd4d8';
  ctx.beginPath();
  ctx.moveTo(-10, -126);
  ctx.quadraticCurveTo(-11, -108, -4, -102);
  ctx.quadraticCurveTo(0, -99, 4, -102);
  ctx.quadraticCurveTo(11, -108, 10, -126);
  ctx.quadraticCurveTo(0, -120, -10, -126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#aeb6bd';
  ctx.beginPath();
  ctx.moveTo(-6, -118);
  ctx.quadraticCurveTo(0, -104, 6, -118);
  ctx.quadraticCurveTo(0, -112, -6, -118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8edf0';
  ctx.fillRect(-8, -128, 16, 3); // moustache line over the beard
  ctx.fillStyle = PALETTE.darmaHat;
  ctx.fillRect(-25, -146, 50, 6);
  ctx.fillRect(-13, -163, 26, 19);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-13, -150, 26, 4); // hat band
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(4, -150, 5, 4); // brass buckle
  ctx.fillStyle = '#26303a';
  ctx.beginPath();
  ctx.arc(5, -133, 2, 0, Math.PI * 2);
  ctx.fill();
  // Bushy brow: raised once he can read the chart again.
  ctx.strokeStyle = '#cfd4d8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(1, state.flags.spectaclesGiven ? -139 : -137);
  ctx.lineTo(9, state.flags.spectaclesGiven ? -140 : -137);
  ctx.stroke();
  // Once Mina returns his spectacles, he wears them for the rest of
  // the game — both lenses, bridge and temple arm, glinting at dusk.
  if (state.flags.spectaclesGiven) {
    ctx.strokeStyle = '#22282e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(7, -133, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -134);
    ctx.lineTo(-4, -135);
    ctx.moveTo(13, -134);
    ctx.lineTo(16, -136);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,214,0.75)';
    ctx.beginPath();
    ctx.arc(9, -135, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arm holding the lantern out toward the water.
  ctx.strokeStyle = PALETTE.darmaCoat;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -108);
  ctx.lineTo(30, -84);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.darmaSkin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -108);
  ctx.lineTo(-20, -78);
  ctx.stroke();

  // Lantern with a warm glow; it brightens once the bell has rung,
  // and flares widest when both dock lanterns join it at the ending.
  const lx = 32 + sway;
  const ly = -70;
  const bothLit = state.flags.lanternWestLit && state.flags.lanternEastLit;
  const glowR = bothLit ? 96 : state.flags.bellRung ? 74 : 46;
  const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, glowR);
  glow.addColorStop(0, 'rgba(255,202,106,0.8)');
  glow.addColorStop(1, 'rgba(255,202,106,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - glowR, ly - glowR, glowR * 2, glowR * 2);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(lx - 9, ly - 13, 18, 26);
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.fillRect(lx - 5, ly - 8, 10, 16);
  ctx.restore();

  // The tide chart board beside him, big enough to read from the
  // pier: HIGH TIDE 6:40 in harbour-red, wave rows beneath. Before
  // his spectacles return the figures swim; after, they sit sharp.
  const chartX = darma.x + 28;
  const chartY = darma.y - 196;
  const chartW = 122;
  const chartH = 92;
  ctx.fillStyle = '#5f3d20';
  ctx.fillRect(darma.x + 44, darma.y - 118, 10, 118);
  ctx.fillRect(darma.x + 118, darma.y - 118, 10, 118);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(chartX, chartY, chartW, chartH);
  ctx.strokeStyle = '#5f3d20';
  ctx.lineWidth = 3.4;
  ctx.strokeRect(chartX, chartY, chartW, chartH);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE CHART', chartX + chartW / 2, chartY + 17);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#3f8ea0';
  ctx.fillText('HIGH TIDE', chartX + chartW / 2, chartY + 33);
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#b5522f';
  ctx.fillText('6:40', chartX + chartW / 2, chartY + 62);
  ctx.strokeStyle = '#3f8ea0';
  ctx.lineWidth = 2;
  for (let r = 0; r < 2; r++) {
    ctx.beginPath();
    for (let x = 0; x <= chartW - 24; x += 6) {
      const y = chartY + 72 + r * 11 + Math.sin(x * 0.3 + r) * 2.6;
      if (x === 0) ctx.moveTo(chartX + 12 + x, y); else ctx.lineTo(chartX + 12 + x, y);
    }
    ctx.stroke();
  }
  // A brass pin marks tonight's tide line; once Darma can read again
  // he moves it to the 6:40 row, a small sign the story has advanced.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(chartX + chartW - 12, chartY + (state.flags.spectaclesGiven ? 52 : 80), 4.6, 0, Math.PI * 2);
  ctx.fill();
}
