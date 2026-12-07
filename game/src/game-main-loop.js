// Mina and the Tide Clock — boot, input wiring, and the fixed-step loop.
// Click to walk, click a hotspot to use it, select an item then click
// where it belongs. Keyboard: arrows/WASD walk, E interacts, 1–3 choose.

import { FIELD_1280X720, CLOCK_WIND_SECONDS, FERRY_APPROACH_SECONDS, ENDING_CARD_DELAY, CLOCK_TICK_INTERVAL, GULL_CRY_MIN_GAP } from './config-game-tuning.js';
import { drawPaintedPierScene } from './painted-scene-pier-dusk.js';
import { createMinaCharacter, walkMinaToPoint, updateMinaWalk, drawMinaCharacter } from './character-mina-walk.js';
import { createFerrymanDarma, drawFerrymanDarma } from './ferryman-darma-npc.js';
import { HOTSPOTS_PIER, hotspotAtPoint, hotspotById, nearestHotspot } from './hotspots-examine-use.js';
import { chooseDialogueOption, closeDialogue, minaSays } from './dialogue-choices-memory.js';
import { selectInventoryItem, deselectInventoryItem, pickupInventoryItem } from './inventory-pickup-use.js';
import {
  createPuzzleFlags,
  advanceTideClockPuzzle,
  useSelectedItemOnHotspot,
  giveSpectaclesToDarma,
  finishWindingClock,
} from './puzzle-tide-clock-chain.js';
import { hoverLabelForHotspot, drawHotspotGlowAndTag, drawHoverLabel } from './cursor-hover-labels.js';
import {
  drawObjectiveHud,
  drawDialogueBox,
  drawInventoryStrip,
  drawEndingCard,
  drawTitleCard,
  inventorySlotRect,
  HUD_LAYOUT,
} from './hud-objective-inventory.js';
import { createPierAmbience } from './sound-ambience-webaudio.js';
import { stageShotScene } from './shots-stage-scenes.js';
import { drawRepairChecklistHud } from './hud-repair-checklist.js';
import {
  createClockHands,
  drawClockHandsPuzzle,
  handleClockHandsClick,
  advanceMinuteHand,
  advanceHourHand,
  tryRingBellAtChartTime,
  closeClockHandsPuzzle,
} from './puzzle-clock-hands.js';
import { bothDockLanternsLit } from './puzzle-lantern-chain.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const ambience = createPierAmbience();

function freshState() {
  return {
    mina: createMinaCharacter(),
    darma: createFerrymanDarma(),
    flags: createPuzzleFlags(),
    inventory: [],
    selectedItem: null,
    dialogue: null,
    examineCounts: {},
    mouse: { x: 640, y: 360 },
    hoverHotspotId: null,
    hoverLabel: null,
    clockWinding: 0,
    hands: createClockHands(),
    handsPuzzleOpen: false,
    handsFeedback: '',
    ferryApproach: 0,
    endingTimer: 0,
    started: false,
    muted: false,
    ui: {
      choiceRects: [],
      hoverChoice: -1,
      handsButtons: [],
      hoverHandsButton: null,
      muteRect: { x: 1184, y: 626, w: 82, h: 34 },
      playAgainRect: null,
    },
  };
}

const state = freshState();

function resetGame() {
  const keepMuted = state.muted;
  Object.assign(state, freshState());
  state.muted = keepMuted;
  state.started = true;
  minaSays(state, 'The tide clock stopped again. The ferry needs its bell before dark.');
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function interactWithHotspot(hotspot) {
  if (!hotspot) return;
  const arrive = () => {
    if (state.selectedItem) {
      useSelectedItemOnHotspot(state, hotspot.id, ambience);
    } else {
      advanceTideClockPuzzle(state, hotspot.id, ambience);
    }
    setStatus(state.dialogue ? state.dialogue.text : hotspot.label);
  };
  const dist = Math.hypot(state.mina.x - hotspot.walkTo.x, state.mina.y - hotspot.walkTo.y);
  if (dist < 14) {
    arrive();
  } else {
    walkMinaToPoint(state.mina, hotspot.walkTo.x, hotspot.walkTo.y, arrive);
  }
}

function handleChoice(index) {
  const action = chooseDialogueOption(state, index);
  if (action === 'give-spectacles') giveSpectaclesToDarma(state, ambience);
}

function pointInRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function handleClick(x, y) {
  ambience.unlock();
  if (!state.started) {
    state.started = true;
    minaSays(state, 'The tide clock stopped again. The ferry needs its bell before dark.');
    return;
  }
  // The clock-hands puzzle holds the scene until Mina steps back.
  if (state.handsPuzzleOpen) {
    handleClockHandsClick(state, x, y, ambience);
    setStatus(state.handsFeedback || 'Set the hands to 6:40');
    return;
  }
  if (state.flags.ending && pointInRect(x, y, state.ui.playAgainRect)) {
    resetGame();
    return;
  }
  if (pointInRect(x, y, state.ui.muteRect)) {
    state.muted = !state.muted;
    ambience.setMuted(state.muted);
    return;
  }
  // Dialogue choices first, then click-to-continue for plain lines.
  if (state.dialogue && state.dialogue.choices.length > 0) {
    for (const r of state.ui.choiceRects) {
      if (pointInRect(x, y, r)) {
        handleChoice(r.index);
        return;
      }
    }
    return; // a choice is waiting; scene clicks wait with it
  }
  if (state.dialogue && state.dialogue.choices.length === 0) {
    closeDialogue(state);
    // fall through: the same click may also walk or interact
  }
  // Inventory slots select / deselect.
  for (let i = 0; i < state.inventory.length; i++) {
    if (pointInRect(x, y, inventorySlotRect(i))) {
      selectInventoryItem(state, state.inventory[i]);
      return;
    }
  }
  if (y >= HUD_LAYOUT.inventory.y) return; // clicks on the strip stop here
  const hotspot = hotspotAtPoint(x, y);
  if (hotspot) {
    interactWithHotspot(hotspot);
  } else if (y > HUD_LAYOUT.objective.h) {
    walkMinaToPoint(state.mina, x, Math.max(y, 462));
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD_1280X720.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD_1280X720.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  state.mouse = p;
  const hotspot = p.y < HUD_LAYOUT.inventory.y ? hotspotAtPoint(p.x, p.y) : null;
  state.hoverHotspotId = hotspot ? hotspot.id : null;
  state.hoverLabel = hotspot ? hoverLabelForHotspot(state, hotspot) : null;
  state.ui.hoverChoice = -1;
  for (const r of state.ui.choiceRects) {
    if (pointInRect(p.x, p.y, r)) state.ui.hoverChoice = r.index;
  }
  state.ui.hoverHandsButton = null;
  for (const b of state.ui.handsButtons) {
    if (pointInRect(p.x, p.y, b)) state.ui.hoverHandsButton = b.id;
  }
  canvas.style.cursor = hotspot || state.ui.hoverChoice >= 0 || state.ui.hoverHandsButton ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  state.mouse = p;
  handleClick(p.x, p.y);
});

const heldKeys = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  heldKeys.add(key);
  // Hands-puzzle keys: M turns minutes, H turns hours, Enter rings.
  if (state.handsPuzzleOpen) {
    if (key === 'm') advanceMinuteHand(state, ambience);
    else if (key === 'h') advanceHourHand(state, ambience);
    else if (key === 'enter' || key === 'e') tryRingBellAtChartTime(state, ambience);
    else if (key === 'escape') closeClockHandsPuzzle(state);
    setStatus(state.handsFeedback || 'Set the hands to 6:40');
    return;
  }
  if (key === 'escape') {
    if (state.selectedItem) deselectInventoryItem(state);
    else if (state.dialogue && state.dialogue.choices.length === 0) closeDialogue(state);
  } else if (key === 'e' || key === 'enter') {
    if (!state.started) {
      state.started = true;
      minaSays(state, 'The tide clock stopped again. The ferry needs its bell before dark.');
    } else if (state.flags.ending) {
      resetGame();
    } else if (state.dialogue && state.dialogue.choices.length === 0) {
      closeDialogue(state);
    } else if (!state.dialogue) {
      const near = nearestHotspot(state);
      if (near) interactWithHotspot(near);
    }
  } else if (['1', '2', '3', '4', '5'].includes(key)) {
    if (state.dialogue && state.dialogue.choices.length > 0) handleChoice(Number(key) - 1);
  }
});
window.addEventListener('keyup', (event) => heldKeys.delete(event.key.toLowerCase()));

function updateKeyboardWalk(dt) {
  let dx = 0;
  let dy = 0;
  if (heldKeys.has('arrowleft') || heldKeys.has('a')) dx -= 1;
  if (heldKeys.has('arrowright') || heldKeys.has('d')) dx += 1;
  if (heldKeys.has('arrowup') || heldKeys.has('w')) dy -= 1;
  if (heldKeys.has('arrowdown') || heldKeys.has('s')) dy += 1;
  if (dx === 0 && dy === 0) return;
  const len = Math.hypot(dx, dy);
  walkMinaToPoint(state.mina, state.mina.x + (dx / len) * 90, state.mina.y + (dy / len) * 40);
}

function update(dt) {
  if (!state.handsPuzzleOpen) updateKeyboardWalk(dt);
  updateMinaWalk(state.mina, dt);
  if (state.clockWinding > 0 && !state.flags.clockRunning) {
    state.clockWinding += dt / CLOCK_WIND_SECONDS;
    if (state.clockWinding >= 1) finishWindingClock(state, ambience);
  }
  // The bell turns the ferry toward the pier; both lanterns lit
  // draw her all the way in. The ending waits for her arrival.
  if (state.flags.bellRung && bothDockLanternsLit(state) && state.ferryApproach < 1) {
    state.ferryApproach = Math.min(1, state.ferryApproach + dt / FERRY_APPROACH_SECONDS);
  }
  if (state.flags.bellRung && bothDockLanternsLit(state) && state.ferryApproach >= 1 && !state.flags.ending) {
    state.endingTimer += dt;
    if (state.endingTimer > ENDING_CARD_DELAY) state.flags.ending = true;
  }
  // Ambient life: the running clock ticks; a gull calls now and then.
  if (state.flags.clockRunning) {
    state.tickTimer = (state.tickTimer || 0) + dt;
    if (state.tickTimer >= CLOCK_TICK_INTERVAL) {
      state.tickTimer = 0;
      ambience.tick();
    }
  }
  state.gullTimer = (state.gullTimer || 0) + dt;
  if (state.started && state.gullTimer > GULL_CRY_MIN_GAP + (state.gullSeed || 0)) {
    state.gullTimer = 0;
    state.gullSeed = Math.random() * 18;
    ambience.gull();
  }
}

function draw(t) {
  ctx.save();
  const scale = canvas.width / FIELD_1280X720.width;
  ctx.scale(scale, scale);
  drawPaintedPierScene(ctx, state, t);
  for (const h of HOTSPOTS_PIER) drawHotspotGlowAndTag(ctx, h, state, t);
  drawFerrymanDarma(ctx, state.darma, state, t);
  drawMinaCharacter(ctx, state.mina);
  drawObjectiveHud(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawEndingCard(ctx, state, t);
  drawTitleCard(ctx, state);
  drawClockHandsPuzzle(ctx, state, t);
  // The repair checklist draws last so its progress stays bright
  // even while the hands puzzle dims the scene behind it.
  drawRepairChecklistHud(ctx, state);
  if (!state.handsPuzzleOpen) drawHoverLabel(ctx, state);
  ctx.restore();
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.floor(window.innerWidth * dpr);
  const h = Math.floor((w * FIELD_1280X720.height) / FIELD_1280X720.width);
  canvas.width = w;
  canvas.height = h;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${Math.floor(window.innerWidth * 0.5625)}px`;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Shot mode: stage a deterministic scene, paint twice, then signal ready.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) stageShotScene(shotName, state);

let lastTime = performance.now();
let paints = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shotName) update(dt);
  draw(now / 1000);
  paints += 1;
  if (shotName && paints >= 2) window.__shotReady = true;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Test hooks for the playtest driver (harmless in normal play).
window.__pac = {
  state,
  hotspots: HOTSPOTS_PIER,
  clickAt(x, y) {
    handleClick(x, y);
  },
  chooseDialogue(i) {
    handleChoice(i);
  },
  useItemOn(itemId, hotspotId) {
    state.selectedItem = itemId;
    useSelectedItemOnHotspot(state, hotspotId, ambience);
  },
  giveItem(itemId) {
    pickupInventoryItem(state, itemId);
  },
  interact(hotspotId) {
    const h = hotspotById(hotspotId);
    if (h) interactWithHotspot(h);
  },
  advanceHands(kind) {
    if (kind === 'minute') advanceMinuteHand(state, ambience);
    else if (kind === 'hour') advanceHourHand(state, ambience);
  },
  ringBell() {
    return tryRingBellAtChartTime(state, ambience);
  },
  reset() {
    resetGame();
  },
};
