import { CityScene, SceneState, along, colorOf, mix, noise } from './city-scene';

/** A canvas that only remembers the texts it was asked to write, and where. */
function fakeContext() {
  const texts: { text: string; x: number; y: number }[] = [];
  const gradient = { addColorStop: () => undefined };
  const known: Record<string, unknown> = {
    measureText: () => ({ width: 40 }),
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    fillText: (text: string, x: number, y: number) => texts.push({ text, x, y }),
  };
  const context = new Proxy(known, {
    get: (target, name: string) => target[name] ?? (() => undefined),
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { context, texts };
}

const BASE: SceneState = {
  units: [
    { id: 'EJ-101', speed: 62, locked: false },
    { id: 'EJ-103', speed: 0, locked: true },
    { id: 'EJ-104', speed: 88, locked: false },
  ],
  selected: null,
  signal: null,
  danger: null,
  day: 0,
};

describe('CityScene', () => {
  const setup = (state: SceneState = BASE) => {
    const { context, texts } = fakeContext();
    const scene = new CityScene(context);
    scene.resize(900, 416, 1);
    scene.update(state);
    scene.settle();
    const labels = () => {
      texts.length = 0;
      scene.draw();
      return [...texts];
    };
    return { scene, labels };
  };

  it('names every unit, and adds the speed of the one that goes too fast', () => {
    const { labels } = setup();
    expect(labels().map((label) => label.text)).toEqual(['EJ-101', 'EJ-103', 'EJ-104  88 km/h']);
  });

  it('moves the units that drive and leaves the others in place', () => {
    const { scene, labels } = setup();
    const before = labels();
    scene.advance(1);
    const after = labels();
    expect(after[0].x).not.toBeCloseTo(before[0].x);
    expect(after[1].x).toBeCloseTo(before[1].x);
  });

  it('brings the chosen unit to the middle, and finds the one under the pointer', () => {
    const { labels, scene } = setup({ ...BASE, selected: 'EJ-103' });
    const label = labels()[1];
    expect(label.x).toBeCloseTo(450);
    expect(scene.pick(label.x, label.y + 25)).toBe('EJ-103');
    expect(scene.pick(5, 5)).toBeNull();
  });

  it.each(['engine', 'alarm'] as const)('carries a signal (%s) to its unit', (kind) => {
    const { scene, labels } = setup();
    scene.update({ ...BASE, signal: { id: 1, unitId: 'EJ-103', kind }, danger: 'EJ-101', day: 1 });
    scene.advance(0.5);
    expect(labels()).toHaveLength(3);
    for (let i = 0; i < 60; i++) scene.advance(0.1);
    expect(labels()[1].x).toBeCloseTo(450, 0);
  });

  it('keeps the tower in the picture while the signal travels', () => {
    const { scene, labels } = setup();
    scene.update({ ...BASE, signal: { id: 1, unitId: 'EJ-103', kind: 'engine' } });
    scene.advance(1);
    const label = labels()[1];
    expect(label.y).toBeGreaterThan(0);
    expect(label.y).toBeLessThan(416);
  });

  it('follows the corners of a route, forwards and backwards', () => {
    const route = {
      corners: [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 2, y: 1 },
        { x: 0, y: 1 },
      ],
      start: 0,
    };
    expect(along(route, 2.5)).toEqual({ x: 2, y: 0.5, dx: 0, dy: 1 });
    expect(along(route, 8.5).x).toBe(2);
    expect(along(route, -0.5).y).toBe(0.5);
  });

  it('uses the colors of Vigiliner and a city that never changes', () => {
    expect(BASE.units.map(colorOf)).toEqual(['#34d399', '#f87171', '#34d399']);
    expect(colorOf({ id: 'x', speed: 0, locked: false })).toBe('#fbbf24');
    expect(mix('#000000', '#ffffff', 0.5)).toBe('rgb(128 128 128)');
    expect(noise(7)).toBe(noise(7));
  });
});
