# Mina and the Tide Clock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/AryFlows/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/AryFlows/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure on the ferry pier at Tanjung Senja (Cape Dusk): Mina, the keeper's daughter, must restart the stopped tide clock so its bell rings and the evening ferry finds the pier before dark. The puzzle chain is story-driven — return Ferryman Darma's lost spectacles so he can read the tide chart and hand over the Brass Key, oil the rusted crank, then wind the clock and ring the ferry home; Darma remembers what you did, and his dialogue changes at every step. Click to walk, examine six glowing hotspots, talk through branching dialogue, and use inventory items where the story points.

## The puzzle chain

1. Examine the Tide Clock: stopped, crank rusted, winding key missing.
2. Take the Spectacles from the Bench and the Oil Can from the Wooden Crates.
3. Give the Spectacles to Ferryman Darma — he remembers the favour, reads the tide chart, and hands Mina the Brass Key.
4. Oil the rusted crank (the key alone only strains it), then wind the clock with the Brass Key.
5. The bell rings, the ferry finds the pier, and Darma's epilogue closes the story.

## Run it

```
node serve.ts
```

Then open http://localhost:8080

## Controls

- Click: walk & use (click a hotspot and Mina walks there, then interacts)
- Click an inventory item to select it, then click a hotspot to use it there
- Arrows / WASD: walk · E or Enter: interact with the nearest hotspot
- 1–3: pick a dialogue choice · Esc: deselect / close dialogue
- Sound button in the inventory strip toggles the procedural WebAudio ambience

Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards
