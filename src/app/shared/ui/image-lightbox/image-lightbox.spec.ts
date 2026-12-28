import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ManualScreenshot } from '../../models/product.model';
import { ImageLightbox } from './image-lightbox';

const SHOTS: readonly ManualScreenshot[] = [
  {
    src: 'capturas/lista.webp',
    width: 1200,
    height: 700,
    alt: 'Lista de solicitudes',
    hiDpi: true,
    markers: [
      { x: 50, y: 40, w: 20, h: 10, label: 'Nueva solicitud' },
      { x: 80, y: 60, label: 'Estado' },
    ],
  },
  { src: 'capturas/formulario.webp', width: 1200, height: 700, alt: 'Formulario' },
  { src: 'capturas/aviso.webp', width: 1200, height: 700, alt: 'Aviso enviado' },
];

describe('ImageLightbox', () => {
  let fixture: ComponentFixture<ImageLightbox>;
  let host: HTMLElement;
  let closedCount: number;

  function open(images = SHOTS, startIndex = 0): void {
    fixture = TestBed.createComponent(ImageLightbox);
    fixture.componentRef.setInput('images', images);
    fixture.componentRef.setInput('startIndex', startIndex);
    closedCount = 0;
    fixture.componentInstance.closed.subscribe(() => closedCount++);
    host = fixture.nativeElement;
    document.body.append(host);
    fixture.detectChanges();
  }

  const button = (label: string) =>
    host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
  const press = (key: string) => {
    host.dispatchEvent(new KeyboardEvent('keydown', { key }));
    fixture.detectChanges();
  };
  const click = (element: HTMLElement | null) => {
    expect(element).not.toBeNull();
    element?.click();
    fixture.detectChanges();
  };

  afterEach(() => fixture.destroy());

  it('opens as a modal dialog on the chosen capture, with the focus on the close button', () => {
    open(SHOTS, 1);
    expect(host.getAttribute('role')).toBe('dialog');
    expect(host.getAttribute('aria-modal')).toBe('true');
    expect(host.getAttribute('aria-label')).toBe('Formulario');
    expect(host.textContent).toContain('2 de 3');
    expect(document.activeElement).toBe(button('Cerrar'));
  });

  it('starts on the first capture when the chosen one is not in the group', () => {
    open(SHOTS, -1);
    expect(host.getAttribute('aria-label')).toBe('Lista de solicitudes');
  });

  it('pages with the arrow keys and stops at both ends', () => {
    open();
    press('ArrowLeft');
    expect(host.textContent).toContain('1 de 3');
    press('ArrowRight');
    press('ArrowRight');
    press('ArrowRight');
    expect(host.textContent).toContain('3 de 3');
    press('ArrowLeft');
    expect(host.getAttribute('aria-label')).toBe('Formulario');
  });

  it('pages with the buttons, disabled at the ends', () => {
    open();
    expect(button('Imagen anterior')?.disabled).toBe(true);
    click(button('Imagen siguiente'));
    expect(button('Imagen anterior')?.disabled).toBe(false);
    click(button('Imagen siguiente'));
    expect(button('Imagen siguiente')?.disabled).toBe(true);
    click(button('Imagen anterior'));
    expect(host.textContent).toContain('2 de 3');
  });

  it('jumps to a capture from its thumbnail and marks it as the current one', () => {
    open();
    click(button('Captura 3: Aviso enviado'));
    expect(host.getAttribute('aria-label')).toBe('Aviso enviado');
    expect(button('Captura 3: Aviso enviado')?.getAttribute('aria-current')).toBe('true');
    expect(button('Captura 1: Lista de solicitudes')?.hasAttribute('aria-current')).toBe(false);
  });

  it('closes with Escape or the X, but never by clicking the image', () => {
    open();
    click(host.querySelector<HTMLElement>('img[alt="Lista de solicitudes"]'));
    expect(closedCount).toBe(0);
    press('Escape');
    expect(closedCount).toBe(1);
    click(button('Cerrar'));
    expect(closedCount).toBe(2);
  });

  it('explains the markers and highlights the one pointed at', () => {
    open();
    const legend = host.querySelectorAll<HTMLElement>('ol li');
    expect(legend).toHaveLength(2);
    expect(legend[0].textContent).toContain('Nueva solicitud');
    expect(legend[1].textContent).toContain('Estado');
    legend[0].dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(host.querySelectorAll('.scale-125')).toHaveLength(1);
    legend[0].dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(host.querySelectorAll('.scale-125')).toHaveLength(0);
  });

  it('asks for the @2x copy only when the capture has one', () => {
    open();
    const srcset = (alt: string) => host.querySelector(`img[alt="${alt}"]`)?.getAttribute('srcset');
    expect(srcset('Lista de solicitudes')).toContain('lista@2x.webp 2x');
    press('ArrowRight');
    expect(srcset('Formulario')).toContain('formulario.webp');
    expect(srcset('Formulario')).not.toContain('@2x');
  });

  it('hides the paging controls for a single capture', () => {
    open([SHOTS[1]]);
    expect(button('Imagen siguiente')).toBeNull();
    expect(host.querySelector('[role="group"]')).toBeNull();
    expect(host.querySelector('ol')).toBeNull();
  });
});
