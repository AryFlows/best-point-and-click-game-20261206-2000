// Deterministic staged scenes for the entry screenshots (?shot=NAME).
// Each stage puts the real game state into a story moment and lets the
// real renderer paint it — the screenshots are the game's own output.

import { pickupInventoryItem } from './inventory-pickup-use.js';
import { openDialogue } from './dialogue-choices-memory.js';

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
    // Mid-game money shot: key in hand, crank oiled, whole pier readable.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    f.oiled = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'brasskey');
    state.mina.x = 560;
    state.mina.y = 505;
    state.mina.facing = 1;
    openDialogue(state, 'Mina', 'The tide clock stopped again. The ferry needs its bell before dark.', []);
    return;
  }

  if (name === 'dialogue') {
    // Talking with Darma: his plea, three choices, spectacles in hand.
    f.examinedClock = true;
    f.metDarma = true;
    pickupInventoryItem(state, 'spectacles');
    state.mina.x = 692;
    state.mina.y = 505;
    state.mina.facing = 1;
    state.darma.facing = -1;
    openDialogue(
      state,
      'Ferryman Darma',
      'My spectacles, Mina — without them the tide chart is a blur, and the ferry waits in the mist.',
      [
        { label: 'Why hasn\'t the ferry come?', action: 'ferry-why' },
        { label: 'Can you read the tide chart?', action: 'chart-before' },
        { label: 'Give Spectacles to Darma', action: 'give-spectacles' },
      ],
    );
    return;
  }

  if (name === 'puzzle') {
    // Winding the clock: Mina at the tower, key selected, hands sweeping.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    f.oiled = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'brasskey');
    state.selectedItem = 'brasskey';
    state.mina.x = 930;
    state.mina.y = 505;
    state.mina.facing = 1;
    state.clockWinding = 0.45;
    openDialogue(state, 'Mina', 'The oiled crank turns — the tide clock wakes!', []);
    return;
  }

  if (name === 'ending') {
    // The bell has rung: ferry approaching, Darma's epilogue, THE END card.
    f.examinedClock = true;
    f.metDarma = true;
    f.cratesExamined = true;
    f.spectaclesGiven = true;
    f.oiled = true;
    f.clockRunning = true;
    f.bellRung = true;
    f.ending = true;
    pickupInventoryItem(state, 'oilcan');
    pickupInventoryItem(state, 'brasskey');
    state.ferryApproach = 1;
    state.mina.x = 700;
    state.mina.y = 505;
    state.mina.facing = 1;
    openDialogue(
      state,
      'Ferryman Darma',
      'You remembered my spectacles, Mina — and the ferry remembered the way home.',
      [
        { label: 'We did it, Darma.', action: 'epilogue-thanks' },
        { label: 'Will you cross tonight?', action: 'epilogue-cross' },
        { label: 'Leave', action: 'leave' },
      ],
    );
  }
}
