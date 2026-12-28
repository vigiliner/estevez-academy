/** The strip of the map where the road runs, in its own units. */
export const ROUTE_WIDTH = 1200;
export const ROUTE_HEIGHT = 200;
/** Space between two cards, in the same units (`gap-4` when the row is 1120 px wide). */
const GAP = 17;
const START = -90;
const END = ROUTE_WIDTH + 90;
const LOW = 150;
const HIGH = 100;
const SAMPLES = 40;

interface Point {
  readonly x: number;
  readonly y: number;
}

export interface RouteStop extends Point {
  /** How far along the road it is (% of its length). */
  readonly distance: number;
}

export interface Route {
  readonly path: string;
  readonly stops: readonly RouteStop[];
}

/** A point of the curve that leaves `from` and reaches `to` horizontally. */
function pointAt(from: Point, to: Point, t: number): Point {
  const middle = (from.x + to.x) / 2;
  const u = 1 - t;
  const [a, b, c, d] = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
  return {
    x: a * from.x + (b + c) * middle + d * to.x,
    y: (a + b) * from.y + (c + d) * to.y,
  };
}

function lengthOf(from: Point, to: Point): number {
  let length = 0;
  let last = from;
  for (let i = 1; i <= SAMPLES; i++) {
    const next = pointAt(from, to, i / SAMPLES);
    length += Math.hypot(next.x - last.x, next.y - last.y);
    last = next;
  }
  return length;
}

/**
 * The road of the cover for a row of `count` cards: it enters by the left edge, leaves by the right
 * one, and has one stop right above the middle of each card.
 */
export function buildRoute(count: number): Route {
  const card = (ROUTE_WIDTH - GAP * (count - 1)) / count;
  const middles = Array.from({ length: count }, (_, i) => ({
    x: Math.round(card / 2 + i * (card + GAP)),
    y: i % 2 ? HIGH : LOW,
  }));
  const points: Point[] = [
    { x: START, y: HIGH },
    ...middles,
    { x: END, y: count % 2 ? HIGH : LOW },
  ];

  let path = `M ${points[0].x} ${points[0].y}`;
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [from, to] = [points[i - 1], points[i]];
    const middle = (from.x + to.x) / 2;
    path += ` C ${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`;
    lengths.push(lengths[i - 1] + lengthOf(from, to));
  }
  const total = lengths[points.length - 1];
  return {
    path,
    stops: middles.map((point, i) => ({ ...point, distance: (lengths[i + 1] / total) * 100 })),
  };
}
