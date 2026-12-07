// The painted pier at Tanjung Senja (Cape Dusk): a layered dusk
// sky with early stars, a shimmering sea, the waiting ferry, grain-
// textured planks, the tide clock with Roman numerals, crates,
// bench, dock lanterns that light one by one, and gulls.
// Everything is drawn with canvas paths — no image files, no network.

import { PALETTE, DUSK_DEEP } from './config-game-tuning.js';
import { drawClockFaceWithHands } from './puzzle-clock-hands.js';
import { DOCK_LANTERNS, drawLanternLightPools } from './puzzle-lantern-chain.js';

// Deterministic pseudo-random from an integer seed, so stars and
// wood grain sit in the same place every frame (and every screenshot).
function seededUnit(seed) {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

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
  // A four-stop dusk: indigo zenith melting through teal and rose
  // into the amber band where the sun is setting.
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, DUSK_DEEP.skyZenith);
  sky.addColorStop(0.34, PALETTE.skyTop);
  sky.addColorStop(0.62, PALETTE.skyMid);
  sky.addColorStop(0.84, DUSK_DEEP.skyRose);
  sky.addColorStop(1, PALETTE.skyGlow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 330);

  // Early stars pricking through the zenith, twinkling faintly.
  for (let i = 0; i < 70; i++) {
    const sx = seededUnit(i * 3 + 1) * 1280;
    const sy = seededUnit(i * 3 + 2) * 150;
    const twinkle = 0.35 + 0.4 * Math.abs(Math.sin(t * 1.3 + i * 1.7));
    ctx.globalAlpha = twinkle * (1 - sy / 190);
    ctx.fillStyle = DUSK_DEEP.star;
    const r = seededUnit(i * 3 + 3) > 0.82 ? 2 : 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low sun with a soft halo, sitting just above the horizon left of centre.
  const sunX = 470;
  const sunY = 296;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 230);
  halo.addColorStop(0, 'rgba(255,233,176,0.9)');
  halo.addColorStop(0.5, 'rgba(246,193,119,0.35)');
  halo.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 240, sunY - 240, 480, 480);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.65)';
  ctx.beginPath();
  ctx.arc(sunX, sunY + 10, 36, 0, Math.PI);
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

  // Sea with a glitter path under the sun: three shimmer layers —
  // a bright core, scattered sparkles, and dark wave bands between.
  const sea = ctx.createLinearGradient(0, 330, 0, 500);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(0.55, '#2c7384');
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 1280, 175);
  ctx.fillStyle = 'rgba(20,52,66,0.35)';
  for (let i = 0; i < 5; i++) {
    const yy = 356 + i * 30 + Math.sin(t * 0.7 + i * 2.2) * 3;
    ctx.fillRect(0, yy, 1280, 5);
  }
  ctx.fillStyle = PALETTE.glitter;
  for (let i = 0; i < 52; i++) {
    const yy = 338 + i * 3.1;
    const spread = 26 + i * 3.1;
    const wobble = Math.sin(t * 1.7 + i * 1.93) * 9;
    const len = 14 + ((i * 37) % 26);
    ctx.globalAlpha = 0.55 - i * 0.006;
    ctx.fillRect(sunX - spread / 2 + wobble, yy, len, 2.4);
    ctx.fillRect(sunX + spread / 4 - wobble, yy + 1.4, len * 0.7, 2);
  }
  for (let i = 0; i < 40; i++) {
    const gx = seededUnit(i * 7 + 11) * 1280;
    const gy = 340 + seededUnit(i * 7 + 12) * 150;
    ctx.globalAlpha = 0.14 + 0.16 * Math.abs(Math.sin(t * 2.2 + i * 2.9));
    ctx.fillRect(gx, gy, 10 + seededUnit(i * 7 + 13) * 18, 1.8);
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
  // The evening ferry waits in the dusk mist; the bell turns her
  // toward the pier, and both lanterns lit draw her all the way in.
  const approach = state.flags.ending ? 1 : state.ferryApproach || 0;
  // She swings in from the left and grows large, clear of the
  // ending card, so her lit windows read at thumbnail size.
  const fx = 248 - approach * 108;
  const fy = 348 + approach * 2;
  const s = 0.72 + approach * 0.8;
  // Her reflection shimmers on the water under the hull.
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#24404e';
  ctx.beginPath();
  ctx.ellipse(fx, fy + 56 * s + 8, 92 * s, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.glitter;
  for (let i = 0; i < 8; i++) {
    ctx.globalAlpha = 0.3 - i * 0.03;
    ctx.fillRect(fx - 60 + Math.sin(t * 2.4 + i * 2.6) * 10, fy + 58 * s + i * 4, 26, 2);
  }
  ctx.restore();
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
  ctx.fillStyle = '#2e5064';
  ctx.fillRect(-90, 22, 186, 5); // hull trim catching the last light
  ctx.fillStyle = '#24404e';
  ctx.fillRect(-58, -2, 116, 28); // cabin
  ctx.fillRect(-70, -16, 140, 14); // roof
  ctx.fillRect(52, -40, 10, 26); // funnel
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(50, -44, 14, 5); // funnel cap
  // Windows: dim while she waits, warm and bright once she steers
  // for the lantern light — passengers visible as small silhouettes.
  const windowsBright = approach > 0.05 || state.flags.bellRung;
  ctx.fillStyle = windowsBright ? '#ffd98a' : '#c9a86a';
  for (let i = 0; i < 5; i++) ctx.fillRect(-46 + i * 24, 6, 12, 12);
  if (windowsBright) {
    ctx.fillStyle = 'rgba(36,64,78,0.85)';
    ctx.beginPath();
    ctx.arc(-40, 13, 3.4, 0, Math.PI * 2);
    ctx.arc(8, 13, 3.4, 0, Math.PI * 2);
    ctx.arc(44, 13, 3.4, 0, Math.PI * 2);
    ctx.fill();
    const winGlow = ctx.createRadialGradient(0, 12, 6, 0, 12, 86);
    winGlow.addColorStop(0, 'rgba(255,217,138,0.4)');
    winGlow.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = winGlow;
    ctx.fillRect(-90, -70, 180, 160);
  }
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
  // Wood grain and nail heads: each plank reads as weathered timber,
  // and a wet sheen runs along the water edge of the deck.
  ctx.strokeStyle = 'rgba(80,48,22,0.4)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const gx = seededUnit(i * 5 + 21) * 1260 + 10;
    const gy = 442 + seededUnit(i * 5 + 22) * 168;
    const glen = 26 + seededUnit(i * 5 + 23) * 60;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + glen / 2, gy + 2.4, gx + glen, gy);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(40,26,14,0.7)';
  for (let r = 0; r < 6; r++) {
    for (let i = 0; i <= 16; i++) {
      const xTop = 640 + (i - 8) * 46;
      const xBot = 640 + (i - 8) * 96;
      const y = 450 + r * 28;
      const nx = xTop + (xBot - xTop) * ((y - 434) / 186);
      ctx.beginPath();
      ctx.arc(nx + 5, y + 4, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const sheen = ctx.createLinearGradient(0, 432, 0, 470);
  sheen.addColorStop(0, 'rgba(255,233,176,0.22)');
  sheen.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 432, 1280, 38);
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
  } else if (!state.flags.hasMatches) {
    // The matchbox peeks from the top crate, red tips catching light.
    ctx.fillStyle = '#b5522f';
    ctx.fillRect(180, 366, 30, 13);
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 7px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 195, 376);
    ctx.fillStyle = PALETTE.glitter;
    ctx.globalAlpha = 0.6 + Math.sin(t * 3.4) * 0.3;
    ctx.beginPath();
    ctx.arc(206, 364, 3.4, 0, Math.PI * 2);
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

  // Clock face: Roman numerals and the amber 6:40 tide mark. The
  // hands show the puzzle's own state — stopped at 6:10, sweeping
  // while wound, then wherever Mina sets them in the mini-puzzle.
  const faceY = 222;
  let displayHands = state.hands || { hour: 6, minute: 10 };
  if (state.clockWinding > 0) {
    displayHands = { hour: 6, minute: Math.floor((10 + state.clockWinding * 290) % 60) };
  }
  const showTarget = state.flags.clockWound && !state.flags.handsSet;
  drawClockFaceWithHands(ctx, cx, faceY, 54, displayHands, showTarget);
  if (state.flags.clockRunning) {
    // A thin second hand ticks around the set 6:40 face.
    const secA = (t % 60) / 60 * Math.PI * 2;
    ctx.strokeStyle = '#b5522f';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, faceY);
    ctx.lineTo(cx + Math.sin(secA) * 46, faceY - Math.cos(secA) * 46);
    ctx.stroke();
  }
  // Tide marks carved under the face: LOW → HIGH, the keeper's gauge.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOW · · · HIGH TIDE 6:40', cx, 292);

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
  // The two dock lanterns hang dark until Mina lights them with the
  // Matches — unlit glass reads grey-blue, lit glass flares amber
  // with a halo (the light pools are poured by the lantern chain).
  for (const lantern of DOCK_LANTERNS) {
    const lit = state.flags[lantern.flag] === true;
    const lx = lantern.x;
    const ly = lantern.y;
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 44);
    ctx.lineTo(lx, ly - 18);
    ctx.stroke();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(lx - 13, ly - 18, 26, 34);
    ctx.fillRect(lx - 16, ly - 22, 32, 5);
    if (lit) {
      const flicker = 1 + Math.sin(t * 9 + lx) * 0.08;
      ctx.fillStyle = PALETTE.lanternGlow;
      ctx.fillRect(lx - 8, ly - 13, 16, 24);
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(lx, ly - 1, 3.6 * flicker, 6.4 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = DUSK_DEEP.lanternDark;
      ctx.fillRect(lx - 8, ly - 13, 16, 24);
      ctx.fillStyle = 'rgba(180,210,220,0.35)';
      ctx.fillRect(lx - 8, ly - 13, 5, 24);
      // A pale "unlit" wick dot, so the dark lantern still reads.
      ctx.fillStyle = '#2c2620';
      ctx.fillRect(lx - 1.4, ly - 4, 2.8, 8);
    }
  }
  // Darma's bell-post lantern: tended every dusk, always burning.
  const bellGlow = ctx.createRadialGradient(1145, 330, 4, 1145, 330, 58);
  bellGlow.addColorStop(0, 'rgba(255,202,106,0.7)');
  bellGlow.addColorStop(1, 'rgba(255,202,106,0)');
  ctx.fillStyle = bellGlow;
  ctx.fillRect(1087, 272, 116, 116);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(1134, 314, 22, 30);
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.fillRect(1138, 319, 14, 20);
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
  // Layered cloud bands: shadowed mauve bellies with rose-lit rims,
  // drifting at three depths so the sky has weather, not wallpaper.
  ctx.save();
  for (let layer = 0; layer < 3; layer++) {
    const speed = 3 + layer * 3.4;
    const alpha = 0.34 + layer * 0.12;
    for (let i = 0; i < 4; i++) {
      const y = 46 + layer * 52 + i * 23 + seededUnit(layer * 9 + i) * 14;
      const x = ((i * 389 + layer * 173 + t * speed) % 1560) - 160;
      const w = 150 - layer * 22 - i * 9;
      ctx.fillStyle = `rgba(138,90,107,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(x, y + 5, w, 10 + layer * 2, 0, 0, Math.PI * 2);
      ctx.ellipse(x + w * 0.5, y + 9, w * 0.62, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(246,193,119,${alpha + 0.14})`;
      ctx.beginPath();
      ctx.ellipse(x, y, w, 9 + layer * 2, 0, 0, Math.PI * 2);
      ctx.ellipse(x - w * 0.4, y - 4, w * 0.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,233,176,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.22, y - 5, w * 0.42, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawPaintedPierScene(ctx, state, t) {
  drawDuskSkySea(ctx, state, t);
  drawDuskClouds(ctx, t);
  drawFerrySilhouette(ctx, state, t);
  drawPierPlanks(ctx, state, t);
  drawLanternLightPools(ctx, state, t);
  drawTideClockTower(ctx, state, t);
  drawFerryBellAndLanterns(ctx, state, t);
}
