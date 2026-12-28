import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { SidebarService } from '../sidebar/sidebar.service';
import { Shell } from './shell';

@Component({ template: '' })
class Blank {}

const VIEW_HEIGHT = 500;

describe('Shell', () => {
  let fixture: ComponentFixture<Shell>;
  let host: HTMLElement;
  let main: HTMLElement;
  let contentHeight: number;
  let reduceMotion: boolean;
  let frames: (() => void)[];

  beforeEach(() => {
    localStorage.clear();
    contentHeight = 2500;
    reduceMotion = false;
    frames = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.stubGlobal('matchMedia', () => ({ matches: reduceMotion }));
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => frames.push(callback));
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(VIEW_HEIGHT);
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(() => contentHeight);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'productos', component: Blank, data: { breadcrumb: 'Productos' } },
          { path: '**', component: Blank },
        ]),
      ],
    });
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  function render(): void {
    fixture = TestBed.createComponent(Shell);
    host = fixture.nativeElement;
    detect();
    main = host.querySelector('main')!;
  }

  /** Twice: what is measured after a render shows up in the next one. */
  function detect(): void {
    fixture.detectChanges();
    fixture.detectChanges();
  }

  function runFrames(): void {
    frames.splice(0).forEach((callback) => callback());
    detect();
  }

  function scrollTo(top: number): void {
    main.scrollTop = top;
    main.dispatchEvent(new Event('scroll'));
    runFrames();
  }

  const progress = () => main.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow');
  const backToTop = () => main.querySelector<HTMLElement>('[aria-label="Volver arriba"]')!;

  it('shows how much of the page has been read while scrolling', () => {
    render();
    expect(progress()).toBe('0');
    scrollTo(1000);
    expect(progress()).toBe('50');
    scrollTo(2000);
    expect(progress()).toBe('100');
  });

  it('handles many scroll events once per frame', () => {
    render();
    frames = [];
    main.dispatchEvent(new Event('scroll'));
    main.dispatchEvent(new Event('scroll'));
    expect(frames).toHaveLength(1);
  });

  it('hides the progress bar and the end space when the page fits', () => {
    contentHeight = VIEW_HEIGHT;
    render();
    expect(progress()).toBeUndefined();
    expect(main.querySelector('.h-16')?.classList).toContain('hidden');
  });

  it('measures again when the window changes size', () => {
    render();
    scrollTo(1000);
    contentHeight = 4500;
    window.dispatchEvent(new Event('resize'));
    detect();
    expect(progress()).toBe('25');
  });

  it('raises the header as soon as the page scrolls', () => {
    render();
    const header = host.querySelector('header')!;
    expect(header.classList).not.toContain('shadow-md');
    scrollTo(20);
    expect(header.classList).toContain('shadow-md');
  });

  it('offers "back to top" only far down the page', () => {
    render();
    expect(backToTop().getAttribute('tabindex')).toBe('-1');
    expect(backToTop().getAttribute('aria-hidden')).toBe('true');
    scrollTo(600);
    expect(backToTop().hasAttribute('tabindex')).toBe(false);
    expect(backToTop().getAttribute('aria-hidden')).toBe('false');
  });

  it('goes back to the top smoothly, unless the reader prefers less motion', () => {
    render();
    const scroll = vi.fn();
    main.scrollTo = scroll;
    backToTop().click();
    expect(scroll).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' });
    reduceMotion = true;
    backToTop().click();
    expect(scroll).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' });
  });

  it('names the browser tab after the page', async () => {
    render();
    await TestBed.inject(Router).navigateByUrl('/productos');
    detect();
    expect(TestBed.inject(Title).getTitle()).toBe('Productos — Estevez Academy');
  });

  it('opens the menu on a phone and closes it from the backdrop or the X', () => {
    TestBed.inject(SidebarService).setItems([{ label: 'Demo', routerLink: ['/demo'] }], 'Menú');
    render();
    const open = () => {
      host.querySelector<HTMLElement>('[aria-label="Abrir menú de Menú"]')!.click();
      detect();
    };
    const sidebar = host.querySelector('app-sidebar')!;
    expect(sidebar.classList).toContain('-translate-x-full');
    open();
    expect(sidebar.classList).toContain('translate-x-0');
    host.querySelector<HTMLElement>('.backdrop-blur-sm')!.click();
    detect();
    expect(sidebar.classList).toContain('-translate-x-full');
    open();
    host.querySelector<HTMLElement>('[aria-label="Cerrar menú"]')!.click();
    detect();
    expect(host.querySelector('.backdrop-blur-sm')).toBeNull();
  });

  it('marks the section picked in the menu right away', () => {
    const sidebar = TestBed.inject(SidebarService);
    sidebar.setItems([
      {
        label: 'Docs',
        children: [{ label: 'Alcance', routerLink: ['/demo'], fragment: 'alcance' }],
      },
    ]);
    render();
    host.querySelector<HTMLElement>('app-sidebar ul ul a')!.click();
    expect(sidebar.activeFragment()).toBe('alcance');
  });
});
