// The painted pier at Tanjung Senja (Cape Dusk): sky, sea, ferry, planks,
// the tide clock on its post, crates, bench, lanterns and gulls.
// Everything is drawn with canvas paths — no image files, no network.

import { PALETTE } from './config-game-tuning.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawDuskSkySea(ctx, state, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyGlow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 330);

  // Low sun with a soft halo, sitting just above the horizon left of centre.
  const sunX = 470;
  const sunY = 292;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,233,176,0.85)');
  halo.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Distant headland and lighthouse silhouette on the right horizon.
  ctx.fillStyle = PALETTE.headland;
  ctx.beginPath();
  ctx.moveTo(880, 330);
  ctx.quadraticCurveTo(1020, 262, 1150, 286);
  ctx.quadraticCurveTo(1230, 300, 1280, 292);
  ctx.lineTo(1280, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1118, 222, 16, 66);
  ctx.fillStyle = '#f7f0d8';
  ctx.fillRect(1114, 210, 24, 14);
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.beginPath();
  ctx.arc(1126, 217, 5, 0, Math.PI * 2);
  ctx.fill();

  // Sea with a glitter path under the sun.
  const sea = ctx.createLinearGradient(0, 330, 0, 500);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 1280, 175);
  ctx.fillStyle = PALETTE.glitter;
  for (let i = 0; i < 46; i++) {
    const yy = 338 + i * 3.4;
    const spread = 26 + i * 3.1;
    const wobble = Math.sin(t * 1.7 + i * 1.93) * 9;
    const len = 14 + ((i * 37) % 26);
    ctx.globalAlpha = 0.5 - i * 0.006;
    ctx.fillRect(sunX - spread / 2 + wobble, yy, len, 2.4);
    ctx.fillRect(sunX + spread / 4 - wobble, yy + 1.4, len * 0.7, 2);
  }
  ctx.globalAlpha = 1;

  // Gentle wave strokes across the water.
  ctx.strokeStyle = 'rgba(255,246,227,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const yy = 352 + i * 16;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const y = yy + Math.sin(x * 0.02 + t * 1.3 + i) * 2.4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function drawFerrySilhouette(ctx, state, t) {
  // The evening ferry waits in the dusk mist; after the bell it draws closer.
  const approach = state.flags.ending ? 1 : state.ferryApproach || 0;
  const fx = 248 + approach * 6;
  const fy = 348 + approach * 32;
  const s = 0.72 + approach * 0.62;
  ctx.save();
  ctx.translate(fx, fy + Math.sin(t * 1.1) * 2);
  ctx.scale(s, s);
  ctx.fillStyle = '#24404e';
  ctx.beginPath(); // hull
  ctx.moveTo(-90, 26);
  ctx.lineTo(96, 26);
  ctx.lineTo(74, 52);
  ctx.lineTo(-66, 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-58, -2, 116, 28); // cabin
  ctx.fillRect(-70, -16, 140, 14); // roof
  ctx.fillRect(52, -40, 10, 26); // funnel
  ctx.fillStyle = '#ffd98a'; // lit windows
  for (let i = 0; i < 5; i++) ctx.fillRect(-46 + i * 24, 6, 12, 12);
  // Bow lantern: small while waiting, flaring once the bell rings.
  const lampR = state.flags.bellRung ? 26 : 12;
  const lamp = ctx.createRadialGradient(88, 8, 2, 88, 8, lampR * 2.4);
  lamp.addColorStop(0, 'rgba(255,202,106,0.95)');
  lamp.addColorStop(1, 'rgba(255,202,106,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(88 - lampR * 2.4, 8 - lampR * 2.4, lampR * 4.8, lampR * 4.8);
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.beginPath();
  ctx.arc(88, 8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPierPlanks(ctx, state, t) {
  // Wooden pier deck with perspective planks running to the horizon edge.
  const deck = ctx.createLinearGradient(0, 432, 0, 620);
  deck.addColorStop(0, PALETTE.pierWoodLight);
  deck.addColorStop(1, PALETTE.pierWoodDark);
  ctx.fillStyle = deck;
  ctx.fillRect(0, 432, 1280, 188);
  ctx.strokeStyle = 'rgba(60,36,18,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) {
    const xTop = 640 + (i - 8) * 46;
    const xBot = 640 + (i - 8) * 96;
    ctx.beginPath();
    ctx.moveTo(xTop, 434);
    ctx.lineTo(xBot, 620);
    ctx.stroke();
  }
  for (let r = 0; r < 6; r++) {
    const y = 450 + r * 28;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Posts and a sagging rope along the water edge.
  ctx.fillStyle = PALETTE.pierWoodDark;
  for (const px of [40, 300, 560, 830, 1240]) ctx.fillRect(px, 438, 14, 60);
  ctx.strokeStyle = PALETTE.rope;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(47, 452);
  ctx.quadraticCurveTo(177, 478, 307, 452);
  ctx.quadraticCurveTo(437, 478, 567, 452);
  ctx.quadraticCurveTo(702, 478, 837, 452);
  ctx.quadraticCurveTo(1038, 478, 1247, 452);
  ctx.stroke();

  // Crates stacked on the left of the pier.
  drawCrate(ctx, 128, 430, 86, 64);
  drawCrate(ctx, 206, 442, 70, 52);
  drawCrate(ctx, 158, 378, 64, 52);
  if (!state.flags.hasOil) {
    // A glint between the crates hints at the oil can before it is taken.
    ctx.fillStyle = PALETTE.glitter;
    ctx.globalAlpha = 0.65 + Math.sin(t * 3) * 0.3;
    ctx.beginPath();
    ctx.arc(196, 436, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // The bench where Darma left his spectacles.
  ctx.fillStyle = PALETTE.pierWoodDark;
  ctx.fillRect(396, 452, 12, 44);
  ctx.fillRect(516, 452, 12, 44);
  ctx.fillStyle = PALETTE.pierWood;
  ctx.fillRect(384, 438, 152, 14);
  ctx.fillRect(384, 404, 152, 10);
  ctx.fillRect(384, 420, 152, 8);
  if (!state.flags.hasSpectacles && !state.flags.spectaclesGiven) {
    drawSpectacleGlint(ctx, 452, 432, t);
  }
}

function drawCrate(ctx, x, y, w, h) {
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#5f3d20';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
}

function drawSpectacleGlint(ctx, x, y, t) {
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x - 9, y, 8, 0, Math.PI * 2);
  ctx.arc(x + 9, y, 8, 0, Math.PI * 2);
  ctx.moveTo(x - 1, y);
  ctx.lineTo(x + 1, y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.glitter;
  ctx.globalAlpha = 0.6 + Math.sin(t * 2.6) * 0.35;
  ctx.beginPath();
  ctx.arc(x + 12, y - 6, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawTideClockTower(ctx, state, t) {
  const cx = 985;
  // Post and housing.
  ctx.fillStyle = PALETTE.pierWoodDark;
  ctx.fillRect(cx - 14, 300, 28, 196);
  ctx.fillStyle = '#5f3d20';
  roundedRect(ctx, cx - 86, 128, 172, 196, 14);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  roundedRect(ctx, cx - 76, 138, 152, 176, 10);
  ctx.fill();
  // Little roof with the ferry bell beside it.
  ctx.fillStyle = '#3d4a63';
  ctx.beginPath();
  ctx.moveTo(cx - 98, 132);
  ctx.lineTo(cx, 84);
  ctx.lineTo(cx + 98, 132);
  ctx.closePath();
  ctx.fill();

  // Clock face: stopped at dusk until wound; hands sweep while it wakes.
  const faceY = 222;
  ctx.fillStyle = PALETTE.clockRim;
  ctx.beginPath();
  ctx.arc(cx, faceY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(cx, faceY, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 44, faceY - Math.cos(a) * 44, i % 3 === 0 ? 4 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  let minuteAngle;
  let hourAngle;
  if (state.flags.clockRunning) {
    minuteAngle = t * 2.4;
    hourAngle = 5.6 + t * 0.2;
  } else if (state.clockWinding > 0) {
    minuteAngle = state.clockWinding * 9;
    hourAngle = 5.6 + state.clockWinding * 0.8;
  } else {
    minuteAngle = 3.6; // stopped: ten past six, the ferry's hour missed
    hourAngle = 5.6;
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, faceY);
  ctx.lineTo(cx + Math.sin(hourAngle) * 30, faceY - Math.cos(hourAngle) * 30);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, faceY);
  ctx.lineTo(cx + Math.sin(minuteAngle) * 44, faceY - Math.cos(minuteAngle) * 44);
  ctx.stroke();
  ctx.fillStyle = PALETTE.selected;
  ctx.beginPath();
  ctx.arc(cx, faceY, 5, 0, Math.PI * 2);
  ctx.fill();

  // The winding crank below the face: rusty until oiled, turning while wound.
  const crankY = 300;
  ctx.strokeStyle = state.flags.oiled ? '#8f9aa4' : '#a85f35';
  ctx.lineWidth = 6;
  const crankA = state.clockWinding > 0 ? state.clockWinding * 12 : 0.7;
  ctx.beginPath();
  ctx.moveTo(cx, crankY);
  ctx.lineTo(cx + Math.cos(crankA) * 26, crankY + Math.sin(crankA) * 26);
  ctx.stroke();
  ctx.fillStyle = '#5f3d20';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(crankA) * 26, crankY + Math.sin(crankA) * 26, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.clockRunning || state.clockWinding > 0) {
    const glow = ctx.createRadialGradient(cx, faceY, 10, cx, faceY, 130);
    glow.addColorStop(0, 'rgba(255,217,138,0.5)');
    glow.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 130, faceY - 130, 260, 260);
  }
}

export function drawFerryBellAndLanterns(ctx, state, t) {
  // Bell post at the pier's end with a hanging lantern.
  const bx = 1145;
  ctx.fillStyle = PALETTE.pierWoodDark;
  ctx.fillRect(bx - 8, 250, 16, 246);
  ctx.fillRect(bx - 46, 244, 92, 12);
  const swing = state.flags.bellRung ? Math.sin(t * 6) * 0.3 : 0.04;
  ctx.save();
  ctx.translate(bx, 256);
  ctx.rotate(swing);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(-20, 34);
  ctx.quadraticCurveTo(-16, 2, 0, 0);
  ctx.quadraticCurveTo(16, 2, 20, 34);
  ctx.lineTo(24, 42);
  ctx.lineTo(-24, 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 46, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (state.flags.bellRung) {
    ctx.strokeStyle = 'rgba(255,217,138,0.85)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(bx, 292, 44 + i * 26 + Math.sin(t * 4 + i) * 4, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, 292, 44 + i * 26 + Math.sin(t * 4 + i) * 4, Math.PI - 0.9, Math.PI + 0.9);
      ctx.stroke();
    }
  }
  // Hanging lanterns along the pier; they flare when the clock wakes.
  for (const lx of [330, 620, 1145]) {
    const ly = lx === 1145 ? 330 : 392;
    const lit = state.flags.clockRunning ? 1 : 0.55;
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 66 * lit + 20);
    glow.addColorStop(0, `rgba(255,202,106,${0.75 * lit})`);
    glow.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90, ly - 90, 180, 180);
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(lx - 11, ly - 16, 22, 30);
    ctx.fillStyle = PALETTE.lanternGlow;
    ctx.fillRect(lx - 7, ly - 11, 14, 20);
  }
  // Gulls drifting over the water.
  ctx.strokeStyle = '#f4ead2';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) {
    const gx = 180 + i * 190 + Math.sin(t * 0.5 + i * 2) * 26;
    const gy = 120 + i * 26 + Math.cos(t * 0.8 + i) * 8;
    const flap = Math.sin(t * 5 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 14, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 14, gy + flap);
    ctx.stroke();
  }
}

export function drawDuskClouds(ctx, t) {
  // Thin amber cloud bands catching the last light, drifting very slowly.
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const y = 54 + i * 34;
    const x = ((i * 317 + t * (4 + i)) % 1500) - 120;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(246,193,119,0.4)' : 'rgba(255,233,176,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y, 130 - i * 12, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 70, y + 5, 80, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPaintedPierScene(ctx, state, t) {
  drawDuskSkySea(ctx, state, t);
  drawDuskClouds(ctx, t);
  drawFerrySilhouette(ctx, state, t);
  drawPierPlanks(ctx, state, t);
  drawTideClockTower(ctx, state, t);
  drawFerryBellAndLanterns(ctx, state, t);
}
