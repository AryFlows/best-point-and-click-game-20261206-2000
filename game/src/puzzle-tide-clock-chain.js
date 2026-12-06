// The story puzzle chain: Spectacles → Darma reads the chart → Brass Key
// → Oil frees the crank → Key winds the clock → the bell brings the ferry.
// Every step is motivated by what the characters say, never by guessing.

import { examineHotspot } from './hotspots-examine-use.js';
import { pickupInventoryItem, removeInventoryItem } from './inventory-pickup-use.js';
import { openDialogue, minaSays, startDialogueWithDarma } from './dialogue-choices-memory.js';

export function createPuzzleFlags() {
  return {
    examinedClock: false,
    metDarma: false,
    hasSpectacles: false,
    spectaclesGiven: false,
    hasOil: false,
    hasKey: false,
    oiled: false,
    clockRunning: false,
    bellRung: false,
    ending: false,
    cratesExamined: false,
    benchExamined: false,
  };
}

export function objectiveStageIndex(state) {
  const f = state.flags;
  if (f.bellRung) return 5;
  if (f.oiled && f.hasKey) return 4;
  if (f.hasKey) return 3;
  if (f.hasSpectacles) return 2;
  if (f.examinedClock) return 1;
  return 0;
}

// Clicking a hotspot with nothing selected: its story default action.
export function advanceTideClockPuzzle(state, hotspotId, sound) {
  const f = state.flags;
  switch (hotspotId) {
    case 'clock': {
      f.examinedClock = true;
      if (f.clockRunning) {
        minaSays(state, 'The tide clock ticks again, steady as a heartbeat. The bell will ring the ferry home.');
      } else if (f.oiled && f.hasKey) {
        minaSays(state, 'The crank turns freely now. The Brass Key, a steady wind — and the bell will speak.');
      } else if (f.oiled) {
        minaSays(state, 'Oiled and ready, but the winding key is still missing. Darma kept it safe — he said so himself.');
      } else {
        minaSays(state, examineHotspot(state, 'clock'));
      }
      return;
    }
    case 'darma':
      startDialogueWithDarma(state);
      return;
    case 'crates': {
      if (!f.hasOil && !f.cratesExamined) {
        f.cratesExamined = true;
        minaSays(state, examineHotspot(state, 'crates'));
      } else if (!f.hasOil) {
        pickupInventoryItem(state, 'oilcan');
        if (sound) sound.pickup();
        minaSays(state, 'An oil can, half full of lamp oil. Just what a rusted crank is dreaming of.');
      } else {
        minaSays(state, examineHotspot(state, 'crates'));
      }
      return;
    }
    case 'bench': {
      if (!f.hasSpectacles && !f.spectaclesGiven) {
        pickupInventoryItem(state, 'spectacles');
        if (sound) sound.pickup();
        minaSays(state, 'Spectacles! Darma\'s, by the scratched lenses. He\'ll read that chart yet.');
      } else {
        minaSays(state, examineHotspot(state, 'bench'));
      }
      return;
    }
    case 'bell':
      minaSays(state, examineHotspot(state, 'bell'));
      return;
    case 'sea':
      minaSays(state, examineHotspot(state, 'sea'));
      return;
    default:
      return;
  }
}

// Using the selected inventory item on a hotspot.
export function useSelectedItemOnHotspot(state, hotspotId, sound) {
  const f = state.flags;
  const item = state.selectedItem;
  if (!item) return false;
  state.selectedItem = null;

  if (item === 'spectacles' && hotspotId === 'darma') {
    giveSpectaclesToDarma(state, sound);
    return true;
  }
  if (item === 'oilcan' && hotspotId === 'clock') {
    if (f.clockRunning) {
      minaSays(state, 'The clock is already singing. Save the oil for the lanterns.');
    } else if (f.oiled) {
      minaSays(state, 'The crank is already slick and free. It wants the key now, not more oil.');
    } else {
      f.oiled = true;
      if (sound) sound.squeak();
      minaSays(state, 'A drop of oil, a squeak, a sigh — the crank turns freely now. The Brass Key can do its work.');
    }
    return true;
  }
  if (item === 'brasskey' && hotspotId === 'clock') {
    if (f.clockRunning) {
      minaSays(state, 'Already wound and ticking. Listen — the bell is doing the rest.');
    } else if (!f.oiled) {
      if (sound) sound.strain();
      minaSays(state, 'The key fits, but the crank is rusted stiff — oil first, or the teeth will strain.');
    } else {
      windTheTideClock(state, sound);
    }
    return true;
  }
  // Story hints for every other pairing — the game always answers.
  const hints = {
    'spectacles:clock': 'The clock face is big and clear. It\'s Darma\'s eyes that need these, not the clock\'s.',
    'spectacles:crates': 'Through the lenses, the crates are just bigger crates. Darma is the one squinting tonight.',
    'spectacles:bench': 'Back on the bench? Darma has been hunting these all afternoon.',
    'spectacles:bell': 'The bell doesn\'t read. Darma does — once he can see the chart.',
    'spectacles:sea': 'The ferry is blurry through these too. They belong on Darma\'s nose.',
    'oilcan:darma': 'Darma waves it off: "Oil the clock\'s crank, Mina, not the ferryman."',
    'oilcan:crates': 'The crates are dry and happy. The rusted clock crank is the thirsty one.',
    'oilcan:bench': 'The bench creaks, but it isn\'t rusted shut. The tide clock\'s crank is.',
    'oilcan:bell': 'The bell swings freely already — it\'s the clock that must turn it. Oil the crank.',
    'oilcan:sea': 'The sea has oil enough of its own kind. The clock crank is the rusty one.',
    'brasskey:darma': 'Darma smiles: "Keep it, Mina. The clock is yours to wind tonight."',
    'brasskey:crates': 'No lock on these crates — just rope and Father\'s stencil. The key belongs to the clock.',
    'brasskey:bench': 'The bench has no keyhole, only carved names. The tide clock is waiting for this key.',
    'brasskey:bell': 'The bell has no keyhole. Wind the clock, and the clock will ring it.',
    'brasskey:sea': 'Throw the key in the sea? The ferry would never forgive us. The clock, Mina.',
  };
  minaSays(state, hints[`${item}:${hotspotId}`] || 'That belongs to another part of the story. The clock, the chart, the bell — in that order.');
  return true;
}

export function giveSpectaclesToDarma(state, sound) {
  const f = state.flags;
  if (!f.hasSpectacles || f.spectaclesGiven) return;
  removeInventoryItem(state, 'spectacles');
  f.spectaclesGiven = true;
  f.metDarma = true;
  pickupInventoryItem(state, 'brasskey');
  if (sound) sound.chime();
  openDialogue(
    state,
    'Ferryman Darma',
    'My spectacles! Mina, you remembered. Now — the chart: high tide within the hour. Take the Brass Key from my coat; wind the clock, and I\'ll bring the ferry home.',
    [
      { label: 'Thank you, Darma.', action: 'chart-after' },
      { label: 'Leave', action: 'leave' },
    ],
  );
}

export function windTheTideClock(state, sound) {
  state.clockWinding = 0.0001; // the main loop animates the sweep from here
  if (sound) sound.wind();
  minaSays(state, 'The oiled crank turns — the tide clock wakes!');
}

export function finishWindingClock(state, sound) {
  const f = state.flags;
  f.clockRunning = true;
  f.bellRung = true;
  state.clockWinding = 0;
  if (sound) sound.bell();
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

export function puzzleChainSpectaclesOilKeyClockBell(state) {
  const f = state.flags;
  return {
    spectacles: f.spectaclesGiven,
    key: f.hasKey,
    oil: f.oiled,
    clock: f.clockRunning,
    bell: f.bellRung,
  };
}

export function checkFerryEnding(state) {
  return state.flags.bellRung && state.ferryApproach >= 1;
}

// The next story beat in plain words — the HUD's progress pips and any
// future hint system read the chain from this one place.
export function nextStoryHint(state) {
  const f = state.flags;
  if (f.bellRung) return 'The ferry is coming home.';
  if (f.oiled && f.hasKey) return 'Wind the tide clock with the Brass Key.';
  if (f.hasKey) return 'Oil the rusted crank, then wind the clock.';
  if (f.hasSpectacles) return 'Give the Spectacles to Darma.';
  if (f.examinedClock) return 'Darma lost his spectacles — check the bench.';
  return 'Examine the stopped tide clock.';
}
