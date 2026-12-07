// Visible puzzle progress: the "Tide Clock Repair" checklist panel.
// Judges and players alike can read the whole repair at a glance —
// four story steps, each box ticking itself as Mina completes it:
// free the crank, wind the clock, set the hands to the tide chart,
// then light the dock lanterns so the ferry can see the pier.

import { PALETTE, FONT_STACK } from './config-game-tuning.js';
import { lanternsLitCount } from './puzzle-lantern-chain.js';

// The four repair steps in story order. `done` reads live puzzle
// flags, so the panel can never disagree with the game state.
export const REPAIR_CHECKLIST_STEPS = [
  {
    id: 'free-crank',
    label: 'Free the rusted crank',
    hint: 'Oil Can on the Tide Clock',
    done: (f) => f.oiled === true,
  },
  {
    id: 'wind-clock',
    label: 'Wind the clock',
    hint: 'Brass Key on the Tide Clock',
    done: (f) => f.clockWound === true,
  },
  {
    id: 'set-hands',
    label: 'Set the hands to the tide chart',
    hint: 'HIGH TIDE 6:40 — click the hands',
    done: (f) => f.handsSet === true,
  },
  {
    id: 'light-lanterns',
    label: 'Light the dock lanterns',
    hint: 'Matches on both pier lanterns',
    done: (f) => f.lanternWestLit === true && f.lanternEastLit === true,
  },
];

export function repairStepStates(state) {
  const f = state.flags;
  let currentFound = false;
  return REPAIR_CHECKLIST_STEPS.map((step) => {
    const done = step.done(f);
    const current = !done && !currentFound;
    if (current) currentFound = true;
    return { ...step, done, current };
  });
}

export function repairProgressCount(state) {
  return repairStepStates(state).filter((s) => s.done).length;
}

const PANEL = { x: 14, y: 56, w: 316, h: 184 };
const ROW_H = 36;

export function drawRepairChecklistHud(ctx, state) {
  if (!state.started) return;
  const steps = repairStepStates(state);
  const doneCount = steps.filter((s) => s.done).length;
  ctx.save();

  // Panel body: deep teal card with an amber edge, readable over sky.
  ctx.fillStyle = 'rgba(23,65,79,0.94)';
  ctx.strokeStyle = PALETTE.panelTealEdge;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.fill();
  ctx.stroke();

  // Title row with the running count, so progress reads in one glance.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 19px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tide Clock Repair', PANEL.x + 14, PANEL.y + 20);
  ctx.textAlign = 'right';
  ctx.font = `bold 17px ${FONT_STACK}`;
  ctx.fillStyle = doneCount === 4 ? '#9fe8a8' : PALETTE.panelTealEdge;
  ctx.fillText(`${doneCount} / 4`, PANEL.x + PANEL.w - 14, PANEL.y + 20);
  ctx.strokeStyle = 'rgba(246,193,119,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 12, PANEL.y + 34);
  ctx.lineTo(PANEL.x + PANEL.w - 12, PANEL.y + 34);
  ctx.stroke();

  steps.forEach((step, i) => {
    const rowY = PANEL.y + 52 + i * ROW_H;
    const boxX = PANEL.x + 14;
    const boxY = rowY - 9;

    // The current step glows amber; finished steps settle to green.
    if (step.current) {
      ctx.fillStyle = 'rgba(246,193,119,0.2)';
      ctx.beginPath();
      ctx.roundRect(PANEL.x + 7, rowY - 15, PANEL.w - 14, 30, 8);
      ctx.fill();
    }

    // Checkbox: empty square, or a green tick once the step is done.
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = step.done ? '#9fe8a8' : step.current ? PALETTE.panelTealEdge : 'rgba(255,246,227,0.6)';
    ctx.fillStyle = step.done ? 'rgba(88,168,96,0.35)' : 'rgba(255,246,227,0.08)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, 18, 18, 4);
    ctx.fill();
    ctx.stroke();
    if (step.done) {
      ctx.strokeStyle = '#bff2c4';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(boxX + 4, boxY + 9);
      ctx.lineTo(boxX + 8, boxY + 13);
      ctx.lineTo(boxX + 15, boxY + 4);
      ctx.stroke();
    }

    // Step label; the lantern step carries its live 0/2 → 2/2 count.
    let label = step.label;
    if (step.id === 'light-lanterns' && !step.done) {
      label = `${step.label} (${lanternsLitCount(state)}/2)`;
    }
    ctx.textAlign = 'left';
    ctx.font = step.current ? `bold 16.5px ${FONT_STACK}` : `16.5px ${FONT_STACK}`;
    ctx.fillStyle = step.done ? '#bff2c4' : step.current ? PALETTE.cream : 'rgba(255,246,227,0.82)';
    ctx.fillText(label, boxX + 28, rowY);

    // The current step's one-line hint: what to do next, in story words.
    if (step.current) {
      ctx.font = `italic 13px ${FONT_STACK}`;
      ctx.fillStyle = '#ffd98a';
      ctx.fillText(step.hint, boxX + 28, rowY + 14);
    }
  });

  ctx.restore();
}
