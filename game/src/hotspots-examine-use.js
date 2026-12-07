// The pier's hotspots: what can be examined, taken, talked to, or used.
// Each carries a floating name tag in the scene and 2+ examine lines, so
// the pier rewards a second look instead of going quiet after one click.

export const HOTSPOTS_PIER = [
  {
    id: 'clock',
    label: 'Tide Clock',
    verb: 'Examine',
    rect: { x: 896, y: 80, w: 178, h: 330 },
    tagAt: { x: 985, y: 66 },
    walkTo: { x: 930, y: 508 },
    examineLines: [
      'The tide clock stopped at ten past six — its hands still read 6:10. The crank is rusted stiff, and the winding key is missing.',
      'Father carved these Roman numerals and tide marks himself. The amber mark waits at 6:40: the high-tide hour the bell must ring on.',
      'Up close, the crank\'s rust is fresh over old oil. A fresh drop of lamp oil would free it in a breath — then wind it, and set the hands to the chart.',
    ],
  },
  {
    id: 'darma',
    label: 'Ferryman Darma',
    verb: 'Talk to',
    rect: { x: 700, y: 372, w: 110, h: 180 },
    tagAt: { x: 755, y: 300 },
    walkTo: { x: 692, y: 508 },
    examineLines: [
      'Darma has ferried this crossing for forty years. Tonight he squints at the tide chart like it owes him money.',
      'His lantern never goes out. "A ferryman\'s promise," he says. "The light waits, even when the clock doesn\'t."',
    ],
  },
  {
    id: 'crates',
    label: 'Wooden Crates',
    verb: 'Examine',
    rect: { x: 118, y: 368, w: 168, h: 132 },
    tagAt: { x: 186, y: 360 },
    walkTo: { x: 230, y: 510 },
    examineLines: [
      'Salt fish, rope, lamp wicks... something metal glinting between the crates, and a matchbox tucked under the wicks.',
      'The top crate is stencilled "SENJA — HANDLE WITH CARE". Father\'s handwriting, from before the storm year.',
      'Only rope and salt fish now. The crates gave up their oil and their matches.',
    ],
  },
  {
    id: 'bench',
    label: 'Bench',
    verb: 'Examine',
    rect: { x: 378, y: 396, w: 164, h: 104 },
    tagAt: { x: 460, y: 380 },
    walkTo: { x: 460, y: 512 },
    examineLines: [
      'The waiting bench. Someone left a pair of spectacles here, catching the last of the sun.',
      'Names are carved into the bench rail — every keeper of this pier since Grandmother Sari.',
    ],
  },
  {
    id: 'bell',
    label: 'Ferry Bell & Lantern',
    verb: 'Examine',
    rect: { x: 1094, y: 236, w: 104, h: 170 },
    tagAt: { x: 1146, y: 428 },
    walkTo: { x: 1108, y: 508 },
    examineLines: [
      'The ferry bell only rings when the tide clock\'s hands reach the chart\'s hour. No 6:40, no bell — and the ferry drifts past in the dark.',
      'The lantern beside the bell is polished bright. Darma tends it every dusk — but the two dock lanterns are Mina\'s to light tonight.',
    ],
  },
  {
    id: 'lanternwest',
    label: 'West Lantern',
    verb: 'Examine',
    rect: { x: 304, y: 352, w: 52, h: 76 },
    tagAt: { x: 336, y: 314 },
    walkTo: { x: 330, y: 506 },
    examineLines: [
      'The west dock lantern, trimmed and dark. It lights the ferry\'s way in — once the bell has rung.',
    ],
  },
  {
    id: 'lanterneast',
    label: 'East Lantern',
    verb: 'Examine',
    rect: { x: 594, y: 352, w: 52, h: 76 },
    tagAt: { x: 620, y: 338 },
    walkTo: { x: 620, y: 506 },
    examineLines: [
      'The east dock lantern, polished and dark. With its twin lit, the whole pier shines for the ferry.',
    ],
  },
  {
    id: 'sea',
    label: 'Sea & Gulls',
    verb: 'Examine',
    rect: { x: 30, y: 96, w: 420, h: 210 },
    tagAt: { x: 470, y: 96 },
    walkTo: { x: 240, y: 500 },
    examineLines: [
      'The ferry waits out in the mist, its lantern small and patient. It needs the bell to find the pier.',
      'The gulls are settling for the night. Even they know the crossing should have happened by now.',
    ],
  },
];

export function hotspotAtPoint(x, y) {
  // Later entries win overlaps only when smaller; test in list order but
  // prefer the smallest matching rect so Darma beats the sea behind him.
  let best = null;
  let bestArea = Infinity;
  for (const h of HOTSPOTS_PIER) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      const area = r.w * r.h;
      if (area < bestArea) {
        best = h;
        bestArea = area;
      }
    }
  }
  return best;
}

export function hotspotById(id) {
  return HOTSPOTS_PIER.find((h) => h.id === id) || null;
}

export function examineHotspot(state, id) {
  const h = hotspotById(id);
  if (!h) return null;
  const seen = state.examineCounts[id] || 0;
  state.examineCounts[id] = seen + 1;
  return h.examineLines[Math.min(seen, h.examineLines.length - 1)];
}

export function nearestHotspot(state) {
  let best = null;
  let bestDist = Infinity;
  for (const h of HOTSPOTS_PIER) {
    const d = Math.hypot(state.mina.x - h.walkTo.x, state.mina.y - h.walkTo.y);
    if (d < bestDist) {
      bestDist = d;
      best = h;
    }
  }
  return best;
}
