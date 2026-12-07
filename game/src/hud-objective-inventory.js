// The always-visible HUD: objective line on top, dialogue box with
// choices, and the inventory strip along the bottom with drawn icons.

import { PALETTE, FONT_STACK, OBJECTIVE_STAGES } from './config-game-tuning.js';
import { objectiveStageIndex, puzzleChainSpectaclesOilKeyClockBell } from './puzzle-tide-clock-chain.js';
import { INVENTORY_ITEMS, drawInventoryIcon } from './inventory-pickup-use.js';
import { darmaMemoryTag } from './dialogue-choices-memory.js';

export const HUD_LAYOUT = {
  objective: { x: 0, y: 0, w: 1280, h: 46 },
  dialogue: { x: 24, y: 498, w: 880, h: 102 },
  inventory: { x: 0, y: 608, w: 1280, h: 112 },
  slotSize: 76,
  slotGap: 12,
  slotStartX: 172,
};

export function drawObjectiveHud(ctx, state) {
  const o = HUD_LAYOUT.objective;
  ctx.save();
  ctx.fillStyle = 'rgba(23,65,79,0.92)';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = PALETTE.panelTealEdge;
  ctx.fillRect(o.x, o.y + o.h - 3, o.w, 3);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 22px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(OBJECTIVE_STAGES[objectiveStageIndex(state)], 20, o.y + 24);
  ctx.font = `bold 18px ${FONT_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText('Mina and the Tide Clock', 1260, o.y + 24);
  // Story progress pips: spectacles, key, oil, clock, bell.
  const chain = puzzleChainSpectaclesOilKeyClockBell(state);
  const pips = [chain.spectacles, chain.key, chain.oil, chain.clock, chain.bell];
  pips.forEach((done, i) => {
    ctx.fillStyle = done ? PALETTE.selected : 'rgba(255,246,227,0.3)';
    ctx.beginPath();
    ctx.arc(880 + i * 26, o.y + 24, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawDialogueBox(ctx, state) {
  const d = state.dialogue;
  state.ui.choiceRects = [];
  if (!d) return;
  const base = HUD_LAYOUT.dialogue;
  // Measure the choice row first: with four choices the box grows upward
  // by one row instead of letting buttons spill past its edge.
  ctx.font = `bold 17px ${FONT_STACK}`;
  let choiceRows = 1;
  if (d.choices.length > 0) {
    let measureX = base.x + 18;
    d.choices.forEach((choice, i) => {
      const w = ctx.measureText(`${i + 1}. ${choice.label}`).width + 22;
      if (measureX + w > base.x + base.w - 14 && measureX > base.x + 18) {
        choiceRows += 1;
        measureX = base.x + 18;
      }
      measureX += w + 10;
    });
  }
  // Long lines with choices also grow the box, so text never slides
  // underneath the choice buttons.
  ctx.font = `24px ${FONT_STACK}`;
  const probeLines = wrapText(ctx, d.text, base.w - 40);
  const textGrow = probeLines.length > 2 && d.choices.length > 0 ? 16 : 0;
  const grow = (choiceRows - 1) * 34 + textGrow;
  const b = { x: base.x, y: base.y - grow, w: base.w, h: base.h + grow };
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.stroke();
  // Speaker name plate.
  ctx.fillStyle = PALETTE.panelTeal;
  ctx.beginPath();
  ctx.roundRect(b.x + 14, b.y - 14, 230, 30, 9);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 19px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(d.speaker, b.x + 28, b.y + 2);
  // Darma's memory tag: while he speaks, the box itself shows what
  // he remembers — the NPC-memory mechanic, visible at a glance.
  if (d.speaker === 'Ferryman Darma') {
    const tag = darmaMemoryTag(state);
    if (tag) {
      ctx.font = `bold 14.5px ${FONT_STACK}`;
      const tagW = ctx.measureText(tag).width + 24;
      const tagX = b.x + b.w - tagW - 14;
      ctx.fillStyle = '#f6c177';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tagX, b.y - 14, tagW, 30, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'center';
      ctx.fillText(tag, tagX + tagW / 2, b.y + 2);
      ctx.textAlign = 'left';
    }
  }
  // The line itself, big enough to read at thumbnail size. Long lines
  // step down a size so three lines still fit above the choice row.
  ctx.fillStyle = PALETTE.ink;
  const hasChoices = d.choices.length > 0;
  ctx.font = hasChoices ? `22px ${FONT_STACK}` : `24px ${FONT_STACK}`;
  let lines = wrapText(ctx, d.text, b.w - 40);
  let lineHeight = hasChoices ? 25 : 28;
  let firstLineY = hasChoices ? 30 : 34;
  if (lines.length > 2) {
    ctx.font = `20px ${FONT_STACK}`;
    lines = wrapText(ctx, d.text, b.w - 40);
    lineHeight = 23;
    firstLineY = 28;
  }
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, b.x + 20, b.y + firstLineY + i * lineHeight);
  });
  // Choice buttons under the text, wrapping to a second row if needed.
  if (d.choices.length > 0) {
    ctx.font = `bold 17px ${FONT_STACK}`;
    let cx = b.x + 18;
    let cy = b.y + b.h - 36 - grow;
    d.choices.forEach((choice, i) => {
      const label = `${i + 1}. ${choice.label}`;
      const w = ctx.measureText(label).width + 22;
      if (cx + w > b.x + b.w - 14 && cx > b.x + 18) {
        cx = b.x + 18;
        cy += 34;
      }
      const hovered = state.ui.hoverChoice === i;
      ctx.fillStyle = hovered ? PALETTE.selected : PALETTE.panelTeal;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, w, 30, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hovered ? PALETTE.ink : PALETTE.cream;
      ctx.fillText(label, cx + 11, cy + 16);
      state.ui.choiceRects.push({ x: cx, y: cy, w, h: 30, index: i });
      cx += w + 10;
    });
  } else {
    ctx.font = `italic 17px ${FONT_STACK}`;
    ctx.fillStyle = '#5a6a72';
    ctx.fillText('Click anywhere to continue', b.x + 20, b.y + b.h - 20);
  }
  ctx.restore();
}

export function inventorySlotRect(index) {
  const inv = HUD_LAYOUT.inventory;
  return {
    x: HUD_LAYOUT.slotStartX + index * (HUD_LAYOUT.slotSize + HUD_LAYOUT.slotGap),
    y: inv.y + 12,
    w: HUD_LAYOUT.slotSize,
    h: 62,
  };
}

export function drawInventoryStrip(ctx, state) {
  const inv = HUD_LAYOUT.inventory;
  ctx.save();
  ctx.fillStyle = 'rgba(23,65,79,0.96)';
  ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.fillStyle = PALETTE.panelTealEdge;
  ctx.fillRect(inv.x, inv.y, inv.w, 3);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 20px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Inventory', 20, inv.y + 32);
  ctx.font = `14px ${FONT_STACK}`;
  ctx.fillStyle = '#cfe3e0';
  ctx.fillText(state.selectedItem ? 'Click where to use it' : 'Click an item to select', 20, inv.y + 56);

  const slots = Math.max(4, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const r = inventorySlotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#f6c177' : 'rgba(255,246,227,0.14)';
    ctx.strokeStyle = selected ? PALETTE.selected : 'rgba(255,246,227,0.55)';
    ctx.lineWidth = selected ? 3.4 : 2;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.stroke();
    if (itemId) {
      drawInventoryIcon(ctx, itemId, r.x + r.w / 2, r.y + 22, 0.85);
      ctx.fillStyle = selected ? PALETTE.ink : PALETTE.cream;
      ctx.font = `bold 14px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.fillText(INVENTORY_ITEMS[itemId].label, r.x + r.w / 2, r.y + 48);
    }
  }

  // Help line + mute button on the right of the strip.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `18px ${FONT_STACK}`;
  ctx.fillText('Click: walk & use  •  E: interact  •  Select an item, then click where to use it', 1168, inv.y + 34);
  ctx.font = `16px ${FONT_STACK}`;
  ctx.fillStyle = '#cfe3e0';
  ctx.fillText('Arrows/WASD walk  •  1–5 dialogue  •  M/H hands  •  Esc: deselect', 1168, inv.y + 60);
  const mb = state.ui.muteRect;
  ctx.fillStyle = state.muted ? '#8a4a3b' : PALETTE.panelTeal;
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mb.x, mb.y, mb.w, mb.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 16px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'Sound: OFF' : 'Sound: ON', mb.x + mb.w / 2, mb.y + mb.h / 2 + 1);
  ctx.restore();
}

export function drawEndingCard(ctx, state, t) {
  if (!state.flags.ending) return;
  ctx.save();
  // A light dim only: the lit lanterns and the arriving ferry
  // must stay vivid around the card — they are the ending.
  ctx.fillStyle = 'rgba(23,65,79,0.26)';
  ctx.fillRect(0, 46, 1280, 452);
  const w = 560;
  const h = 240;
  const x = 640 - w / 2;
  const y = 118;
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.panelTealEdge;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `bold 52px ${FONT_STACK}`;
  ctx.fillText('THE END', 640, y + 70);
  ctx.font = `21px ${FONT_STACK}`;
  // The epilogue keeps Mina's promise: a double toll for Sari's
  // boat reads differently from one true toll for the ferry.
  if (state.flags.promisedDoubleBell) {
    ctx.fillText('The bell rang twice — for the ferry,', 640, y + 110);
    ctx.fillText('and for Sari\'s boat — and both lanterns', 640, y + 138);
    ctx.fillText('guided them home through the dusk.', 640, y + 166);
  } else {
    ctx.fillText('The bell rang true at 6:40, both lanterns', 640, y + 110);
    ctx.fillText('shone, and the ferry came home —', 640, y + 138);
    ctx.fillText('Mina kept the pier\'s promise.', 640, y + 166);
  }
  const btn = { x: 640 - 110, y: y + 180, w: 220, h: 46 };
  state.ui.playAgainRect = btn;
  ctx.fillStyle = PALETTE.selected;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 23px ${FONT_STACK}`;
  ctx.fillText('Play Again', 640, btn.y + 30);
  ctx.restore();
}

export function drawTitleCard(ctx, state) {
  if (state.started) return;
  ctx.save();
  ctx.fillStyle = 'rgba(23,65,79,0.45)';
  ctx.fillRect(0, 46, 1280, 562);
  const w = 620;
  const h = 210;
  const x = 640 - w / 2;
  const y = 180;
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.panelTealEdge;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `bold 44px ${FONT_STACK}`;
  ctx.fillText('Mina and the Tide Clock', 640, y + 72);
  ctx.font = `21px ${FONT_STACK}`;
  ctx.fillText('Restart the tide clock so its bell can', 640, y + 110);
  ctx.fillText('guide the evening ferry home before dark.', 640, y + 138);
  ctx.font = `16px ${FONT_STACK}`;
  ctx.fillStyle = '#5a6a72';
  ctx.fillText('Oil the crank · wind the clock · set the hands to 6:40 · light the lanterns', 640, y + 164);
  ctx.font = `bold 23px ${FONT_STACK}`;
  ctx.fillStyle = '#b5522f';
  ctx.fillText('Click to begin', 640, y + 192);
  ctx.restore();
}
