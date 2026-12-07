// Mina, the keeper's daughter: click-to-walk movement with a leg-swing
// walk cycle, facing flip, and a slight scale change with pier depth.

import { PALETTE, PIER_WALK_BAND, MINA_WALK_SPEED, MINA_ARRIVE_RADIUS, WALK_CYCLE_RATE } from './config-game-tuning.js';

export function createMinaCharacter() {
  return {
    x: 560,
    y: 505,
    targetX: 560,
    targetY: 505,
    facing: 1, // 1 = right, -1 = left
    walking: false,
    walkPhase: 0,
    pendingAction: null, // runs when she arrives at a clicked hotspot
    bob: 0,
  };
}

export function walkMinaToPoint(mina, x, y, onArrive = null) {
  mina.targetX = Math.max(PIER_WALK_BAND.minX, Math.min(PIER_WALK_BAND.maxX, x));
  mina.targetY = Math.max(PIER_WALK_BAND.minY, Math.min(PIER_WALK_BAND.maxY, y));
  mina.pendingAction = onArrive;
  const dx = mina.targetX - mina.x;
  if (Math.abs(dx) > 2) mina.facing = dx > 0 ? 1 : -1;
  mina.walking = true;
}

export function updateMinaWalk(mina, dt) {
  if (!mina.walking) {
    mina.bob = Math.sin(performance.now() / 600) * 1.2; // idle breathing
    return;
  }
  const dx = mina.targetX - mina.x;
  const dy = mina.targetY - mina.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= MINA_ARRIVE_RADIUS) {
    mina.x = mina.targetX;
    mina.y = mina.targetY;
    mina.walking = false;
    mina.bob = 0;
    const action = mina.pendingAction;
    mina.pendingAction = null;
    if (action) action();
    return;
  }
  const step = Math.min(dist, MINA_WALK_SPEED * dt);
  mina.x += (dx / dist) * step;
  mina.y += (dy / dist) * step;
  if (Math.abs(dx) > 2) mina.facing = dx > 0 ? 1 : -1;
  mina.walkPhase += dt * WALK_CYCLE_RATE;
  mina.bob = Math.abs(Math.sin(mina.walkPhase)) * 3;
}

export function minaScaleAtDepth(y) {
  // Nearer the viewer (larger y) reads a touch bigger on the pier.
  return 0.98 + ((y - PIER_WALK_BAND.minY) / (PIER_WALK_BAND.maxY - PIER_WALK_BAND.minY)) * 0.3;
}

export function drawMinaCharacter(ctx, mina) {
  const s = minaScaleAtDepth(mina.y);
  const swing = mina.walking ? Math.sin(mina.walkPhase) * 13 : 0;
  ctx.save();
  ctx.translate(mina.x, mina.y - mina.bob);
  ctx.scale(mina.facing * s, s);

  // Soft shadow on the planks.
  ctx.fillStyle = 'rgba(30,20,10,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs with walk swing, brown shoes.
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(swing, -4);
  ctx.moveTo(0, -38);
  ctx.lineTo(-swing, -4);
  ctx.stroke();
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(swing - 4, -8, 13, 6);
  ctx.fillRect(-swing - 4, -8, 13, 6);

  // Teal dress: a clear triangle silhouette, with the keeper's
  // apron over it — cream panel, stitched pocket, hem band.
  ctx.fillStyle = PALETTE.minaDress;
  ctx.beginPath();
  ctx.moveTo(-13, -86);
  ctx.lineTo(13, -86);
  ctx.lineTo(24, -34);
  ctx.lineTo(-24, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#177275';
  ctx.fillRect(-24, -40, 48, 6); // hem band
  ctx.fillStyle = '#fdf3d8';
  ctx.beginPath();
  ctx.moveTo(-8, -78);
  ctx.lineTo(8, -78);
  ctx.lineTo(13, -42);
  ctx.lineTo(-13, -42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9c9a0';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-5, -58, 10, 9); // apron pocket
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.arc(0, -53, 2.2, 0, Math.PI * 2); // pocket button: a tiny tide mark
  ctx.fill();

  // Arms swinging against the legs.
  ctx.strokeStyle = PALETTE.minaSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, -80);
  ctx.lineTo(-17 + swing * 0.5, -52);
  ctx.moveTo(11, -80);
  ctx.lineTo(17 - swing * 0.5, -52);
  ctx.stroke();

  // Head with a braided ponytail and ribbon, a striped amber scarf,
  // and a wind-rosy cheek — Mina reads at a glance, even small.
  ctx.fillStyle = PALETTE.minaSkin;
  ctx.beginPath();
  ctx.arc(0, -100, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,140,160,0.55)';
  ctx.beginPath();
  ctx.arc(9, -95, 3.4, 0, Math.PI * 2); // rosy cheek
  ctx.fill();
  ctx.fillStyle = PALETTE.minaHair;
  ctx.beginPath();
  ctx.arc(-2, -108, 14, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  // Braid: three overlapping links swinging against the walk cycle.
  const braidSway = mina.walking ? Math.sin(mina.walkPhase * 1.3) * 3 : Math.sin(performance.now() / 700) * 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-13 - i * 1.6 + braidSway * (i * 0.4), -110 + i * 8, 5.4 - i * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.arc(-15 + braidSway, -88, 3, 0, Math.PI * 2); // ribbon at the braid's end
  ctx.fill();
  ctx.fillRect(-18 + braidSway, -90, 6, 3);
  // Striped scarf: amber with a rust stripe and fringed ends.
  ctx.fillStyle = PALETTE.minaScarf;
  ctx.beginPath();
  ctx.moveTo(-12, -90);
  ctx.lineTo(12, -90);
  ctx.lineTo(6, -76);
  ctx.lineTo(-4, -84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b5522f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -86);
  ctx.lineTo(9, -86);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(3, -78);
  ctx.lineTo(3, -73);
  ctx.moveTo(6, -78);
  ctx.lineTo(6, -73);
  ctx.stroke();
  // One visible eye on the facing side, with a lash flick.
  ctx.fillStyle = '#26303a';
  ctx.beginPath();
  ctx.arc(6, -100, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#26303a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(7, -102);
  ctx.lineTo(9.4, -103);
  ctx.stroke();
  // The scarf tail flutters behind her while she walks.
  if (mina.walking) {
    const flutter = Math.sin(mina.walkPhase * 1.6) * 4;
    ctx.fillStyle = PALETTE.minaScarf;
    ctx.beginPath();
    ctx.moveTo(-8, -84);
    ctx.lineTo(-22 - flutter, -74 + flutter * 0.4);
    ctx.lineTo(-12, -66);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
