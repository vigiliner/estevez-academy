import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Product, ProductFamily } from '../../../shared/models/product.model';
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
  moduleStory: { time: '08:00', title: `Título ${slug}`, text: `Texto ${slug}` },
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
    fixture.detectChanges();
    host = fixture.nativeElement;
  }

  const chapter = () => host.querySelector('h3')?.textContent?.trim();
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

  it('plays once by itself, stop after stop, and rests at the last one', () => {
    open(false);
    expect(host.querySelector('h2')?.textContent).toContain('Un día en la flota');
    expect(chapter()).toBe('Título Ruta');
    expect(play().textContent).toContain('Pausar');
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Título Taller');
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Cierre');
    expect(host.textContent).toContain('Lo último.');
    wait(CHAPTER_MS);
    expect(play().textContent).toContain('Ver de nuevo');
    wait(CHAPTER_MS * 3);
    expect(chapter()).toBe('Cierre');
    click(play());
    expect(chapter()).toBe('Título Ruta');
  });

  it('pauses and goes on from the same stop', () => {
    open(false);
    click(play());
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Ruta');
    expect(play().textContent).toContain('Reproducir');
    click(play());
    wait(CHAPTER_MS);
    expect(chapter()).toBe('Título Taller');
  });

  it('stays where the reader chooses, and links to that module', () => {
    open(false);
    click(stops()[1]);
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Taller');
    expect(stops().map((button) => button.getAttribute('aria-current'))).toEqual([
      null,
      'step',
      null,
    ]);
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/productos/Taller');
  });

  it('does not start by itself when the reader prefers less motion', () => {
    open(true);
    wait(CHAPTER_MS * 2);
    expect(chapter()).toBe('Título Ruta');
    expect(play().textContent).toContain('Reproducir');
  });
});
