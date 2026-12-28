import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { FeaturedGuide } from '../../shared/models/product.model';
import { ProductsService } from '../products/data/products.service';
import { READERS } from './readers';
import { TaskFinder } from './task-finder';

describe('TaskFinder', () => {
  let fixture: ComponentFixture<TaskFinder> | undefined;
  let host: HTMLElement;

  function render(guides: readonly FeaturedGuide[]): void {
    fixture = TestBed.createComponent(TaskFinder);
    fixture.componentRef.setInput('guides', guides);
    fixture.componentRef.setInput('featured', TestBed.inject(ProductsService).featuredGuides());
    host = fixture.nativeElement;
    fixture.detectChanges();
  }
  function choose(value: string): void {
    select().value = value;
    select().dispatchEvent(new Event('change'));
    fixture!.detectChanges();
  }
  const realGuides = () => TestBed.inject(ProductsService).guides();
  const select = () => host.querySelector('select')!;
  const options = () => [...select().options].map((option) => option.text.trim());
  const links = () => [...host.querySelectorAll('ul:not([aria-hidden]) a')];

  beforeEach(() => {
    // jsdom has neither: the ribbon only needs them to exist here.
    const observer = class {
      observe = vi.fn();
      disconnect = vi.fn();
    };
    vi.stubGlobal('ResizeObserver', observer);
    vi.stubGlobal('IntersectionObserver', observer);
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    fixture?.destroy();
    vi.unstubAllGlobals();
  });

  it('offers every reader three tasks that exist in the manuals', () => {
    const ids = new Set(realGuides().map((guide) => guide.id));
    for (const { label, tasks } of READERS) {
      expect(tasks, label).toHaveLength(3);
      expect(
        tasks.filter((task) => !ids.has(task.guideId)),
        label,
      ).toEqual([]);
    }
  });

  it('shows the common tasks until the reader says who they are, and again on request', () => {
    render(realGuides());
    const common = links().length;
    expect(common).toBeGreaterThan(10);
    expect(options()[0]).toBe('¿Quién eres?');

    choose('conductor');
    expect(links()).toHaveLength(3);
    expect(links()[0].textContent?.trim()).toBe('Reportar una falla');
    expect(links()[0].getAttribute('href')).toBe(
      '/productos/vigiliner-taller/manual#guia-reportar-falla',
    );
    expect(options()[0]).toBe('Ver todas las tareas');

    choose('');
    expect(links()).toHaveLength(common);
  });

  it('leaves out the readers with nothing to do', () => {
    render(realGuides().filter(({ id }) => id.endsWith('reportar-falla')));
    expect(options()).toEqual(['¿Quién eres?', 'Manejo una unidad']);
  });
});
