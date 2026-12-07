// The cursor always says what will answer back: hovering a hotspot shows
// its verb, and with an item selected the label names the pairing.

import { PALETTE, FONT_STACK } from './config-game-tuning.js';
import { selectedItemLabel } from './inventory-pickup-use.js';

export function hoverLabelForHotspot(state, hotspot) {
  if (!hotspot) return null;
  const item = selectedItemLabel(state);
  if (item) return `Use ${item} on ${hotspot.label}`;
  const f = state.flags;
  if (hotspot.id === 'bench' && !f.hasSpectacles && !f.spectaclesGiven) return 'Take Spectacles';
  if (hotspot.id === 'crates' && f.cratesExamined && !f.hasOil) return 'Take Oil Can';
  if (hotspot.id === 'crates' && f.hasOil && !f.hasMatches) return 'Take Matches';
  if (hotspot.id === 'clock' && f.clockWound && !f.handsSet) return 'Set the Hands to 6:40';
  if (hotspot.id === 'clock' && f.oiled && f.hasKey && !f.clockWound) return 'Wind the Tide Clock';
  if (hotspot.id === 'lanternwest' || hotspot.id === 'lanterneast') {
    const lit = hotspot.id === 'lanternwest' ? f.lanternWestLit : f.lanternEastLit;
    if (lit) return `Examine ${hotspot.label} (lit)`;
    if (f.bellRung && f.hasMatches) return `Light ${hotspot.label}`;
    if (f.bellRung) return `${hotspot.label} needs Matches`;
    return `Examine ${hotspot.label} (unlit)`;
  }
  if (hotspot.id === 'darma') return 'Talk to Darma';
  return `${hotspot.verb} ${hotspot.label}`;
}

export function drawHotspotGlowAndTag(ctx, hotspot, state, t) {
  const r = hotspot.rect;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const hovered = state.hoverHotspotId === hotspot.id;
  const pulse = 0.5 + Math.sin(t * 2.6 + cx * 0.01) * 0.5;

  // A soft pulsing ring at the hotspot's feet or centre, so it reads as usable.
  ctx.save();
  ctx.strokeStyle = PALETTE.hotspotGlow;
  ctx.globalAlpha = hovered ? 0.95 : 0.45 + pulse * 0.3;
  ctx.lineWidth = hovered ? 4 : 2.6;
  ctx.beginPath();
  ctx.ellipse(cx, r.y + r.h - 6, Math.min(58, r.w / 2), 12 + pulse * 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Floating name tag: dark text on cream, readable even when shrunk.
  ctx.font = `bold 19px ${FONT_STACK}`;
  const label = hotspot.label;
  const w = ctx.measureText(label).width + 22;
  const x = hotspot.tagAt.x - w / 2;
  const y = hotspot.tagAt.y - 15;
  ctx.fillStyle = hovered ? PALETTE.selected : PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, hotspot.tagAt.x, hotspot.tagAt.y + 1);
  ctx.restore();
}

export function drawHoverLabel(ctx, state) {
  // With an item selected and no hotspot under the cursor, the carried
  // item's name rides beside the pointer so the pairing is never a guess.
  if (!state.hoverLabel && state.selectedItem && !state.dialogue) {
    const itemLabel = selectedItemLabel(state);
    const { x, y } = state.mouse;
    ctx.save();
    ctx.font = `bold 17px ${FONT_STACK}`;
    const w = ctx.measureText(itemLabel).width + 20;
    ctx.fillStyle = PALETTE.selected;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x + 14, y + 12, w, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(itemLabel, x + 14 + w / 2, y + 27);
    ctx.restore();
    return;
  }
  const label = state.hoverLabel;
  if (!label || state.dialogue) return;
  const { x, y } = state.mouse;
  ctx.save();
  ctx.font = `bold 20px ${FONT_STACK}`;
  const w = ctx.measureText(label).width + 24;
  const bx = Math.max(8, Math.min(1280 - w - 8, x + 16));
  const by = Math.max(52, y - 44);
  ctx.fillStyle = PALETTE.panelTeal;
  ctx.strokeStyle = PALETTE.panelTealEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, 34, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + w / 2, by + 18);
  ctx.restore();
}
