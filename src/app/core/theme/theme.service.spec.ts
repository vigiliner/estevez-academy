import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const root = document.documentElement;
  const reveal = vi.fn((paint: () => void) => {
    paint();
    return { ready: Promise.reject(new Error('skipped')) };
  });

  function start(prefersCalm: boolean): ThemeService {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduced-motion') && prefersCalm,
    }));
    const service = TestBed.inject(ThemeService);
    TestBed.tick();
    return service;
  }

  beforeEach(() => {
    localStorage.clear();
    root.className = '';
    reveal.mockClear();
    Object.assign(document, { startViewTransition: reveal });
  });
  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    root.removeAttribute('style');
    root.className = '';
    vi.unstubAllGlobals();
  });

  it('paints the first theme without any effect', () => {
    localStorage.setItem('estevez-academy-theme', 'dark');
    start(false);
    expect(root.classList.contains('dark')).toBe(true);
    expect(reveal).not.toHaveBeenCalled();
  });

  it('opens the new theme from the button and turns the transitions back on', () => {
    const service = start(false);
    service.toggle({ x: 40, y: 12 });
    TestBed.tick();
    expect(reveal).toHaveBeenCalledTimes(1);
    expect(root.className).toBe('dark');
    expect(root.style.getPropertyValue('--theme-x')).toBe('40px');
    expect(root.style.getPropertyValue('--theme-y')).toBe('12px');
    expect(localStorage.getItem('estevez-academy-theme')).toBe('dark');
  });

  it('changes at once when the reader prefers less motion', () => {
    const service = start(true);
    service.toggle();
    TestBed.tick();
    expect(reveal).not.toHaveBeenCalled();
    expect(root.className).toBe('dark');
  });

  it('changes at once in a browser that cannot reveal it', () => {
    Reflect.deleteProperty(document, 'startViewTransition');
    const service = start(false);
    service.setTheme('dark');
    TestBed.tick();
    expect(root.className).toBe('dark');
  });
});
