import { TestBed } from '@angular/core/testing';
import { ThemeService } from '../../../core/theme/theme.service';
import { ThemeToggle } from './theme-toggle';

const STORAGE_KEY = 'estevez-academy-theme';

describe('Theme', () => {
  const systemPrefers = (dark: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: dark }));

  beforeEach(() => localStorage.clear());

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.unstubAllGlobals();
  });

  it('starts with the theme of the system', () => {
    systemPrefers(true);
    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('prefers the theme saved on an earlier visit', () => {
    systemPrefers(true);
    localStorage.setItem(STORAGE_KEY, 'light');
    expect(TestBed.inject(ThemeService).theme()).toBe('light');
  });

  it('starts light when the system has no preference or the saved value is broken', () => {
    systemPrefers(false);
    localStorage.setItem(STORAGE_KEY, 'morado');
    expect(TestBed.inject(ThemeService).theme()).toBe('light');
  });

  it('applies and saves a theme set from code', () => {
    systemPrefers(false);
    TestBed.inject(ThemeService).setTheme('dark');
    TestBed.tick();
    expect(document.documentElement.classList).toContain('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });

  it('switches with the button, which always says what it will do', () => {
    systemPrefers(false);
    const fixture = TestBed.createComponent(ThemeToggle);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Cambiar a tema claro');
    expect(button.getAttribute('aria-pressed')).toBe('true');

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
  });
});
