import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ManualScreenshot } from '../../models/product.model';
import { ScreenshotFrame } from './screenshot-frame';

/** Access to the protected signal under test. */
type Inspectable = { loaderParams: () => unknown };

describe('ScreenshotFrame', () => {
  const shot: ManualScreenshot = {
    src: 'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal.webp',
    width: 1394,
    height: 854,
    alt: 'Mi tiempo personal con el botón Nueva solicitud',
    hiDpi: true,
  };
  let fixture: ComponentFixture<ScreenshotFrame>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ScreenshotFrame);
    fixture.componentRef.setInput('shot', shot);
    fixture.detectChanges();
  });

  // Regression (2026-12-03): a new loaderParams object on every change detection made
  // NgOptimizedImage reload the image forever — the loading shimmer never went away.
  it('keeps the same loaderParams object across change detections', () => {
    const frame = fixture.componentInstance as unknown as Inspectable;
    const first = frame.loaderParams();
    fixture.detectChanges();
    fixture.detectChanges();
    expect(frame.loaderParams()).toBe(first);
    expect(first).toEqual({ hiDpi: true, baseWidth: 1394 });
  });

  it('asks for the @2x copy in the srcset of hiDpi screenshots', () => {
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('srcset')).toContain('01-mi-tiempo-personal@2x.webp 2x');
  });
});

describe('ScreenshotFrame markers and zoom', () => {
  const wide: ManualScreenshot = {
    src: 'capturas/solicitud.webp',
    width: 1200,
    height: 700,
    alt: 'Solicitud por aprobar',
    markers: [
      { x: 50, y: 40, w: 20, h: 10, label: 'Aprobar' },
      { x: 95, y: 95, label: 'Rechazar' },
    ],
  };
  const tall: ManualScreenshot = { ...wide, src: 'capturas/tablero.webp', height: 3000 };
  let fixture: ComponentFixture<ScreenshotFrame>;
  let host: HTMLElement;
  let expanded: ManualScreenshot[];
  let scrolledTo: Element[];

  function render(shot?: ManualScreenshot): void {
    fixture = TestBed.createComponent(ScreenshotFrame);
    fixture.componentRef.setInput('shot', shot);
    fixture.componentRef.setInput('windowTitle', 'Demo ERP › Permisos');
    expanded = [];
    fixture.componentInstance.expand.subscribe((value) => expanded.push(value));
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  function send(element: Element, event: Event): void {
    element.dispatchEvent(event);
    fixture.detectChanges();
  }

  /** jsdom never downloads images: the load event is sent by hand. */
  const load = () => send(host.querySelector('img')!, new Event('load'));
  const click = (element: Element) => send(element, new MouseEvent('click', { bubbles: true }));
  const pins = () => [...host.querySelectorAll<HTMLElement>('.screenshot-marker')];
  const legend = () => [...host.querySelectorAll<HTMLElement>('ol button')];
  const imageButton = () => host.querySelector('img')!.closest('button')!;
  const picture = () => imageButton().parentElement!;
  const buttonWith = (text: string) =>
    [...host.querySelectorAll('button')].find((item) => item.textContent?.trim() === text);

  beforeEach(() => {
    scrolledTo = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolledTo.push(this);
    };
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
      callback();
      return 0;
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the placeholder window while there is no capture', () => {
    render();
    expect(host.querySelector('[aria-label="Captura en preparación"]')).not.toBeNull();
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('button')).toBeNull();
    expect(host.textContent).toContain('Demo ERP › Permisos');
  });

  it('shows the pins only once the image has loaded', () => {
    render(wide);
    expect(host.querySelector('.screenshot-shimmer')).not.toBeNull();
    expect(pins()).toHaveLength(0);
    load();
    expect(host.querySelector('.screenshot-shimmer')).toBeNull();
    expect(pins()).toHaveLength(2);
  });

  it('opens full screen from the window bar or the image', () => {
    render(wide);
    click(host.querySelector('button[title="Pantalla completa"]')!);
    click(imageButton());
    expect(expanded).toEqual([wide, wide]);
  });

  it('zooms into a pin and back out by pressing it again', () => {
    render(wide);
    load();
    click(pins()[0]);
    expect(picture().style.transform).toBe('scale(2.25)');
    expect(pins()[0].getAttribute('aria-pressed')).toBe('true');
    expect(pins()[0].getAttribute('aria-label')).toBe('Marcador 1: Aprobar. Pulsa para alejar.');
    click(pins()[0]);
    expect(picture().style.transform).toBe('none');
    expect(pins()[0].getAttribute('aria-label')).toContain('acercar la imagen aquí');
  });

  it('zooms out with Escape, the "Alejar" button or the image, without opening full screen', () => {
    render(wide);
    load();
    const zoomOutWays = [
      () => send(host, new KeyboardEvent('keydown', { key: 'Escape' })),
      () => click(buttonWith('Alejar')!),
      () => click(imageButton()),
    ];
    for (const zoomOut of zoomOutWays) {
      click(pins()[1]);
      expect(picture().style.transform).toBe('scale(2.25)');
      zoomOut();
      expect(picture().style.transform).toBe('none');
    }
    expect(expanded).toEqual([]);
  });

  it('anchors the zoom so the marker stays inside the image', () => {
    render(wide);
    load();
    expect(picture().style.transformOrigin).toBe('50% 50%');
    click(pins()[0]);
    expect(picture().style.transformOrigin).toBe('50% 40%');
    click(pins()[1]);
    // Near the corner the anchor moves just enough to leave room for the number.
    expect(picture().style.transformOrigin).toBe('96.4% 96.4%');
  });

  it('shows the label of the pin pointed at, with the mouse or the keyboard', () => {
    render(wide);
    load();
    const label = () => host.querySelector('span.w-max')?.textContent?.trim();
    expect(label()).toBeUndefined();
    send(pins()[0], new MouseEvent('mouseenter'));
    expect(label()).toBe('Aprobar');
    send(pins()[0], new MouseEvent('mouseleave'));
    expect(label()).toBeUndefined();
    send(pins()[1], new FocusEvent('focus'));
    expect(label()).toBe('Rechazar');
    send(pins()[1], new FocusEvent('blur'));
    expect(label()).toBeUndefined();
  });

  it('slides a label that would stick out back inside the image', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return this.classList.contains('w-max')
        ? ({ left: 350, right: 450, top: 10, bottom: 30 } as DOMRect)
        : ({ left: 0, right: 400, top: 0, bottom: 300 } as DOMRect);
    });
    render(wide);
    load();
    send(pins()[0], new MouseEvent('mouseenter'));
    expect(host.querySelector<HTMLElement>('span.w-max')?.style.translate).toBe('-56px 0px');
  });

  it('highlights a marker from the legend', () => {
    render(wide);
    load();
    for (const [enter, leave] of [
      ['mouseenter', 'mouseleave'],
      ['focus', 'blur'],
    ]) {
      send(legend()[0], new Event(enter));
      expect(legend()[0].className).toContain('bg-accent-muted');
      send(legend()[0], new Event(leave));
      expect(legend()[0].className).not.toContain('bg-accent-muted');
    }
  });

  it('brings the marker picked in the legend to view and zooms into it', () => {
    render(wide);
    load();
    click(legend()[1]);
    expect(scrolledTo).toEqual([pins()[1]]);
    expect(legend()[1].textContent).toContain('(acercado)');
    expect(picture().style.transform).toBe('scale(2.25)');
  });

  it('starts a tall capture folded and unfolds it on request', () => {
    render(tall);
    const fold = () => host.querySelector<HTMLElement>('.screenshot-fold')!.style.maxHeight;
    expect(fold()).toBe('34rem');
    click(buttonWith('Ver captura completa')!);
    expect(fold()).toBe('');
    expect(buttonWith('Ver captura completa')).toBeUndefined();
  });

  it('unfolds a tall capture before going to a marker of the legend', () => {
    render(tall);
    load();
    click(legend()[0]);
    expect(buttonWith('Ver captura completa')).toBeUndefined();
    expect(scrolledTo).toEqual([pins()[0]]);
  });

  it('forgets the zoom when another capture is shown', () => {
    render(wide);
    load();
    click(pins()[0]);
    fixture.componentRef.setInput('shot', { ...wide, src: 'capturas/otra.webp' });
    fixture.detectChanges();
    expect(picture().style.transform).toBe('none');
    expect(host.querySelector('.screenshot-shimmer')).not.toBeNull();
  });
});
