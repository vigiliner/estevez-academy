import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import type { SidebarItem } from '../../../shared/models/sidebar-item.model';
import { ReadingProgressService } from '../../reading-progress/reading-progress.service';
import { Sidebar } from './sidebar';

@Component({ template: '' })
class Blank {}

const DETAIL = ['/productos', 'demo'];
const MANUAL = [...DETAIL, 'manual'];
const DOCS: SidebarItem = {
  label: 'Documentación',
  icon: 'book-open',
  collapsible: true,
  children: [
    { label: 'Qué es', routerLink: DETAIL, fragment: 'que-es', marker: '1' },
    { label: 'Alcance', routerLink: DETAIL, fragment: 'alcance', marker: '2' },
  ],
};
const GUIDE: SidebarItem = {
  label: 'Manual de usuario',
  icon: 'academic-cap',
  collapsible: true,
  children: [
    { label: 'Matriz', routerLink: MANUAL, fragment: 'resumen', glyph: 'squares' },
    {
      label: 'Empleado',
      routerLink: MANUAL,
      fragment: 'rol-empleado',
      glyph: 'user',
      heading: 'Por rol',
      tag: 'Tu rol',
      subtitle: 'Pide permisos',
    },
  ],
};

describe('Sidebar', () => {
  let fixture: ComponentFixture<Sidebar>;
  let host: HTMLElement;
  let closed: number;
  let activated: string[];

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
    await TestBed.inject(Router).navigateByUrl('/productos/demo');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  function render(items: readonly SidebarItem[], inputs: Record<string, unknown> = {}): void {
    fixture = TestBed.createComponent(Sidebar);
    fixture.componentRef.setInput('items', items);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    closed = 0;
    activated = [];
    fixture.componentInstance.closeRequested.subscribe(() => closed++);
    fixture.componentInstance.fragmentActivated.subscribe((fragment) => activated.push(fragment));
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  const read = (fragment: string | null) => {
    fixture.componentRef.setInput('activeFragment', fragment);
    fixture.detectChanges();
  };
  const click = (element: HTMLElement) => {
    element.click();
    fixture.detectChanges();
  };
  const header = (label: string) =>
    [...host.querySelectorAll<HTMLElement>('button[aria-expanded]')].find((item) =>
      item.textContent?.includes(label),
    )!;
  const link = (label: string) =>
    [...host.querySelectorAll<HTMLElement>('ul a')].find((item) =>
      item.textContent?.includes(label),
    )!;
  const isOpen = (label: string) => header(label).getAttribute('aria-expanded') === 'true';

  it('says when there is nothing to show', () => {
    render([]);
    expect(host.textContent).toContain('Sin contenido para mostrar.');
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Navegación secundaria');
  });

  it('opens only the group of the current page', () => {
    render([GUIDE, DOCS], { title: 'Demo' });
    expect(isOpen('Documentación')).toBe(true);
    expect(isOpen('Manual de usuario')).toBe(false);
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Demo');
  });

  it('keeps every group closed on a page that is not in the menu', async () => {
    await TestBed.inject(Router).navigateByUrl('/otra');
    render([DOCS, GUIDE]);
    expect(isOpen('Documentación')).toBe(false);
    expect(isOpen('Manual de usuario')).toBe(false);
  });

  it('follows the reader into the group of the section being read', () => {
    render([DOCS, GUIDE]);
    read('rol-empleado');
    expect(isOpen('Manual de usuario')).toBe(true);
    expect(isOpen('Documentación')).toBe(false);
    expect(link('Empleado').getAttribute('aria-current')).toBe('location');
    expect(link('Matriz').hasAttribute('aria-current')).toBe(false);
  });

  it('lets the reader open and close groups; a closed one leaves the tab order', () => {
    render([DOCS, GUIDE]);
    const panel = header('Manual de usuario').nextElementSibling!;
    expect(panel.hasAttribute('inert')).toBe(true);
    click(header('Manual de usuario'));
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(isOpen('Documentación')).toBe(true);
    click(header('Manual de usuario'));
    expect(panel.hasAttribute('inert')).toBe(true);
  });

  it('shows the heading, tag and subtitle of an entry', () => {
    render([GUIDE]);
    expect(host.textContent).toContain('Por rol');
    expect(link('Empleado').textContent).toContain('Tu rol');
    expect(link('Empleado').textContent).toContain('Pide permisos');
  });

  it('reports the section picked and closes the phone menu', () => {
    render([DOCS]);
    click(link('Alcance'));
    expect(activated).toEqual(['alcance']);
    expect(closed).toBe(1);
    click(host.querySelector<HTMLElement>('button[aria-label="Cerrar menú"]')!);
    expect(closed).toBe(2);
  });

  it('counts a section as read only after staying on it for a moment', () => {
    vi.useFakeTimers();
    render([DOCS]);
    expect(header('Documentación').textContent).toContain('2 secciones');
    read('que-es');
    vi.advanceTimersByTime(1000);
    read('alcance');
    vi.advanceTimersByTime(2500);
    fixture.detectChanges();
    // "Qué es" was only scrolled past.
    expect(header('Documentación').textContent).toContain('1 de 2 leídas');
    read('que-es');
    expect(link('Alcance').textContent).toContain('(leída)');
    vi.advanceTimersByTime(2500);
    fixture.detectChanges();
    expect(header('Documentación').textContent).toContain('Leído completo');
  });

  it('does not track a section that is not in the menu', () => {
    vi.useFakeTimers();
    render([DOCS], { activeFragment: 'desconocida' });
    vi.advanceTimersByTime(5000);
    expect(TestBed.inject(ReadingProgressService).read().size).toBe(0);
  });

  it('resets only the progress of this page', () => {
    const progress = TestBed.inject(ReadingProgressService);
    progress.markRead(ReadingProgressService.sectionKey(DETAIL, 'que-es'));
    progress.markRead('/productos/otro#intro');
    render([DOCS]);
    const reset = [...host.querySelectorAll('button')].find((item) =>
      item.textContent?.includes('Reiniciar mi progreso'),
    )!;
    click(reset);
    expect([...progress.read()]).toEqual(['/productos/otro#intro']);
    expect(host.textContent).not.toContain('Reiniciar mi progreso');
  });

  it('shows plain links with their icon or image, and static groups without a toggle', () => {
    render([
      { label: 'Con imagen', routerLink: ['/a'], iconUrl: 'demo.png', subtitle: 'Rastreo' },
      { label: 'Con icono', routerLink: ['/b'], icon: 'package' },
      { label: 'Sin enlace' },
      { label: 'Grupo fijo', icon: 'code', children: [{ label: 'Hijo', routerLink: ['/c'] }] },
    ]);
    expect(link('Con imagen').querySelector('img')).not.toBeNull();
    expect(link('Con imagen').textContent).toContain('Rastreo');
    expect(link('Con icono').querySelector('img')).toBeNull();
    expect(host.querySelector('button[aria-expanded]')).toBeNull();
    expect(host.querySelector('[inert]')).toBeNull();
    click(link('Con icono'));
    click(link('Hijo'));
    expect(closed).toBe(2);
  });

  it('jumps between the modules of the family', () => {
    const stop = (label: string, active: boolean) => ({
      label,
      routerLink: ['/productos', label],
      iconPath: 'M0 0',
      active,
    });
    render([DOCS], {
      switcher: { label: 'Módulos', items: [stop('a', false), stop('b', true), stop('c', false)] },
    });
    const stops = [...host.querySelectorAll<HTMLElement>('nav[aria-label="Módulos"] a')];
    expect(stops.map((item) => item.getAttribute('aria-current'))).toEqual([null, 'page', null]);
    click(stops[2]);
    expect(closed).toBe(1);
  });

  describe('indicator of the active entry', () => {
    const indicator = () => host.querySelector<HTMLElement>('nav > span[aria-hidden="true"]')!;
    let linkTop: number;

    beforeEach(() => {
      linkTop = 120;
      vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
        this: HTMLElement,
      ) {
        return this.tagName === 'A' ? linkTop : 40;
      });
    });

    it('is hidden until there is an active entry', () => {
      render([DOCS]);
      expect(indicator().classList).toContain('opacity-0');
      read('alcance');
      fixture.detectChanges();
      expect(indicator().classList).not.toContain('opacity-0');
      expect(indicator().style.top).toBe('120px');
    });

    it('moves to the header of the group when the active entry is hidden in it', () => {
      render([DOCS]);
      read('alcance');
      click(header('Documentación'));
      fixture.detectChanges();
      expect(indicator().style.top).toBe('40px');
    });

    it('is measured again once a group finishes opening', () => {
      render([DOCS]);
      read('alcance');
      fixture.detectChanges();
      linkTop = 300;
      const end = (propertyName: string) => {
        const event = Object.assign(new Event('transitionend'), { propertyName });
        host.querySelector('#sidebar-group-0')!.dispatchEvent(event);
        fixture.detectChanges();
      };
      end('opacity');
      expect(indicator().style.top).toBe('120px');
      end('grid-template-rows');
      expect(indicator().style.top).toBe('300px');
    });
  });
});
