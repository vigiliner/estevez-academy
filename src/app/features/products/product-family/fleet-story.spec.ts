import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Product, ProductFamily } from '../../../shared/models/product.model';
import { CITY, HORIZON, lightAt } from './fleet-city';
import { buildRoute } from './fleet-route';
import { CHAPTER_MS, FleetStory } from './fleet-story';

const FAMILY: ProductFamily = {
  slug: 'flota',
  name: 'Flota',
  shortDescription: '',
  journeyTitle: 'Un día en la flota',
  journeyIntro: 'Sigue a la unidad.',
  logoUrl: 'x.png',
  logoWidth: 1,
  logoHeight: 1,
};
const stop = (slug: string, more: Partial<Product> = {}): Product => ({
  slug,
  name: `Flota · ${slug}`,
  moduleName: slug,
  moduleIcon: 'fuel',
  moduleStory: { time: '08:00', title: `Título ${slug}`, text: `Sale la EJ-101 a ${slug}` },
  shortDescription: '',
  status: 'disponible',
  functionalDoc: [],
  technicalDoc: [],
  userManual: [],
  ...more,
});
const PLAIN = stop('Fin', {
  moduleName: undefined,
  moduleIcon: undefined,
  moduleStory: undefined,
  moduleStage: 'Cierre',
  moduleSummary: 'Lo último.',
});

describe('FleetStory', () => {
  let fixture: ComponentFixture<FleetStory>;
  let host: HTMLElement;

  function open(prefersCalm: boolean): void {
    vi.stubGlobal('matchMedia', () => ({ matches: prefersCalm }));
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(FleetStory);
    fixture.componentRef.setInput('family', FAMILY);
    fixture.componentRef.setInput('modules', [stop('Ruta'), stop('Taller'), PLAIN]);
    fixture.componentRef.setInput('stats', [{ value: 3, label: 'módulos' }]);
    fixture.detectChanges();
    host = fixture.nativeElement;
  }

  const chapter = () => host.querySelector('.fleet-chapter h3')?.textContent?.trim();
  const play = () => [...host.querySelectorAll('button')].find((button) => !button.closest('ol'))!;
  const stops = () => [...host.querySelectorAll<HTMLButtonElement>('ol button')];
  const wait = (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  const click = (button: HTMLButtonElement) => {
    button.click();
    fixture.detectChanges();
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const plate = () => host.querySelector('.fleet-chapter p > span')?.textContent?.trim();
  const units = () => [...host.querySelectorAll<SVGGElement>('.fleet-unit')];
  const cards = () => [...host.querySelectorAll<HTMLElement>('ul > li')];
  const lit = () => cards().map((card) => !!card.querySelector('.fleet-card-lit'));
  const send = (card: HTMLElement, type: string) => {
    card.dispatchEvent(new Event(type));
    fixture.detectChanges();
  };

  it('shows the family, its numbers and a card under every stop', () => {
    open(false);
    expect(host.querySelector('h1')?.textContent).toContain('Flota');
    expect(host.querySelector('dl')?.textContent).toContain('módulos');
    expect(cards()).toHaveLength(3);
    expect(host.querySelector('ul a')?.getAttribute('href')).toBe('/productos/Ruta');
  });

  it('goes stop after stop, lighting the card of each one', () => {
    open(false);
    expect(chapter()).toBe('Título Ruta');
    expect(lit()).toEqual([true, false, false]);
    expect(play().getAttribute('aria-label')).toBe('Pausar la historia');
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Título Taller');
    expect(lit()).toEqual([false, true, false]);
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Cierre');
    expect(host.textContent).toContain('Lo último.');
  });

  it('starts again by itself with another unit of another color', () => {
    open(false);
    const color = () => units().at(-1)?.querySelector('circle')?.getAttribute('fill');
    expect(plate()).toBe('EJ-101');
    expect(host.querySelector('.fleet-chapter')?.textContent).toContain('Sale la EJ-101');
    const first = color();
    wait(CHAPTER_MS * 2);
    expect(units()).toHaveLength(1);
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Título Ruta');
    expect(plate()).toBe('EJ-102');
    expect(host.querySelector('.fleet-chapter')?.textContent).toContain('Sale la EJ-102');
    expect(color()).not.toBe(first);
    // The one before drives off to the end of the road.
    expect(units()).toHaveLength(2);
    expect(units()[0].style.getPropertyValue('--at')).toBe('100');
    wait(CHAPTER_MS * 9);
    expect(plate()).toBe('EJ-101');
  });

  it('moves the sun with the unit and draws both a day and a night sky', () => {
    open(false);
    const light = () => host.querySelector<SVGGElement>('.fleet-light')?.style.transform;
    const morning = light();
    wait(CHAPTER_MS);
    expect(light()).not.toBe(morning);
    expect(host.querySelectorAll('.fleet-sun, .fleet-moon')).toHaveLength(2);
    expect(host.querySelectorAll('.fleet-window')).toHaveLength(CITY.windows.length);
  });

  it('pauses and goes on from the same stop', () => {
    open(false);
    click(play());
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Ruta');
    expect(play().getAttribute('aria-label')).toBe('Reproducir la historia');
    click(play());
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Título Taller');
  });

  it('stays at the stop the reader chooses', () => {
    open(false);
    click(stops()[1]);
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Taller');
    const current = stops().map((button) => button.getAttribute('aria-current'));
    expect(current).toEqual([null, 'step', null]);
  });

  it.each([
    ['mouseenter', 'mouseleave'],
    ['focusin', 'focusout'],
  ])('takes the unit to the card of a %s and goes on from there after it', (enter, leave) => {
    open(false);
    send(cards()[1], enter);
    expect(chapter()).toBe('Título Taller');
    expect(host.querySelector('.fleet-countdown')).toBeNull();
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Taller');
    send(cards()[1], leave);
    expect(host.querySelector('.fleet-countdown')).not.toBeNull();
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Cierre');
  });

  it('does not start by itself when the reader prefers less motion', () => {
    open(true);
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Ruta');
    send(cards()[2], 'mouseenter');
    send(cards()[2], 'mouseleave');
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Cierre');
    expect(play().getAttribute('aria-label')).toBe('Reproducir la historia');
  });
});

describe('the city', () => {
  it('has the sun low at both ends of the day and high at noon, always inside the map', () => {
    const day = [0, 1, 2, 3, 4].map((index) => lightAt(index, 5));
    expect(day[2].y).toBeLessThan(day[0].y);
    expect(day[0].y).toBe(day[4].y);
    expect(day.slice(1).every((light, i) => light.x > day[i].x)).toBe(true);
    expect(day[4].x).toBeLessThan(1200);
    expect(Number.isFinite(lightAt(0, 1).y)).toBe(true);
  });

  it('keeps every window above the ground', () => {
    expect(CITY.windows.length).toBeGreaterThan(20);
    expect(CITY.windows.every((lamp) => lamp.y + 4 < HORIZON)).toBe(true);
  });
});

describe('buildRoute', () => {
  it('puts the stops over the middle of the cards, in order along the road', () => {
    const { stops } = buildRoute(5);
    expect(stops[2].x).toBe(600);
    expect(stops[0].x + stops[4].x).toBe(1200);
    const distances = stops.map((stop) => stop.distance);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(distances[0]).toBeGreaterThan(0);
    expect(distances[4]).toBeLessThan(100);
  });
});
