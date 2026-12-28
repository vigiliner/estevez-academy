/**
 * The living city of the practice map, drawn on a canvas: an isometric city where the units
 * drive, orders travel as a signal from the control tower, and the day breaks as the shift goes on. With
 * the light theme of the page it is already daytime.
 * It only draws what it is told: every rule of the practice lives in `FleetPractice`.
 */

export interface SceneUnit {
  readonly id: string;
  readonly speed: number;
  readonly locked: boolean;
}

/** An order on its way: `sent` when it leaves the tower, `done` when it reached the unit. */
export interface SceneSignal {
  readonly id: number;
  readonly unitId: string;
  readonly kind: 'engine' | 'alarm' | 'ask';
}

export interface SceneState {
  readonly units: readonly SceneUnit[];
  readonly selected: string | null;
  readonly signal: SceneSignal | null;
  /** The unit that was stopped while moving, if any. */
  readonly danger: string | null;
  /** From 0 (night) to 1 (sunrise). */
  readonly day: number;
}

interface Point {
  readonly x: number;
  readonly y: number;
}

interface Route {
  readonly corners: readonly Point[];
  readonly start: number;
}

interface Mover {
  readonly route: Route;
  distance: number;
  speed: number;
}

interface Lot {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly height: number;
  readonly seed: number;
}

interface Palette {
  readonly ground: string;
  readonly road: string;
  readonly line: string;
  readonly top: string;
  readonly left: string;
  readonly right: string;
  readonly park: string;
  readonly window: string;
}

/** How long a signal takes from the tower to the unit, in seconds. */
const FLIGHT = 1.9;
/** Streets run on every whole number from -EDGE to EDGE. */
const EDGE = 9;
const ROAD = 0.15;
const TOWER: Point = { x: -0.5, y: -2.5 };
const TOWER_HEIGHT = 1.7;
/** Blocks per second for each km/h. */
const PACE = 0.0085;

const loop = (x0: number, y0: number, x1: number, y1: number, start: number): Route => ({
  corners: [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ],
  start,
});

/** Where each unit drives, or where it is parked. */
const UNIT_ROUTES: Record<string, Route> = {
  'EJ-101': loop(-2, -1, 2, 2, 0.6),
  'EJ-102': loop(1, -3, 4, 0, 10.5),
  'EJ-103': loop(-4, 0, -1, 3, 3.5),
  'EJ-104': loop(-2, -2, 2, 1, 3),
};

const NIGHT = {
  ground: '#0b1830',
  road: '#1c3357',
  line: '#3b5a8c',
  top: '#223d69',
  left: '#132848',
  right: '#1a3359',
  park: '#0d3a45',
  window: '#ffd58a',
};
const DAWN: typeof NIGHT = {
  ground: '#3d4a78',
  road: '#5c6a9b',
  line: '#a9b3d6',
  top: '#d9b7b0',
  left: '#6d6a98',
  right: '#e39a7d',
  park: '#3f7d76',
  window: '#fff1cf',
};

const DAY: typeof NIGHT = {
  ground: '#c9d8ea',
  road: '#f6f9fe',
  line: '#a5b7d2',
  top: '#ffffff',
  left: '#a9bedd',
  right: '#cbdaee',
  park: '#9fd8b1',
  window: '#6f97cc',
};

/** A number from 0 to 1 that depends only on the seed: the city is the same on every visit. */
export function noise(seed: number): number {
  let hash = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

const channels = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

export function mix(from: string, to: string, part: number): string {
  const target = channels(to);
  const mixed = channels(from).map((value, i) => Math.round(value + (target[i] - value) * part));
  return `rgb(${mixed.join(' ')})`;
}

const approach = (value: number, target: number, seconds: number, pace: number) =>
  value + (target - value) * (1 - Math.exp(-seconds * pace));

const lengthOf = (route: Route) =>
  route.corners.reduce((sum, corner, i) => {
    const next = route.corners[(i + 1) % route.corners.length];
    return sum + Math.abs(next.x - corner.x) + Math.abs(next.y - corner.y);
  }, 0);

/** Where something is along its route, and which way it looks. */
export function along(route: Route, distance: number): Point & { dx: number; dy: number } {
  const total = lengthOf(route);
  let left = ((distance % total) + total) % total;
  let corner = route.corners[0];
  let next = route.corners[1];
  for (let i = 0; i < route.corners.length; i++) {
    corner = route.corners[i];
    next = route.corners[(i + 1) % route.corners.length];
    const side = Math.abs(next.x - corner.x) + Math.abs(next.y - corner.y);
    if (left <= side) break;
    left -= side;
  }
  const dx = Math.sign(next.x - corner.x);
  const dy = Math.sign(next.y - corner.y);
  return { x: corner.x + dx * left, y: corner.y + dy * left, dx, dy };
}

function buildLots(): Lot[] {
  const lots: Lot[] = [];
  for (let i = -EDGE; i < EDGE; i++) {
    for (let j = -EDGE; j < EDGE; j++) {
      const block = (i + 50) * 131 + (j + 50) * 17;
      if (isTower(i, j) || noise(block) < 0.13) continue;
      for (let lot = 0; lot < 4; lot++) {
        const seed = block * 7 + lot;
        if (noise(seed) < 0.12) continue;
        lots.push({
          x: i + 0.2 + (lot % 2) * 0.32,
          y: j + 0.2 + Math.floor(lot / 2) * 0.32,
          size: 0.27,
          height: 0.12 + noise(seed + 9) ** 2.4 * 0.55,
          seed,
        });
      }
    }
  }
  return lots;
}

/** A building right in front of a unit turns to glass, so the unit is never lost from sight. */
function hides(lot: Lot, unit: Point): boolean {
  const right = lot.x + lot.size / 2 - unit.x;
  const down = lot.y + lot.size / 2 - unit.y;
  return right + down > 0 && right + down < 1.5 && Math.abs(right - down) < 0.42;
}

const isTower = (i: number, j: number) => i === Math.floor(TOWER.x) && j === Math.floor(TOWER.y);

const TRAFFIC: readonly Route[] = Array.from({ length: 16 }, (_, i) => {
  const x = Math.floor(noise(i * 3 + 1) * 12) - 7;
  const y = Math.floor(noise(i * 3 + 2) * 12) - 7;
  const wide = 2 + Math.floor(noise(i * 3 + 3) * 4);
  return loop(x, y, x + wide, y + 2 + (i % 3), noise(i + 70) * 12);
});

export class CityScene {
  private width = 1;
  private height = 1;
  private readonly lots = buildLots();
  private readonly movers = new Map<string, Mover>();
  private readonly traffic: Mover[] = TRAFFIC.map((route, i) => ({
    route,
    distance: route.start,
    speed: 26 + noise(i + 40) * 26,
  }));

  private state: SceneState = { units: [], selected: null, signal: null, danger: null, day: 0 };
  private readonly camera = { x: 0, y: 0, zoom: 1 };
  private day = 0;
  private clock = 0;
  private flight = 0;
  private palette: Palette = NIGHT;

  /** The light theme of the page. */
  private light = false;

  constructor(private readonly ctx: CanvasRenderingContext2D) {}

  setLight(light: boolean): void {
    this.light = light;
  }

  resize(width: number, height: number, density: number): void {
    this.width = width;
    this.height = height;
    this.ctx.setTransform(density, 0, 0, density, 0, 0);
  }

  update(state: SceneState): void {
    if (state.signal?.id !== this.state.signal?.id) this.flight = 0;
    this.state = state;
    for (const unit of state.units) {
      if (this.movers.has(unit.id)) continue;
      const route = UNIT_ROUTES[unit.id];
      this.movers.set(unit.id, { route, distance: route.start, speed: unit.speed });
    }
  }

  /** Moves the city forward. */
  advance(seconds: number): void {
    this.clock += seconds;
    if (this.state.signal) this.flight = Math.min(1, this.flight + seconds / FLIGHT);
    for (const mover of this.traffic) mover.distance += mover.speed * PACE * seconds;
    for (const unit of this.state.units) {
      const mover = this.movers.get(unit.id)!;
      mover.speed = approach(mover.speed, unit.speed, seconds, 2.4);
      if (unit.speed === 0 && mover.speed < 0.6) mover.speed = 0;
      mover.distance += mover.speed * PACE * seconds;
    }
    this.day = approach(this.day, this.state.day, seconds, 1.1);
    const target = this.cameraTarget();
    this.camera.x = approach(this.camera.x, target.x, seconds, 2.6);
    this.camera.y = approach(this.camera.y, target.y, seconds, 2.6);
    this.camera.zoom = approach(this.camera.zoom, target.zoom, seconds, 2.6);
  }

  /** Everything in its final place at once, for whoever prefers no motion. */
  settle(): void {
    Object.assign(this.camera, this.cameraTarget());
    this.day = this.state.day;
    this.flight = this.state.signal ? 1 : 0;
    for (const unit of this.state.units) this.movers.get(unit.id)!.speed = unit.speed;
  }

  /** The unit under the pointer, if any. */
  pick(x: number, y: number): string | null {
    const near = this.state.units
      .map((unit) => {
        const pin = this.pinOf(unit.id);
        return { id: unit.id, far: Math.hypot(pin.x - x, pin.y - y) };
      })
      .sort((a, b) => a.far - b.far)[0];
    return near && near.far < 34 ? near.id : null;
  }

  draw(): void {
    const day = this.day;
    this.palette = Object.fromEntries(
      Object.entries(NIGHT).map(([name, color]) => [
        name,
        this.light
          ? DAY[name as keyof typeof DAY]
          : mix(color, DAWN[name as keyof typeof DAWN], day),
      ]),
    ) as unknown as Palette;
    this.ctx.globalAlpha = 1;
    this.ctx.fillStyle = this.palette.ground;
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.drawStreets();
    this.drawCity();
    this.drawLight();
    this.drawSignal();
    for (const unit of this.state.units) this.drawPin(unit);
    if (this.state.danger) this.drawDanger();
  }

  /** The color of an order on its way: it has to be seen over a bright street too. */
  private get order(): { color: string; rgb: string } {
    return this.light
      ? { color: '#0369a1', rgb: '2 132 199' }
      : { color: '#67e8f9', rgb: '34 211 238' };
  }

  // --- Where things are ------------------------------------------------------------------------

  private get baseScale(): number {
    return Math.max(this.width / 11, this.height / 5.4);
  }

  private get scale(): number {
    return this.baseScale * this.camera.zoom;
  }

  private cameraTarget(): { x: number; y: number; zoom: number } {
    const { signal, selected } = this.state;
    const followed = signal?.unitId ?? selected;
    if (!followed || !this.movers.has(followed)) return { x: 0, y: 0, zoom: 1 };
    const unit = this.placeOf(followed);
    if (!signal || this.flight >= 1) return { x: unit.x, y: unit.y, zoom: 1.75 };
    // While the order travels, the tower and the unit are both in the picture.
    const tall = Math.abs(unit.x + unit.y - TOWER.x - TOWER.y) * 0.46 + TOWER_HEIGHT;
    const fits = (this.height * 0.68) / (tall * this.baseScale);
    const lift = TOWER_HEIGHT / 2;
    return {
      x: (unit.x + TOWER.x - lift) / 2,
      y: (unit.y + TOWER.y - lift) / 2,
      zoom: Math.min(1.3, Math.max(0.7, fits)),
    };
  }

  private screen(x: number, y: number, z = 0): Point {
    const across = x - this.camera.x;
    const down = y - this.camera.y;
    const scale = this.scale;
    return {
      x: this.width / 2 + (across - down) * scale * 0.86,
      y: this.height * 0.54 + (across + down) * scale * 0.46 - z * scale,
    };
  }

  private placeOf(id: string) {
    const mover = this.movers.get(id)!;
    return this.lane(mover);
  }

  /** On its side of the street, and next to the curb once it stops. */
  private lane(mover: Mover) {
    const place = along(mover.route, mover.distance);
    const side = mover.speed < 4 ? 0.1 : 0.055;
    return { ...place, x: place.x - place.dy * side, y: place.y + place.dx * side };
  }

  private pinOf(id: string): Point {
    const place = this.placeOf(id);
    const base = this.screen(place.x, place.y, 0.1);
    return { x: base.x, y: base.y - 30 };
  }

  private isVisible(point: Point): boolean {
    const margin = this.scale;
    return (
      point.x > -margin &&
      point.x < this.width + margin &&
      point.y > -margin &&
      point.y < this.height + margin
    );
  }

  // --- Drawing ---------------------------------------------------------------------------------

  private trace(points: readonly Point[]): void {
    points.forEach((point, i) =>
      i ? this.ctx.lineTo(point.x, point.y) : this.ctx.moveTo(point.x, point.y),
    );
    this.ctx.closePath();
  }

  private polygon(color: string, points: readonly Point[]): void {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.trace(points);
    this.ctx.fill();
  }

  private slab(color: string, x0: number, y0: number, x1: number, y1: number, z = 0): void {
    this.polygon(color, [
      this.screen(x0, y0, z),
      this.screen(x1, y0, z),
      this.screen(x1, y1, z),
      this.screen(x0, y1, z),
    ]);
  }

  private drawStreets(): void {
    for (let i = -EDGE; i <= EDGE; i++) {
      this.slab(this.palette.road, -EDGE, i - ROAD, EDGE, i + ROAD);
      this.slab(this.palette.road, i - ROAD, -EDGE, i + ROAD, EDGE);
    }
    this.ctx.strokeStyle = this.palette.line;
    this.ctx.lineWidth = Math.max(1, this.scale * 0.012);
    this.ctx.setLineDash([this.scale * 0.09, this.scale * 0.11]);
    this.ctx.beginPath();
    for (let i = -EDGE; i <= EDGE; i++) {
      for (const [from, to] of [
        [this.screen(-EDGE, i), this.screen(EDGE, i)],
        [this.screen(i, -EDGE), this.screen(i, EDGE)],
      ]) {
        this.ctx.moveTo(from.x, from.y);
        this.ctx.lineTo(to.x, to.y);
      }
    }
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  /** Buildings and vehicles from back to front, so the near ones cover the far ones. */
  private drawCity(): void {
    const things: { depth: number; draw: () => void }[] = [];
    const units = this.state.units.map((unit) => this.placeOf(unit.id));
    for (const lot of this.lots) {
      if (!this.isVisible(this.screen(lot.x, lot.y))) continue;
      const solid = units.some((unit) => hides(lot, unit)) ? 0.22 : 1;
      things.push({ depth: lot.x + lot.y + lot.size, draw: () => this.drawLot(lot, solid) });
    }
    for (const mover of this.traffic) {
      const place = this.lane(mover);
      things.push({
        depth: place.x + place.y,
        draw: () => this.drawCar(place, { body: '#8fa8cc', lights: true, size: 0.75 }),
      });
    }
    for (const unit of this.state.units) {
      const place = this.placeOf(unit.id);
      const look = { body: colorOf(unit), lights: !unit.locked, size: 1.15 };
      things.push({ depth: place.x + place.y, draw: () => this.drawCar(place, look) });
    }
    things.push({ depth: TOWER.x + TOWER.y + 0.3, draw: () => this.drawTower() });
    things.sort((a, b) => a.depth - b.depth);
    for (const thing of things) thing.draw();
  }

  private box(x: number, y: number, wide: number, deep: number, from: number, to: number): void {
    const { left, right, top } = this.palette;
    this.wall(left, [x, y + deep], [x + wide, y + deep], from, to);
    this.wall(right, [x + wide, y], [x + wide, y + deep], from, to);
    this.slab(top, x, y, x + wide, y + deep, to);
  }

  private wall(
    color: string,
    a: readonly [number, number],
    b: readonly [number, number],
    from: number,
    to: number,
  ): void {
    this.polygon(color, [
      this.screen(...a, from),
      this.screen(...b, from),
      this.screen(...b, to),
      this.screen(...a, to),
    ]);
  }

  private drawLot(lot: Lot, solid: number): void {
    if (lot.height < 0.14) {
      this.slab(this.palette.park, lot.x, lot.y, lot.x + lot.size, lot.y + lot.size, 0.01);
      return;
    }
    this.ctx.globalAlpha = solid;
    this.box(lot.x, lot.y, lot.size, lot.size, 0, lot.height);
    this.ctx.globalAlpha = (this.light ? 0.6 : 0.85 - this.day * 0.55) * solid;
    this.ctx.fillStyle = this.palette.window;
    this.ctx.beginPath();
    const floors = Math.floor(lot.height / 0.1);
    for (let floor = 0; floor < floors; floor++) {
      for (let column = 0; column < 6; column++) {
        if (noise(lot.seed * 31 + floor * 7 + column) > 0.36) continue;
        this.traceWindow(lot, floor, column);
      }
    }
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }

  /** Columns 0 to 2 are on one wall, 3 to 5 on the other. */
  private traceWindow(lot: Lot, floor: number, column: number): void {
    const start = 0.04 + (column % 3) * 0.075;
    const edge = lot.size;
    const at = (part: number): readonly [number, number] =>
      column < 3 ? [lot.x + part, lot.y + edge] : [lot.x + edge, lot.y + part];
    const low = 0.035 + floor * 0.1;
    this.trace([
      this.screen(...at(start), low),
      this.screen(...at(start + 0.045), low),
      this.screen(...at(start + 0.045), low + 0.045),
      this.screen(...at(start), low + 0.045),
    ]);
  }

  private drawCar(
    place: Point & { dx: number; dy: number },
    look: { body: string; lights: boolean; size: number },
  ): void {
    const long = 0.085 * look.size;
    const wide = 0.042 * look.size;
    const halfX = place.dx ? long : wide;
    const halfY = place.dy ? long : wide;
    if (look.lights) this.drawHeadlights(place, long, wide);
    const saved = this.palette;
    this.palette = {
      ...saved,
      top: look.body,
      left: shade(look.body, 0.45),
      right: shade(look.body, 0.25),
    };
    this.box(place.x - halfX, place.y - halfY, halfX * 2, halfY * 2, 0.015, 0.075 * look.size);
    this.palette = saved;
  }

  private drawHeadlights(
    place: Point & { dx: number; dy: number },
    long: number,
    wide: number,
  ): void {
    const reach = 0.42;
    const nose: Point = { x: place.x + place.dx * long, y: place.y + place.dy * long };
    const end = (side: number): Point =>
      this.screen(
        nose.x + place.dx * reach - place.dy * side * 0.13,
        nose.y + place.dy * reach + place.dx * side * 0.13,
      );
    const near = (side: number): Point =>
      this.screen(nose.x - place.dy * side * wide, nose.y + place.dx * side * wide);
    const from = this.screen(nose.x, nose.y);
    const to = this.screen(nose.x + place.dx * reach, nose.y + place.dy * reach);
    const beam = this.ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    beam.addColorStop(0, `rgb(255 240 200 / ${this.light ? 0 : 0.6 - this.day * 0.45})`);
    beam.addColorStop(1, 'rgb(255 240 200 / 0)');
    this.ctx.fillStyle = beam;
    this.ctx.beginPath();
    this.trace([near(-1), end(-1), end(1), near(1)]);
    this.ctx.fill();
  }

  private drawTower(): void {
    const { x, y } = TOWER;
    this.box(x - 0.2, y - 0.2, 0.4, 0.4, 0, 0.5);
    this.box(x - 0.035, y - 0.035, 0.07, 0.07, 0.5, TOWER_HEIGHT);
    const tip = this.screen(x, y, TOWER_HEIGHT);
    const breath = this.state.signal ? 1 : 0.5 + Math.sin(this.clock * 1.6) * 0.15;
    this.glow(tip, this.scale * 0.32 * breath, this.order.rgb, 0.7);
    this.disc(tip, Math.max(2.5, this.scale * 0.035), this.light ? '#0369a1' : '#a5f3fc');
  }

  /** Sunrise: warm light that enters from the top right corner. */
  private drawLight(): void {
    if (this.day < 0.01) return;
    const warmth = (this.light ? 0.3 : 0.62) * this.day;
    const sun = this.ctx.createLinearGradient(this.width, 0, this.width * 0.3, this.height);
    sun.addColorStop(0, `rgb(255 178 112 / ${warmth})`);
    sun.addColorStop(0.55, `rgb(255 140 120 / ${warmth / 4})`);
    sun.addColorStop(1, 'rgb(255 140 120 / 0)');
    this.ctx.fillStyle = sun;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawSignal(): void {
    const { signal } = this.state;
    if (!signal) return;
    const from = this.screen(TOWER.x, TOWER.y, TOWER_HEIGHT);
    const to = this.pinOf(signal.unitId);
    const top = Math.min(from.y, to.y) - this.scale * 0.7;
    const at = (part: number): Point => {
      const rest = 1 - part;
      return {
        x: rest * rest * from.x + 2 * rest * part * ((from.x + to.x) / 2) + part * part * to.x,
        y: rest * rest * from.y + 2 * rest * part * top + part * part * to.y,
      };
    };
    const head = 1 - (1 - this.flight) ** 2;
    for (let i = 0; i < 26; i++) {
      const part = head - i * 0.016;
      if (part <= 0) break;
      this.ctx.globalAlpha = (1 - i / 26) * (this.flight < 1 ? 1 : 0.35);
      this.disc(at(part), Math.max(0.8, 5 - i * 0.17), this.order.color);
    }
    this.ctx.globalAlpha = 1;
    if (this.flight < 1) this.glow(at(head), 26, this.order.rgb, 0.8);
    else this.drawRings(to, signal.kind === 'alarm' ? '#fbbf24' : this.order.color);
  }

  /** Rings around a unit that has just received an order. */
  private drawRings(center: Point, color: string): void {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2.5;
    for (let ring = 0; ring < 3; ring++) {
      const part = (this.clock * 0.55 + ring / 3) % 1;
      this.ctx.globalAlpha = 1 - part;
      this.ctx.beginPath();
      this.ctx.arc(center.x, center.y, 16 + part * 40, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    this.ctx.globalAlpha = 1;
  }

  private drawPin(unit: SceneUnit): void {
    const { ctx } = this;
    const place = this.placeOf(unit.id);
    const base = this.screen(place.x, place.y, 0.08);
    const pin = this.pinOf(unit.id);
    const color = colorOf(unit);
    const chosen = this.state.selected === unit.id;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(pin.x, pin.y);
    ctx.stroke();
    if (chosen) this.glow(pin, 34, this.order.rgb, 0.55);
    this.disc(pin, chosen ? 14 : 11, '#0b1830');
    this.disc(pin, chosen ? 11.5 : 8.5, color);
    if (unit.locked) this.drawLock(pin);
    ctx.font = `600 ${chosen ? 14 : 12}px "Figtree Variable", sans-serif`;
    ctx.textAlign = 'center';
    const text = unit.speed > 80 ? `${unit.id}  ${unit.speed} km/h` : unit.id;
    const half = ctx.measureText(text).width / 2 + 7;
    const top = pin.y - (chosen ? 40 : 34);
    const speeding = unit.speed > 80;
    const plate = this.light ? '#ffffff' : 'rgb(11 24 48 / 0.92)';
    ctx.fillStyle = speeding ? '#991b1b' : plate;
    ctx.beginPath();
    ctx.roundRect(pin.x - half, top, half * 2, 21, 6);
    ctx.fill();
    ctx.fillStyle = this.light && !speeding ? '#0b1830' : '#ffffff';
    ctx.fillText(text, pin.x, top + 15);
  }

  private drawLock(center: Point): void {
    const { ctx } = this;
    ctx.fillStyle = '#0b1830';
    ctx.strokeStyle = '#0b1830';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(center.x, center.y - 1.5, 2.8, Math.PI, 0);
    ctx.stroke();
    ctx.fillRect(center.x - 4, center.y - 1.5, 8, 6);
  }

  /** What a stopped engine in traffic would look like: a warning, never a crash. */
  private drawDanger(): void {
    const center = { x: this.width / 2, y: this.height / 2 };
    const far = Math.hypot(center.x, center.y);
    const red = this.ctx.createRadialGradient(
      center.x,
      center.y,
      far * 0.35,
      center.x,
      center.y,
      far,
    );
    red.addColorStop(0, 'rgb(220 38 38 / 0)');
    red.addColorStop(1, 'rgb(220 38 38 / 0.75)');
    this.ctx.fillStyle = red;
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.drawRings(this.pinOf(this.state.danger!), '#fca5a5');
  }

  private disc(center: Point, radius: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private glow(center: Point, radius: number, rgb: string, strength: number): void {
    const light = this.ctx.createRadialGradient(
      center.x,
      center.y,
      0,
      center.x,
      center.y,
      Math.max(1, radius),
    );
    light.addColorStop(0, `rgb(${rgb} / ${strength})`);
    light.addColorStop(1, `rgb(${rgb} / 0)`);
    this.disc(center, Math.max(1, radius), light as unknown as string);
  }
}

/** The same colors Vigiliner uses: green moves, amber is still, and red is locked. */
export function colorOf(unit: SceneUnit): string {
  if (unit.locked) return '#f87171';
  return unit.speed > 5 ? '#34d399' : '#fbbf24';
}

const shade = (color: string, part: number) => mix(color, '#0b1830', part);
