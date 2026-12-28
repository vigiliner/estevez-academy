import { themeMosaic } from './theme-mosaic';

const SIZE = { width: 800, height: 600 };
const BUTTON = { x: 780, y: 20 };

/** The triangles of a step, as lists of corners. */
const triangles = (path: string) =>
  [...path.matchAll(/M([^MZ]+)Z/g)]
    .filter(([, corners]) => corners.includes('L'))
    .map(([, corners]) => corners.split('L').map((corner) => corner.split(' ').map(Number)));
const area = ([[ax, ay], [bx, by], [cx, cy]]: number[][]) =>
  ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
const total = (path: string) => triangles(path).reduce((sum, corners) => sum + area(corners), 0);

describe('themeMosaic', () => {
  const css = themeMosaic(SIZE, BUTTON);
  const steps = (name: string) =>
    css
      .split('@keyframes ')
      .find((rule) => rule.startsWith(name))!
      .split('%{')
      .slice(1);
  const before = steps('theme-before');
  const after = steps('theme-after');

  it('starts closed and ends covering the whole window', () => {
    expect(total(before[0])).toBeCloseTo(0);
    expect(total(after[0])).toBeCloseTo(0);
    expect(total(after.at(-1)!)).toBeGreaterThan(SIZE.width * SIZE.height);
    expect(total(before.at(-1)!)).toBeGreaterThan(SIZE.width * SIZE.height);
  });

  it('opens next to the button first, with the blue ahead of the new theme', () => {
    const half = triangles(before[8]).filter((corners) => area(corners) > 1);
    const middle = half.map(([[x]]) => x).reduce((sum, x) => sum + x, 0) / half.length;
    expect(middle).toBeGreaterThan(SIZE.width / 2);
    expect(total(before[8])).toBeGreaterThan(total(after[8]));
  });

  it('keeps the same triangles in every step, all drawn the same way round', () => {
    const count = triangles(after[0]).length;
    for (const step of [...before, ...after]) {
      expect(triangles(step)).toHaveLength(count);
      expect(triangles(step).every((corners) => area(corners) > -0.5)).toBe(true);
    }
  });
});
