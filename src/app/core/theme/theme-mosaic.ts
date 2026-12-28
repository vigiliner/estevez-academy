/** A triangle takes this share of the change to open (its length is in `styles.css`). */
const GROWTH = 0.22;
/** How far ahead of the new theme the blue edge travels, as a share of the whole. */
const EDGE = 0.07;
const STEPS = 20;
/** Opened triangles overlap a little, so no hairline shows between them. */
const FULL = 1.04;
/** About this many triangles across the window, never smaller than on the home hero. */
const ACROSS = 9;
const MIN_SIDE = 96;

export interface Point {
  readonly x: number;
  readonly y: number;
}
interface Size {
  readonly width: number;
  readonly height: number;
}
interface Triangle {
  readonly center: Point;
  /** From the center to each corner, always clockwise: overlapping triangles add up. */
  readonly corners: readonly Point[];
  /** 0 next to the button, 1 at the farthest corner of the window. */
  readonly distance: number;
}

function tile({ width, height }: Size, from: Point): Triangle[] {
  const side = Math.max(MIN_SIDE, width / ACROSS);
  const rowHeight = (side * Math.sqrt(3)) / 2;
  const farthest = Math.hypot(Math.max(from.x, width - from.x), Math.max(from.y, height - from.y));
  const triangles: Triangle[] = [];
  for (let row = 0; row * rowHeight < height; row++) {
    for (let column = -1; (column * side) / 2 < width; column++) {
      const up = (row + column) % 2 === 0 ? 1 : -1;
      const center = {
        x: ((column + 1) * side) / 2,
        y: (row + (up > 0 ? 2 : 1) / 3) * rowHeight,
      };
      triangles.push({
        center,
        corners: [
          { x: 0, y: (-2 / 3) * rowHeight * up },
          { x: (side / 2) * up, y: (rowHeight / 3) * up },
          { x: (-side / 2) * up, y: (rowHeight / 3) * up },
        ],
        distance: Math.min(1, Math.hypot(center.x - from.x, center.y - from.y) / farthest),
      });
    }
  }
  return triangles;
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

function draw({ center, corners }: Triangle, scale: number): string {
  const points = corners.map(
    ({ x, y }) => `${(center.x + x * scale).toFixed(1)} ${(center.y + y * scale).toFixed(1)}`,
  );
  return `M${points.join('L')}Z`;
}

/**
 * The steps of a wave of triangles that opens from a point, as SVG paths. Every step
 * has the same triangles in the same order, so the browser can draw what goes in between.
 */
function wave(triangles: readonly Triangle[], delay: number, full: number): string[] {
  const travel = 1 - GROWTH - EDGE;
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const shapes = triangles.map((triangle) => {
      const opened = (step / STEPS - delay - triangle.distance * travel) / GROWTH;
      return draw(triangle, easeOut(Math.min(1, Math.max(0, opened))) * full);
    });
    return shapes.join('');
  });
}

/**
 * The change of theme, built the way the Estevez.Jor logo is: out of triangles. They open from the
 * button: first cut out of the old page, where the blue of the logo shows through, and right
 * behind filled with the new one. Returns the CSS keyframes of both, used in `styles.css`.
 */
export function themeMosaic(size: Size, from: Point): string {
  const triangles = tile(size, from);
  const page = `M0 0H${size.width}V${size.height}H0Z`;
  return (
    keyframes(
      'theme-before',
      wave(triangles, 0, 1).map((holes) => `path(evenodd, "${page}${holes}")`),
    ) +
    keyframes(
      'theme-after',
      wave(triangles, EDGE, FULL).map((shapes) => `path("${shapes}")`),
    )
  );
}

function keyframes(name: string, clips: readonly string[]): string {
  const steps = clips.map((clip, step) => `${(step * 100) / STEPS}%{clip-path:${clip}}`);
  return `@keyframes ${name}{${steps.join('')}}`;
}
