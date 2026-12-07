// The lantern chain: after the bell rings, the ferry still needs
// light to find the pier through the dusk mist. Mina strikes the
// Matches from the crates and lights both dock lanterns — each one
// throws a halo and a pool of light on the planks, and only with
// both burning does the ferry draw in to the pier.

import { PALETTE } from './config-game-tuning.js';
import { minaSays } from './dialogue-choices-memory.js';

export const DOCK_LANTERNS = [
  { id: 'lanternwest', name: 'West Lantern', x: 330, y: 392, flag: 'lanternWestLit' },
  { id: 'lanterneast', name: 'East Lantern', x: 620, y: 392, flag: 'lanternEastLit' },
];

export function lanternByHotspotId(hotspotId) {
  return DOCK_LANTERNS.find((l) => l.id === hotspotId) || null;
}

export function lanternsLitCount(state) {
  return DOCK_LANTERNS.filter((l) => state.flags[l.flag]).length;
}

export function bothDockLanternsLit(state) {
  return lanternsLitCount(state) === DOCK_LANTERNS.length;
}

// What Mina says when she looks at a lantern, by story moment.
export function lanternExamineLine(state, hotspotId) {
  const lantern = lanternByHotspotId(hotspotId);
  if (!lantern) return null;
  const f = state.flags;
  if (f[lantern.flag]) {
    return `The ${lantern.name} burns steady and bright. The ferry can steer by this light.`;
  }
  if (!f.bellRung) {
    return `The ${lantern.name} hangs dark. Darma's rule: bell first, then lanterns — light without the bell only confuses the ferry.`;
  }
  if (!f.hasMatches) {
    return `The ${lantern.name} is trimmed and ready, but Mina has nothing to light it with. The crates held matches, surely.`;
  }
  return `The ${lantern.name} waits for a match. Strike one, and the pier will shine for the ferry.`;
}

// Lighting a lantern: bell rung + Matches in hand, in story order.
export function tryLightDockLantern(state, hotspotId, sound) {
  const lantern = lanternByHotspotId(hotspotId);
  if (!lantern) return false;
  const f = state.flags;
  if (f[lantern.flag]) {
    minaSays(state, lanternExamineLine(state, hotspotId));
    return true;
  }
  if (!f.bellRung) {
    minaSays(state, 'Not yet — the bell must ring first, or the ferry will steer for a silent pier. Wind the clock, set the hands, ring the bell.');
    return true;
  }
  if (!f.hasMatches) {
    minaSays(state, 'No matches. The wooden crates — Father always kept a matchbox with the lamp wicks.');
    return true;
  }
  f[lantern.flag] = true;
  if (sound) {
    sound.strike();
    sound.chime();
  }
  const lit = lanternsLitCount(state);
  minaSays(
    state,
    lit === 2
      ? 'Both lanterns burning! Look — the ferry turns toward our light. She\'s coming home.'
      : `The ${lantern.name} flares to life. One more lantern, and the ferry will see the whole pier.`,
  );
  return true;
}

// Halos, deck light-pools and water shimmer for lit lanterns.
// Drawn over the planks so the light feels poured onto the pier.
export function drawLanternLightPools(ctx, state, t) {
  for (const lantern of DOCK_LANTERNS) {
    if (!state.flags[lantern.flag]) continue;
    const flicker = 1 + Math.sin(t * 7 + lantern.x) * 0.05;

    // Halo around the flame.
    const haloR = 92 * flicker;
    const halo = ctx.createRadialGradient(lantern.x, lantern.y, 4, lantern.x, lantern.y, haloR);
    halo.addColorStop(0, 'rgba(255,202,106,0.85)');
    halo.addColorStop(0.55, 'rgba(255,202,106,0.32)');
    halo.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(lantern.x - haloR, lantern.y - haloR, haloR * 2, haloR * 2);

    // A warm pool of light poured across the planks below.
    const pool = ctx.createRadialGradient(lantern.x, lantern.y + 96, 6, lantern.x, lantern.y + 96, 136);
    pool.addColorStop(0, 'rgba(255,214,130,0.66)');
    pool.addColorStop(0.6, 'rgba(255,202,106,0.3)');
    pool.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.save();
    ctx.translate(lantern.x, lantern.y + 96);
    ctx.scale(1, 0.36);
    ctx.translate(-lantern.x, -(lantern.y + 96));
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y + 96, 136, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // The flame's reflection shimmers on the water behind the pier.
    ctx.fillStyle = PALETTE.glitter;
    for (let i = 0; i < 12; i++) {
      const yy = 352 + i * 6.4;
      const wobble = Math.sin(t * 2.6 + i * 2.1 + lantern.x) * 7;
      const len = 20 + ((i * 29) % 30);
      ctx.globalAlpha = 0.42 - i * 0.026;
      ctx.fillRect(lantern.x - len / 2 + wobble, yy, len, 2.2);
    }
    ctx.globalAlpha = 1;
  }
}
