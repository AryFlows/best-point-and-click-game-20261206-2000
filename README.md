# Mina and the Tide Clock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/AryFlows/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/AryFlows/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure on the ferry pier at Tanjung Senja (Cape Dusk): Mina, the keeper's daughter, must restart the stopped tide clock so its bell rings and the evening ferry finds the pier before dark. The puzzle chain is story-driven — return Ferryman Darma's lost spectacles so he can read the tide chart (HIGH TIDE 6:40) and hand over the Brass Key, oil the rusted crank, wind the clock, set its hands to the chart's hour in a hands-on mini-puzzle, ring the bell, then light both dock lanterns with matches so the ferry can see the pier. Darma remembers what you did — including whether Mina promised to ring the bell twice for his daughter Sari's boat, a choice the epilogue keeps. A visible **Tide Clock Repair checklist** tracks the four repair steps (free the crank → wind the clock → set the hands to 6:40 → light the lanterns) and ticks each one off as you finish it. Click to walk, examine eight glowing hotspots, talk through branching dialogue, and use inventory items where the story points; the cursor always names what will answer back.

## The puzzle chain

1. Examine the Tide Clock: stopped at 6:10, crank rusted, winding key missing.
2. Take the Spectacles from the Bench, and the Oil Can and Matches from the Wooden Crates.
3. Give the Spectacles to Ferryman Darma — he remembers the favour, reads HIGH TIDE 6:40 off the chart, hands Mina the Brass Key, and asks her to ring the bell twice for Sari's boat (your choice changes the ending).
4. Oil the rusted crank (the key alone only strains it), then wind the clock with the Brass Key.
5. Set the clock hands to 6:40 — click the face (right side minutes, left side hours) or use M/H — and ring the bell; at any other time the bell stays silent.
6. Light both dock lanterns with the Matches. The ferry steers by their light, draws in with lit windows, and Darma's epilogue closes the story.

## Run it

```
node serve.ts
```

Then open http://localhost:8080

## Controls

- Click: walk & use (click a hotspot and Mina walks there, then interacts)
- Click an inventory item to select it, then click a hotspot to use it there
- Arrows / WASD: walk · E or Enter: interact with the nearest hotspot
- 1–5: pick a dialogue choice · Esc: deselect / close dialogue
- Clock-hands puzzle: click the face (right = minutes, left = hours), M/H keys, Enter rings the bell
- Sound button in the inventory strip toggles the procedural WebAudio ambience

Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards
