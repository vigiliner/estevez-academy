import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManualStepList],
      providers: [provideRouter([])],
    }).compileComponents();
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

  it('puts the practice map only in the step that asks for it', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    fixture.componentRef.setInput('steps', [STEPS[0], { ...STEPS[1], practice: 'fleet-map' }]);
    fixture.detectChanges();
    const [practice, ...others] = await fixture.getDeferBlocks();
    expect(others).toHaveLength(0);
    await practice.render(DeferBlockState.Complete);
    expect(steps()[0].querySelector('app-fleet-practice')).toBeNull();
    expect(steps()[1].textContent).toContain('Practica sin riesgo');
  });

  it('puts the workshop practice in the step of the orders', async () => {
    fixture.componentRef.setInput('steps', [{ ...STEPS[0], practice: 'workshop' }]);
    fixture.detectChanges();
    const [practice, ...others] = await fixture.getDeferBlocks();
    expect(others).toHaveLength(0);
    await practice.render(DeferBlockState.Complete);
    expect(steps()[0].querySelector('app-workshop-practice')).not.toBeNull();
  });

  it('puts the policy practice in the step of the due dates', async () => {
    fixture.componentRef.setInput('steps', [{ ...STEPS[0], practice: 'policy' }]);
    fixture.detectChanges();
    const [practice, ...others] = await fixture.getDeferBlocks();
    expect(others).toHaveLength(0);
    await practice.render(DeferBlockState.Complete);
    expect(steps()[0].querySelector('app-policy-practice')).not.toBeNull();
  });

  it('puts the fuel practice in the step of the loads', async () => {
    fixture.componentRef.setInput('steps', [{ ...STEPS[0], practice: 'fuel' }]);
    fixture.detectChanges();
    const [practice, ...others] = await fixture.getDeferBlocks();
    expect(others).toHaveLength(0);
    await practice.render(DeferBlockState.Complete);
    expect(steps()[0].querySelector('app-fuel-practice')).not.toBeNull();
  });

  it('puts the access practice in the step of the users', async () => {
    fixture.componentRef.setInput('steps', [{ ...STEPS[0], practice: 'access' }]);
    fixture.detectChanges();
    const [practice, ...others] = await fixture.getDeferBlocks();
    expect(others).toHaveLength(0);
    await practice.render(DeferBlockState.Complete);
    expect(steps()[0].querySelector('app-access-practice')).not.toBeNull();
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
