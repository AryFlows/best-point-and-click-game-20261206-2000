// Deterministic staged scenes for the entry screenshots (?shot=NAME).
// Each stage puts the real game state into a story moment and lets the
// real renderer paint it — the screenshots are the game's own output:
// the repair checklist mid-progress, Darma's promise choice with his
// memory tag, the clock-hands puzzle at 6:25 chasing 6:40, and the
// lantern-lit ending with the ferry home.

import { pickupInventoryItem } from './inventory-pickup-use.js';
import { openDialogue } from './dialogue-choices-memory.js';
import { openClockHandsPuzzle } from './puzzle-clock-hands.js';

export function stageShotScene(name, state) {
  const f = state.flags;
  state.started = true;
  if (name === 'start') {
    // The untouched opening: Mina mid-pier, her first line on screen.
    state.mina.x = 560;
    state.mina.y = 505;
    openDialogue(state, 'Mina', 'The tide clock stopped again. The ferry needs its bell before dark.', []);
    return;
  }
  state.mina.walking = false;
  state.mina.pendingAction = null;

  if (name === 'cover') {
    // Mid-repair money shot: crank freed (checklist 1/4), key and
    // matches in hand, the chart's 6:40 readable, whole pier alive.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    f.promiseMade = true;
    f.promisedDoubleBell = true;
    f.oiled = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'matches');
    pickupInventoryItem(state, 'brasskey');
    state.mina.x = 560;
    state.mina.y = 505;
    state.mina.facing = 1;
    openDialogue(state, 'Mina', 'Crank\'s free. Wind the clock, set the hands to 6:40 — and ring twice for Sari.', []);
    return;
  }

  if (name === 'dialogue') {
    // The promise moment: spectacles returned, Darma reads 6:40 and
    // asks for a double toll — his memory tag shows on the box.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'matches');
    pickupInventoryItem(state, 'brasskey');
    state.mina.x = 692;
    state.mina.y = 505;
    state.mina.facing = 1;
    state.darma.facing = -1;
    openDialogue(
      state,
      'Ferryman Darma',
      'My spectacles! Now the chart reads plain: HIGH TIDE 6:40. And Mina — my daughter Sari\'s boat crosses tonight too. Ring the bell twice for her?',
      [
        { label: 'Promise: ring twice for Sari', action: 'promise-double-bell' },
        { label: 'Just tonight\'s ferry, Darma', action: 'promise-single-bell' },
        { label: 'Thank you, Darma.', action: 'chart-after' },
      ],
    );
    return;
  }

  if (name === 'puzzle') {
    // The hands mini-puzzle mid-solve: 6:25 chasing the chart's
    // 6:40, checklist showing steps 1–2 done and step 3 current.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    f.promiseMade = true;
    f.promisedDoubleBell = true;
    f.oiled = true;
    f.clockWound = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'matches');
    pickupInventoryItem(state, 'brasskey');
    state.mina.x = 930;
    state.mina.y = 505;
    state.mina.facing = 1;
    state.hands = { hour: 6, minute: 25 };
    openClockHandsPuzzle(state);
    state.handsFeedback = 'The hands read 6:25. The chart says 6:40.';
    return;
  }

  if (name === 'ending') {
    // Both lanterns lit, the double toll rung, the ferry home with
    // lit windows — checklist 4/4 and the promise kept in the card.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    f.promiseMade = true;
    f.promisedDoubleBell = true;
    f.oiled = true;
    f.clockWound = true;
    f.handsSet = true;
    f.clockRunning = true;
    f.bellRung = true;
    f.lanternWestLit = true;
    f.lanternEastLit = true;
    f.ending = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'matches');
    pickupInventoryItem(state, 'brasskey');
    state.hands = { hour: 6, minute: 40 };
    state.ferryApproach = 1;
    state.mina.x = 700;
    state.mina.y = 505;
    state.mina.facing = 1;
    openDialogue(
      state,
      'Ferryman Darma',
      'Twice the bell spoke, and both lanterns shine — Sari\'s boat and my ferry will both find this pier tonight.',
      [
        { label: 'We did it, Darma.', action: 'epilogue-thanks' },
        { label: 'Will you cross tonight?', action: 'epilogue-cross' },
        { label: 'Leave', action: 'leave' },
      ],
    );
  }
}
