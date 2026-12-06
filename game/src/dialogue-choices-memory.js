// Dialogue with Ferryman Darma — and his memory. He remembers whether
// Mina met him, whether she returned his spectacles, and whether the
// bell has rung; his lines change permanently at each step.

export function openDialogue(state, speaker, text, choices = []) {
  state.dialogue = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

export function darmaRemembersSpectacles(state) {
  return state.flags.spectaclesGiven === true;
}

export function startDialogueWithDarma(state) {
  const f = state.flags;
  if (f.bellRung) {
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
    return;
  }
  if (f.spectaclesGiven) {
    openDialogue(
      state,
      'Ferryman Darma',
      'These old eyes thank you, Mina. The chart says the tide turns within the hour — wind that clock, and my ferry will come.',
      [
        { label: 'What does the chart say?', action: 'chart-after' },
        { label: 'Is the ferry still waiting?', action: 'ferry-after' },
        { label: 'About the clock…', action: 'clock-after' },
        { label: 'Leave', action: 'leave' },
      ],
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
    case 'chart-after':
      openDialogue(
        state,
        'Ferryman Darma',
        'High tide within the hour, and the mist thinning. The moment your bell rings, I\'ll bring her in. Mind the crank, though — rust hates haste.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'clock-after':
      openDialogue(
        state,
        'Ferryman Darma',
        f.oiled
          ? 'You\'ve oiled the crank — good. Now the Brass Key, a steady turn, and listen for the bell.'
          : 'The crank rusted over the wet season. A drop of oil first, Mina — the key alone will only strain it.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'epilogue-thanks':
      openDialogue(
        state,
        'Ferryman Darma',
        'We did. Your father would have rung that bell the same way — story first, then the key. You\'re a keeper now, Mina.',
        [{ label: 'Leave', action: 'leave' }],
      );
      return action;
    case 'epilogue-cross':
      openDialogue(
        state,
        'Ferryman Darma',
        'Within the hour, lanterns lit and bell still warm. First crossing of the night is yours, keeper\'s daughter.',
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
