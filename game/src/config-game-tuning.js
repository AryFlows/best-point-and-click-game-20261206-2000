// Mina and the Tide Clock — shared tuning: field size, palette, timing.
// Every other module reads its numbers from here so the pier stays coherent.

export const FIELD_1280X720 = { width: 1280, height: 720 };

// The walkable pier band: Mina's feet stay inside this strip of the painting.
export const PIER_WALK_BAND = { minX: 60, maxX: 1220, minY: 462, maxY: 522 };

// Brisk on purpose: point-and-click pacing should never leave the player waiting.
export const MINA_WALK_SPEED = 300; // logical pixels per second
export const MINA_ARRIVE_RADIUS = 6;
export const WALK_CYCLE_RATE = 11; // leg swings per second while moving

export const CLOCK_WIND_SECONDS = 2.2; // hands sweep + bell before the ending card
export const BELL_RING_SECONDS = 3.4;
export const FERRY_APPROACH_SECONDS = 4.5;
export const ENDING_CARD_DELAY = 2.6; // bell tolls a moment before THE END appears
export const CLOCK_TICK_INTERVAL = 1.0; // audible tick once the clock runs
export const GULL_CRY_MIN_GAP = 14; // ambient gull calls stay occasional

// Warm dusk palette: deep teal shadows, amber light, cream paper panels.
export const PALETTE = {
  skyTop: '#2e6f7e',
  skyMid: '#7fb3a4',
  skyGlow: '#f6c177',
  sunCore: '#ffe9b0',
  seaDeep: '#1d5a6b',
  seaLight: '#3f8ea0',
  glitter: '#ffd98a',
  headland: '#2c4a57',
  pierWood: '#8a5a3b',
  pierWoodDark: '#6e452b',
  pierWoodLight: '#a8744a',
  rope: '#c9a86a',
  clockFace: '#fff3d6',
  clockRim: '#7a4a21',
  lanternGlow: '#ffca6a',
  cream: '#fff6e3',
  ink: '#22303a',
  panelTeal: '#17414f',
  panelTealEdge: '#f6c177',
  minaDress: '#1f8a8c',
  minaScarf: '#f2a541',
  minaHair: '#33241d',
  minaSkin: '#f2c49b',
  darmaCoat: '#3d4a63',
  darmaHat: '#26303f',
  darmaSkin: '#d9a06b',
  hotspotGlow: '#ffd98a',
  selected: '#f2a541',
};

export const FONT_STACK = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export const OBJECTIVE_STAGES = [
  'Objective: Restart the tide clock before dark',
  'Objective: Find a way to free the rusted crank',
  'Objective: Help Darma read the tide chart',
  'Objective: Oil the crank, then wind the clock',
  'Objective: Wind the tide clock with the Brass Key',
  'Objective: Ring the ferry home',
];
