import { ROUTE_WIDTH } from './fleet-route';

/** Where the ground meets the sky, in the units of the route. */
export const HORIZON = 80;

/** [left, width, height] of each building, the far ones first. */
const FAR: readonly (readonly [number, number, number])[] = [
  [-20, 70, 30],
  [64, 46, 44],
  [150, 60, 26],
  [262, 44, 48],
  [330, 70, 34],
  [446, 52, 24],
  [540, 40, 52],
  [610, 76, 30],
  [730, 48, 42],
  [800, 66, 26],
  [902, 42, 50],
  [968, 72, 34],
  [1090, 50, 46],
  [1150, 70, 28],
];
const NEAR: readonly (readonly [number, number, number])[] = [
  [18, 42, 24],
  [112, 40, 34],
  [208, 38, 20],
  [296, 42, 30],
  [402, 46, 38],
  [492, 40, 18],
  [578, 44, 34],
  [684, 40, 22],
  [768, 44, 36],
  [862, 38, 20],
  [938, 42, 32],
  [1040, 46, 38],
  [1128, 40, 20],
];

interface Lamp {
  readonly x: number;
  readonly y: number;
  /** When it lights up after dark: the city does not turn on all at once. */
  readonly wait: string;
}

const outline = (blocks: typeof FAR): string =>
  blocks.map(([x, w, h]) => `M ${x} ${HORIZON} v ${-h} h ${w} v ${h} Z`).join(' ');

/** Lit windows of the near buildings. Someone always leaves early, so a few stay dark. */
function windowsOf(blocks: typeof NEAR): readonly Lamp[] {
  return blocks.flatMap(([left, width, height], block) => {
    const lamps: Lamp[] = [];
    for (let y = HORIZON - height + 5; y < HORIZON - 6; y += 8) {
      for (let x = left + 6; x < left + width - 6; x += 9) {
        const order = block * 7 + Math.round(x * 3 + y * 5);
        if (order % 4) lamps.push({ x, y, wait: `${(order % 13) * 110}ms` });
      }
    }
    return lamps;
  });
}

export const CITY = { far: outline(FAR), near: outline(NEAR), windows: windowsOf(NEAR) };

export const STARS: readonly Lamp[] = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 467 + 31) % ROUTE_WIDTH,
  y: ((i * 53) % 46) - 14,
  wait: `${(i % 7) * 400}ms`,
}));

/** [left, top, size] of each cloud. */
export const CLOUDS = [
  { x: 170, y: 6, size: 1, trip: '46s' },
  { x: 640, y: 18, size: 0.8, trip: '58s' },
  { x: 930, y: 0, size: 1.15, trip: '52s' },
];

/** The sun, or the moon, while the unit is at the stop `index` of `count`: it rises, crosses and sets. */
export function lightAt(index: number, count: number): { readonly x: number; readonly y: number } {
  const side = (2 * index) / Math.max(1, count - 1) - 1;
  const x = ((index + 1) * ROUTE_WIDTH) / count - 5;
  return { x: Math.min(x, ROUTE_WIDTH - 36), y: 20 + 26 * side * side };
}
