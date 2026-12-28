import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { FeaturedGuide } from '../../shared/models/product.model';
import { ProductsService } from '../products/data/products.service';
import { READERS } from './readers';
import { TaskFinder } from './task-finder';

describe('TaskFinder', () => {
  let fixture: ComponentFixture<TaskFinder>;
  let host: HTMLElement;

  function render(guides: readonly FeaturedGuide[]): void {
    fixture = TestBed.createComponent(TaskFinder);
    fixture.componentRef.setInput('guides', guides);
    host = fixture.nativeElement;
    fixture.detectChanges();
  }
  const realGuides = () => TestBed.inject(ProductsService).guides();
  const buttons = () => [...host.querySelectorAll('button')];
  const links = () => [...host.querySelectorAll('a')];

  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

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

  it('starts with the employee and changes the tasks with the reader', () => {
    render(realGuides());
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('true');
    expect(links()[1].textContent).toContain('Pedir vacaciones');

    const driver = buttons().find((item) => item.textContent?.trim() === 'Manejo una unidad')!;
    driver.click();
    fixture.detectChanges();
    expect(driver.getAttribute('aria-pressed')).toBe('true');
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('false');
    expect(links()[0].getAttribute('href')).toBe(
      '/productos/vigiliner-taller/manual#guia-reportar-falla',
    );
  });

  it('leaves out the readers with nothing to do', () => {
    const { iconPath: _, ...guide } = realGuides().find(({ id }) => id.endsWith('reportar-falla'))!;
    render([{ ...guide, iconUrl: 'demo.png' }]);
    expect(buttons().map((item) => item.textContent?.trim())).toEqual(['Manejo una unidad']);
    expect(host.querySelector('img')).not.toBeNull();
    render([]);
    expect(links()).toHaveLength(0);
  });
});
