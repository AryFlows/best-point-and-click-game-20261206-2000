// Dialogue with Ferryman Darma — and his memory. He remembers whether
// Mina met him, whether she returned his spectacles, what she promised
// about the bell, and whether the lanterns are lit; his lines change
// permanently at each step, and the epilogue keeps her promise.

export function openDialogue(state, speaker, text, choices = []) {
  state.dialogue = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

export function darmaRemembersSpectacles(state) {
  return state.flags.spectaclesGiven === true;
}

// The small memory tag the dialogue box shows while Darma speaks:
// proof, on screen, that this NPC remembers what Mina did.
export function darmaMemoryTag(state) {
  const f = state.flags;
  if (f.spectaclesGiven && f.promiseMade && f.promisedDoubleBell) {
    return 'Darma remembers: spectacles returned · double bell promised for Sari';
  }
  if (f.spectaclesGiven && f.promiseMade) {
    return 'Darma remembers: spectacles returned · one bell for the ferry';
  }
  if (f.spectaclesGiven) return 'Darma remembers: you returned his spectacles';
  if (f.metDarma) return 'Darma remembers: you promised to find his spectacles';
  return null;
}

export function startDialogueWithDarma(state) {
  const f = state.flags;
  if (f.bellRung) {
    const lanternsDone = f.lanternWestLit && f.lanternEastLit;
    openDialogue(
      state,
      'Ferryman Darma',
      lanternsDone
        ? (f.promisedDoubleBell
          ? 'Twice the bell spoke, and both lanterns shine — Sari\'s boat and my ferry will both find this pier tonight. You kept every promise, Mina.'
          : 'The bell rang true and the lanterns shine — my ferry found the way home. You remembered my spectacles, Mina, and she remembered the pier.')
        : 'The bell spoke, Mina — now light both dock lanterns with your matches, so the ferry can see the pier through the mist.',
      [
        { label: 'We did it, Darma.', action: 'epilogue-thanks' },
        { label: 'Will you cross tonight?', action: 'epilogue-cross' },
        { label: 'Leave', action: 'leave' },
      ],
    );
    return;
  }
  if (f.spectaclesGiven) {
    const choices = [
      { label: 'What does the chart say?', action: 'chart-after' },
      { label: 'Is the ferry still waiting?', action: 'ferry-after' },
      { label: 'About the clock…', action: 'clock-after' },
    ];
    if (!f.promiseMade) {
      choices.push({ label: 'Promise: ring twice for Sari', action: 'promise-double-bell' });
    }
    choices.push({ label: 'Leave', action: 'leave' });
    openDialogue(
      state,
      'Ferryman Darma',
      f.clockWound
        ? 'The clock ticks, Mina — now set its hands to 6:40, the chart\'s high tide, and the bell will do the rest.'
        : 'These old eyes thank you, Mina. The chart says HIGH TIDE 6:40 — oil the crank, wind the clock, set the hands, and my ferry will come.',
      choices,
    );
    return;
  }
  const met = f.metDarma;
  f.metDarma = true;
  const choices = [
    { label: 'Why hasn\'t the ferry come?', action: 'ferry-why' },
    { label: 'Can you read the tide chart?', action: 'chart-before' },
  ];
  if (f.hasSpectacles) {
    choices.push({ label: 'Give Spectacles to Darma', action: 'give-spectacles' });
  } else {
    choices.push({ label: 'Leave', action: 'leave' });
  }
  openDialogue(
    state,
    'Ferryman Darma',
    met
      ? 'Still no bell, Mina. My eyes are no use on that chart without my spectacles — I must have left them on the bench again.'
      : 'Evening, Mina. The clock\'s stopped, the bell is silent, and my ferry waits in the mist. Worse — I\'ve lost my spectacles, and the tide chart is a blur.',
    choices,
  );
}

export function chooseDialogueOption(state, index) {
  const d = state.dialogue;
  if (!d || !d.choices[index]) return null;
  const action = d.choices[index].action;
  const f = state.flags;
  switch (action) {
    case 'leave':
      closeDialogue(state);
      return action;
    case 'ferry-why':
      openDialogue(
        state,
        'Ferryman Darma',
        'The ferry steers by our bell in the dusk mist. No bell, no crossing — the tide clock turns the bell, and the clock needs its winding key.',
        [{ label: 'Where is the winding key?', action: 'key-where' }, { label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'key-where':
      openDialogue(
        state,
        'Ferryman Darma',
        'Your father kept it with me, safe in my coat. But I won\'t hand it over blind — read me the chart first, or find my spectacles so I can read it myself.',
        [{ label: 'I\'ll find your spectacles.', action: 'promise-spectacles' }, { label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'chart-before':
      openDialogue(
        state,
        'Ferryman Darma',
        'Read it? The lines swim like eels. My spectacles — I set them down on the bench this afternoon, I\'m sure of it.',
        f.hasSpectacles
          ? [{ label: 'Give Spectacles to Darma', action: 'give-spectacles' }, { label: 'Leave', action: 'leave' }]
          : [{ label: 'I\'ll fetch them.', action: 'promise-spectacles' }, { label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'promise-spectacles':
      openDialogue(state, 'Mina', 'Sit tight, Darma. The bench is right there — your spectacles can\'t have gone far.', [
        { label: 'Leave', action: 'leave' },
      ]);
      return action;
    case 'give-spectacles':
      return 'give-spectacles'; // the puzzle module completes the hand-over
    case 'ferry-after':
      openDialogue(
        state,
        'Ferryman Darma',
        'She\'s holding in the mist, lantern lit, trusting our bell the way she has for forty years. Ring it, Mina, and watch her come home.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'promise-double-bell':
      f.promisedDoubleBell = true;
      f.promiseMade = true;
      openDialogue(
        state,
        'Ferryman Darma',
        'Twice, then — once for the ferry, once for Sari. She\'ll hear it across the water and know her old father still keeps this pier. Wind the clock, Mina: oil, key, hands to 6:40.',
        [{ label: 'Oil, key, 6:40. I\'m on it.', action: 'leave' }],
      );
      return action;
    case 'promise-single-bell':
      f.promisedDoubleBell = false;
      f.promiseMade = true;
      openDialogue(
        state,
        'Ferryman Darma',
        'One true toll for the ferry, then. Sari knows these waters — she\'ll forgive an old man his one bell. Oil the crank, wind the clock, set the hands to 6:40.',
        [{ label: 'One bell, rung true.', action: 'leave' }],
      );
      return action;
    case 'chart-after':
      openDialogue(
        state,
        'Ferryman Darma',
        f.promiseMade && f.promisedDoubleBell
          ? 'HIGH TIDE 6:40, plain as print. Set the hands to 6:40 and ring twice — Sari is listening for that second toll, Mina.'
          : 'HIGH TIDE 6:40, plain as print — and the mist thinning. Set the hands to 6:40, ring the bell, then light the lanterns and I\'ll bring her in.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'clock-after':
      openDialogue(
        state,
        'Ferryman Darma',
        f.clockWound
          ? 'Wound and ticking — now the hands, Mina. Click the clock face: right side for minutes, left for hours, until they read 6:40.'
          : f.oiled
            ? 'You\'ve oiled the crank — good. Now the Brass Key, a steady wind, then set the hands to 6:40.'
            : 'The crank rusted over the wet season. A drop of oil first, Mina — the key alone will only strain it.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'epilogue-thanks':
      openDialogue(
        state,
        'Ferryman Darma',
        f.promisedDoubleBell
          ? 'We did — and Sari heard her second toll. Your father would have rung it the same way: story first, then the key, then the promise kept. You\'re a keeper now, Mina.'
          : 'We did. Your father would have rung that bell the same way — story first, then the key. You\'re a keeper now, Mina.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'epilogue-cross':
      openDialogue(
        state,
        'Ferryman Darma',
        f.promisedDoubleBell
          ? 'Within the hour — and Sari\'s boat behind her, guided by the same light. First crossing of the night is yours, keeper\'s daughter.'
          : 'Within the hour, lanterns lit and bell still warm. First crossing of the night is yours, keeper\'s daughter.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    default:
      closeDialogue(state);
      return action;
  }
}

export function minaSays(state, text) {
  openDialogue(state, 'Mina', text, []);
}
