// The inventory strip: pick items up, select one, then click where to
// use it. Wrong uses answer with a story hint, never a dead refusal.

export const INVENTORY_ITEMS = {
  spectacles: { id: 'spectacles', label: 'Spectacles', short: 'Darma\'s spectacles' },
  oilcan: { id: 'oilcan', label: 'Oil Can', short: 'lamp oil, half full' },
  matches: { id: 'matches', label: 'Matches', short: 'a matchbox for the dock lanterns' },
  brasskey: { id: 'brasskey', label: 'Brass Key', short: 'the clock\'s winding key' },
};

export function pickupInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  if (itemId === 'spectacles') state.flags.hasSpectacles = true;
  if (itemId === 'oilcan') state.flags.hasOil = true;
  if (itemId === 'matches') state.flags.hasMatches = true;
  if (itemId === 'brasskey') state.flags.hasKey = true;
}

export function removeInventoryItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
  if (itemId === 'spectacles') state.flags.hasSpectacles = false;
}

export function selectInventoryItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}

export function deselectInventoryItem(state) {
  state.selectedItem = null;
}

export function selectedItemLabel(state) {
  return state.selectedItem ? INVENTORY_ITEMS[state.selectedItem].label : null;
}

// A one-line description for the selected item, shown beside the cursor
// so the player always knows what they are carrying and why it matters.
export function describeInventoryItem(itemId) {
  const item = INVENTORY_ITEMS[itemId];
  if (!item) return '';
  return `${item.label} — ${item.short}`;
}

// Drawn icons, so the strip reads without any image files.
export function drawInventoryIcon(ctx, itemId, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (itemId === 'spectacles') {
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-11, 0, 9, 0, Math.PI * 2);
    ctx.arc(11, 0, 9, 0, Math.PI * 2);
    ctx.moveTo(-2, -2);
    ctx.lineTo(2, -2);
    ctx.moveTo(-20, -2);
    ctx.lineTo(-27, -8);
    ctx.moveTo(20, -2);
    ctx.lineTo(27, -8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(180,220,230,0.5)';
    ctx.beginPath();
    ctx.arc(-11, 0, 7, 0, Math.PI * 2);
    ctx.arc(11, 0, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oilcan') {
    ctx.fillStyle = '#b5522f';
    ctx.fillRect(-14, -6, 26, 22);
    ctx.fillStyle = '#8f3d20';
    ctx.fillRect(-14, -6, 26, 6);
    ctx.strokeStyle = '#6e2f16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(24, -16);
    ctx.stroke();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.arc(26, -17, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6e2f16';
    ctx.beginPath();
    ctx.arc(-16, 4, 7, Math.PI * 0.5, Math.PI * 1.6);
    ctx.stroke();
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 10);
  } else if (itemId === 'brasskey') {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-12, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 9);
    ctx.moveTo(24, 0);
    ctx.lineTo(24, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(-15, -4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'matches') {
    // A matchbox with two matches leaning out, tips ready to strike.
    ctx.fillStyle = '#b5522f';
    ctx.fillRect(-18, -4, 36, 18);
    ctx.fillStyle = '#8f3d20';
    ctx.fillRect(-18, -4, 36, 5);
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, 10);
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-11, -17);
    ctx.moveTo(4, -4);
    ctx.lineTo(2, -19);
    ctx.stroke();
    ctx.fillStyle = '#c23b2a';
    ctx.beginPath();
    ctx.arc(-11, -18, 3.2, 0, Math.PI * 2);
    ctx.arc(2, -20, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(2, -21, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
