import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ManualScreenshot, ScreenshotSelection } from '../../models/product.model';
import { ScreenshotBlock } from './screenshot-block';

const shot = (name: string): ManualScreenshot => ({
  src: `capturas/${name}.webp`,
  width: 1200,
  height: 700,
  alt: `Captura de ${name}`,
});
const SHOTS = [shot('lista'), shot('formulario'), shot('aviso')];

describe('ScreenshotBlock', () => {
  let fixture: ComponentFixture<ScreenshotBlock>;
  let host: HTMLElement;

  function render(screenshots?: readonly ManualScreenshot[], pending = false): void {
    fixture = TestBed.createComponent(ScreenshotBlock);
    fixture.componentRef.setInput('screenshots', screenshots);
    fixture.componentRef.setInput('pending', pending);
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  const button = (label: string) =>
    host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  const shown = () => host.querySelector('app-screenshot-frame img')?.getAttribute('alt');
  const click = (label: string) => {
    button(label).click();
    fixture.detectChanges();
  };

  afterEach(() => vi.unstubAllGlobals());

  it('renders nothing without captures, or a note when they are planned', () => {
    render();
    expect(host.textContent?.trim()).toBe('');
    render(undefined, true);
    expect(host.querySelector('[role="note"]')?.textContent).toContain('Captura en preparación');
  });

  it('shows a single capture without carousel controls', () => {
    render([SHOTS[0]]);
    expect(shown()).toBe('Captura de lista');
    expect(button('Captura siguiente')).toBeNull();
    expect(host.querySelector('[role="group"]')).toBeNull();
  });

  it('pages through the captures, with the arrows disabled at the ends', () => {
    render(SHOTS);
    expect(button('Captura anterior').disabled).toBe(true);
    click('Captura siguiente');
    click('Captura siguiente');
    expect(shown()).toBe('Captura de aviso');
    expect(host.textContent).toContain('3 de 3');
    expect(button('Captura siguiente').disabled).toBe(true);
    click('Captura anterior');
    expect(shown()).toBe('Captura de formulario');
  });

  it.each([
    { reduceMotion: false, behavior: 'smooth' },
    { reduceMotion: true, behavior: 'auto' },
  ])('brings a thumbnail pick to view ($behavior)', ({ reduceMotion, behavior }) => {
    vi.stubGlobal('matchMedia', () => ({ matches: reduceMotion }));
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
      callback();
      return 0;
    });
    render(SHOTS);
    const scrollIntoView = vi.fn();
    host.querySelector('app-screenshot-frame')!.scrollIntoView = scrollIntoView;
    click('Captura 2: Captura de formulario');
    expect(shown()).toBe('Captura de formulario');
    expect(button('Captura 2: Captura de formulario').getAttribute('aria-current')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior });
  });

  it('opens full screen with the captures of this step only', () => {
    render(SHOTS);
    const opened: ScreenshotSelection[] = [];
    fixture.componentInstance.opened.subscribe((selection) => opened.push(selection));
    click('Captura siguiente');
    host.querySelector<HTMLButtonElement>('button[title="Pantalla completa"]')!.click();
    expect(opened).toEqual([{ screenshots: SHOTS, screenshot: SHOTS[1] }]);
  });

  it('goes back to the first capture when the step changes', () => {
    render(SHOTS);
    click('Captura siguiente');
    fixture.componentRef.setInput('screenshots', [shot('baja'), shot('alta')]);
    fixture.detectChanges();
    expect(shown()).toBe('Captura de baja');
  });
});
