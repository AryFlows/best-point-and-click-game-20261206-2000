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

  // Head with grey beard and a wide ferryman's hat.
  ctx.fillStyle = PALETTE.darmaSkin;
  ctx.beginPath();
  ctx.arc(0, -132, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfd4d8';
  ctx.beginPath();
  ctx.moveTo(-9, -124);
  ctx.lineTo(9, -124);
  ctx.lineTo(4, -106);
  ctx.lineTo(-4, -106);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.darmaHat;
  ctx.fillRect(-24, -146, 48, 6);
  ctx.fillRect(-13, -162, 26, 18);
  ctx.fillStyle = '#26303a';
  ctx.beginPath();
  ctx.arc(5, -133, 2, 0, Math.PI * 2);
  ctx.fill();
  // Once Mina returns his spectacles, he wears them for the rest of the game.
  if (state.flags.spectaclesGiven) {
    ctx.strokeStyle = '#22282e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(7, -133, 6, 0, Math.PI * 2);
    ctx.stroke();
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

  // Lantern with a warm glow; it brightens once the bell has rung.
  const lx = 32 + sway;
  const ly = -70;
  const glowR = state.flags.bellRung ? 74 : 46;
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

  // The tide chart board beside him: wavy lines he cannot read unaided.
  ctx.fillStyle = '#5f3d20';
  ctx.fillRect(darma.x + 44, darma.y - 118, 10, 118);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(darma.x + 30, darma.y - 168, 74, 58);
  ctx.strokeStyle = '#5f3d20';
  ctx.lineWidth = 3;
  ctx.strokeRect(darma.x + 30, darma.y - 168, 74, 58);
  ctx.strokeStyle = '#3f8ea0';
  ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let x = 0; x <= 60; x += 6) {
      const y = darma.y - 150 + r * 15 + Math.sin(x * 0.3 + r) * 3;
      if (x === 0) ctx.moveTo(darma.x + 37 + x, y); else ctx.lineTo(darma.x + 37 + x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE CHART', darma.x + 67, darma.y - 176);
  // A brass pin marks tonight's tide line; once Darma can read again he
  // moves it to the high-tide row, a small sign the story has advanced.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(darma.x + 92, darma.y - (state.flags.spectaclesGiven ? 156 : 128), 4.4, 0, Math.PI * 2);
  ctx.fill();
}
