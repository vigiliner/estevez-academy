import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { ManualStep, ScreenshotSelection } from '../../models/product.model';
import { ManualStepList } from './manual-step-list';

const SHOT = { src: 'capturas/pedir.webp', width: 1200, height: 700, alt: 'Pedir permiso' };
const STEPS: readonly ManualStep[] = [
  { title: 'Pedir un permiso', description: ['Abre el menú.'], screenshots: [SHOT] },
  {
    title: 'Revisar el estado',
    summary: 'Mira si ya te lo aprobaron.',
    description: [],
    fields: [{ name: 'Motivo', what: 'Por qué.' }],
    tables: [{ title: 'Estados', columns: ['Estado'], rows: [{ cells: ['Nuevo'] }] }],
    callouts: [{ kind: 'tip', text: 'Hazlo con tiempo.' }],
    businessRules: ['Solo tu jefe aprueba.'],
    pendingScreenshots: true,
  },
];

describe('ManualStepList', () => {
  let fixture: ComponentFixture<ManualStepList>;
  let host: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ManualStepList);
    fixture.componentRef.setInput('steps', STEPS);
    host = fixture.nativeElement;
  });

  const steps = () => [...host.querySelectorAll<HTMLElement>(':scope > ol > li')];

  it('numbers the steps and gives each one its anchor and copy-link button', () => {
    fixture.componentRef.setInput('idPrefix', 'comun');
    fixture.detectChanges();
    expect(steps().map((step) => step.id)).toEqual([
      'comun-pedir-un-permiso',
      'comun-revisar-el-estado',
    ]);
    const numbers = steps().map((step) => step.querySelector('span')?.textContent?.trim());
    expect(numbers).toEqual(['1', '2']);
    expect(host.querySelectorAll('app-copy-link')).toHaveLength(2);
  });

  it('leaves out the anchors when there is no prefix', () => {
    fixture.detectChanges();
    expect(steps()).toHaveLength(2);
    expect(steps().some((step) => step.hasAttribute('id'))).toBe(false);
    expect(host.querySelector('app-copy-link')).toBeNull();
  });

  it('shows every block a step brings, and only those', () => {
    fixture.detectChanges();
    const [simple, full] = steps();
    expect(simple.textContent).toContain('Abre el menú.');
    expect(simple.querySelector('table, [role="note"]')).toBeNull();
    for (const text of [
      'Mira si ya te lo aprobaron.',
      'Por qué.',
      'Nuevo',
      'Hazlo con tiempo.',
      'Solo tu jefe aprueba.',
      'Captura en preparación.',
    ]) {
      expect(full.textContent).toContain(text);
    }
  });

  it('passes on the capture the reader opens', () => {
    fixture.detectChanges();
    const opened: ScreenshotSelection[] = [];
    fixture.componentInstance.opened.subscribe((selection) => opened.push(selection));
    host.querySelector<HTMLButtonElement>('button[title="Pantalla completa"]')!.click();
    expect(opened).toEqual([{ screenshots: [SHOT], screenshot: SHOT }]);
  });
});
