// The clock-hands mini-puzzle: once the tide clock is wound, its
// hands still show the hour it stopped. Mina must set them to the
// tide chart's high-tide time — only then will the bell ring.
// Clicking the face turns the hands (right side: minutes, left
// side: hours), the buttons do the same, and the chart card beside
// the face always shows the target: HIGH TIDE 6:40.

import { PALETTE, FONT_STACK } from './config-game-tuning.js';
import { openDialogue } from './dialogue-choices-memory.js';

// The chart's promise: the ferry crosses on the 6:40 high tide.
export const TIDE_CHART_TARGET = { hour: 6, minute: 40, label: '6:40' };
// Where the clock stopped yesterday: ten past six.
export const CLOCK_STOPPED_AT = { hour: 6, minute: 10 };

export function createClockHands() {
  return { hour: CLOCK_STOPPED_AT.hour, minute: CLOCK_STOPPED_AT.minute };
}

export function formatClockHands(hands) {
  const mm = String(hands.minute).padStart(2, '0');
  return `${hands.hour}:${mm}`;
}

export function handsMatchTideChart(state) {
  return state.hands.hour === TIDE_CHART_TARGET.hour
    && state.hands.minute === TIDE_CHART_TARGET.minute;
}

export function openClockHandsPuzzle(state) {
  state.handsPuzzleOpen = true;
  state.handsFeedback = 'The wound clock ticks — but its hands still show yesterday. Set them to the chart.';
}

export function closeClockHandsPuzzle(state) {
  state.handsPuzzleOpen = false;
  state.ui.handsButtons = [];
}

export function advanceMinuteHand(state, sound) {
  state.hands.minute = (state.hands.minute + 5) % 60;
  if (sound) sound.handTick();
  state.handsFeedback = handsMatchTideChart(state)
    ? 'The hands read 6:40 — high tide. Ring the bell!'
    : `The hands read ${formatClockHands(state.hands)}. The chart says ${TIDE_CHART_TARGET.label}.`;
}

export function advanceHourHand(state, sound) {
  state.hands.hour = (state.hands.hour % 12) + 1;
  if (sound) sound.handTick();
  state.handsFeedback = handsMatchTideChart(state)
    ? 'The hands read 6:40 — high tide. Ring the bell!'
    : `The hands read ${formatClockHands(state.hands)}. The chart says ${TIDE_CHART_TARGET.label}.`;
}

// Ringing only works at the chart's time; a wrong ring teaches why.
export function tryRingBellAtChartTime(state, sound) {
  const f = state.flags;
  if (!handsMatchTideChart(state)) {
    if (sound) sound.strain();
    state.handsFeedback = `The bell stays silent at ${formatClockHands(state.hands)} — the ferry crosses on the ${TIDE_CHART_TARGET.label} tide.`;
    return false;
  }
  f.handsSet = true;
  f.clockRunning = true;
  f.bellRung = true;
  closeClockHandsPuzzle(state);
  if (sound) {
    if (f.promisedDoubleBell) sound.doubleBell();
    else sound.bell();
  }
  openDialogue(
    state,
    'Ferryman Darma',
    f.promisedDoubleBell
      ? 'Twice the bell spoke — once for the ferry, once for Sari\'s boat, as you promised. Now light both dock lanterns, Mina, so she can see the pier!'
      : 'The bell! She heard it — look, her lantern turns toward us. Now light both dock lanterns, Mina, so the ferry can see the pier!',
    [{ label: 'Light the lanterns', action: 'leave' }],
  );
  return true;
}

// Face geometry shared by the tower drawing and this overlay, so
// both faces always show the same hands.
export function clockHandAngles(hands) {
  const minuteAngle = (hands.minute / 60) * Math.PI * 2;
  const hourAngle = (((hands.hour % 12) + hands.minute / 60) / 12) * Math.PI * 2;
  return { minuteAngle, hourAngle };
}

const ROMAN_HOURS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

export function drawClockFaceWithHands(ctx, cx, cy, r, hands, showTargetTick) {
  ctx.save();
  ctx.fillStyle = PALETTE.clockRim;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,33,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, 0, Math.PI * 2);
  ctx.stroke();

  // Roman numerals and minute ticks, carved like Father's tide marks.
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.max(11, r * 0.2)}px ${FONT_STACK}`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillText(ROMAN_HOURS[i], cx + Math.sin(a) * r * 0.78, cy - Math.cos(a) * r * 0.78);
  }
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const inner = i % 5 === 0 ? r * 0.9 : r * 0.94;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * inner, cy - Math.cos(a) * inner);
    ctx.lineTo(cx + Math.sin(a) * r * 0.98, cy - Math.cos(a) * r * 0.98);
    ctx.stroke();
  }

  // The amber high-tide marker: where the minute hand must rest.
  if (showTargetTick) {
    const a = (TIDE_CHART_TARGET.minute / 60) * Math.PI * 2;
    ctx.strokeStyle = '#e07b2a';
    ctx.lineWidth = Math.max(4, r * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r * 0.62);
    ctx.lineTo(cx + Math.sin(a) * r * 0.97, cy - Math.cos(a) * r * 0.97);
    ctx.stroke();
    ctx.fillStyle = '#b5522f';
    ctx.font = `bold ${Math.max(12, r * 0.19)}px ${FONT_STACK}`;
    ctx.fillText(TIDE_CHART_TARGET.label, cx + Math.sin(a) * r * 0.44, cy - Math.cos(a) * r * 0.44);
  }

  const { minuteAngle, hourAngle } = clockHandAngles(hands);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(4, r * 0.075);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourAngle) * r * 0.52, cy - Math.cos(hourAngle) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = Math.max(3, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minuteAngle) * r * 0.82, cy - Math.cos(minuteAngle) * r * 0.82);
  ctx.stroke();
  ctx.fillStyle = PALETTE.selected;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(4, r * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The panel sits right of the repair checklist, so progress stays
// visible even while the hands puzzle holds the scene.
const PANEL = { x: 338, y: 74, w: 648, h: 472 };
const FACE = { x: 508, y: 286, r: 118 };
const PANEL_CX = PANEL.x + PANEL.w / 2;

function drawTideChartCard(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = '#5f3d20';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `bold 21px ${FONT_STACK}`;
  ctx.fillText('TIDE CHART', x + w / 2, y + 34);
  ctx.font = `bold 17px ${FONT_STACK}`;
  ctx.fillStyle = '#3f8ea0';
  ctx.fillText('HIGH TIDE', x + w / 2, y + 64);
  ctx.font = `bold 54px ${FONT_STACK}`;
  ctx.fillStyle = '#b5522f';
  ctx.fillText(TIDE_CHART_TARGET.label, x + w / 2, y + 122);
  ctx.strokeStyle = '#3f8ea0';
  ctx.lineWidth = 2.4;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let px = 0; px <= w - 36; px += 6) {
      const py = y + 146 + r * 18 + Math.sin(px * 0.16 + r * 1.4) * 3.4;
      if (px === 0) ctx.moveTo(x + 18 + px, py); else ctx.lineTo(x + 18 + px, py);
    }
    ctx.stroke();
  }
  ctx.font = `15px ${FONT_STACK}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The ferry crosses on this tide.', x + w / 2, y + h - 16);
  ctx.restore();
}

export function drawClockHandsPuzzle(ctx, state, t) {
  state.ui.handsButtons = [];
  if (!state.handsPuzzleOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,38,48,0.62)';
  ctx.fillRect(0, 46, 1280, 562);
  ctx.fillStyle = '#fdf3d8';
  ctx.strokeStyle = PALETTE.panelTealEdge;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `bold 27px ${FONT_STACK}`;
  ctx.fillText('Set the hands to the tide chart', PANEL_CX, PANEL.y + 42);
  ctx.font = `17px ${FONT_STACK}`;
  ctx.fillText('Click the face: right side turns minutes · left side turns hours', PANEL_CX, PANEL.y + 68);

  drawClockFaceWithHands(ctx, FACE.x, FACE.y, FACE.r, state.hands, true);
  drawTideChartCard(ctx, 678, 150, 256, 218);

  // The current reading, big and unambiguous.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 24px ${FONT_STACK}`;
  ctx.fillText(`Hands read ${formatClockHands(state.hands)}`, FACE.x, 446);
  const matched = handsMatchTideChart(state);
  ctx.font = `bold 16px ${FONT_STACK}`;
  ctx.fillStyle = matched ? '#2e7d32' : '#8a6a3b';
  ctx.fillText(matched ? 'High tide — the bell will ring!' : `Chart target ${TIDE_CHART_TARGET.label}`, 806, 396);

  // Feedback line: every attempt answers in story words.
  ctx.font = `italic 16.5px ${FONT_STACK}`;
  ctx.fillStyle = '#4a3a28';
  ctx.fillText(state.handsFeedback || '', PANEL_CX, 472);

  const buttons = [
    { id: 'minute', label: 'Minute +5', w: 148 },
    { id: 'hour', label: 'Hour +1', w: 128 },
    { id: 'ring', label: 'Ring the Bell', w: 176 },
    { id: 'back', label: 'Step Back', w: 128 },
  ];
  let bx = PANEL_CX - (buttons.reduce((sum, b) => sum + b.w, 0) + 36) / 2;
  const by = PANEL.y + PANEL.h - 58;
  for (const b of buttons) {
    const hovered = state.ui.hoverHandsButton === b.id;
    const isRing = b.id === 'ring';
    ctx.fillStyle = hovered ? PALETTE.selected : isRing ? '#b5522f' : PALETTE.panelTeal;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, b.w, 40, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hovered ? PALETTE.ink : PALETTE.cream;
    ctx.font = `bold 17px ${FONT_STACK}`;
    ctx.fillText(b.label, bx + b.w / 2, by + 26);
    state.ui.handsButtons.push({ id: b.id, x: bx, y: by, w: b.w, h: 40 });
    bx += b.w + 12;
  }
  ctx.restore();
}

export function handleClockHandsClick(state, x, y, sound) {
  if (!state.handsPuzzleOpen) return false;
  for (const b of state.ui.handsButtons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'minute') advanceMinuteHand(state, sound);
      else if (b.id === 'hour') advanceHourHand(state, sound);
      else if (b.id === 'ring') tryRingBellAtChartTime(state, sound);
      else if (b.id === 'back') closeClockHandsPuzzle(state);
      return true;
    }
  }
  // Clicking the face itself turns the hands.
  const dist = Math.hypot(x - FACE.x, y - FACE.y);
  if (dist <= FACE.r + 10) {
    if (x >= FACE.x) advanceMinuteHand(state, sound);
    else advanceHourHand(state, sound);
    return true;
  }
  return true; // the overlay holds the scene until Mina steps back
}
