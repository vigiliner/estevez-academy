import { TestBed } from '@angular/core/testing';
import { HeroGreeting, dayPartFor } from './hero-greeting';

describe('HeroGreeting', () => {
  it('maps each hour to its part of the day', () => {
    expect(dayPartFor(5)).toBe('morning');
    expect(dayPartFor(11)).toBe('morning');
    expect(dayPartFor(12)).toBe('afternoon');
    expect(dayPartFor(18)).toBe('afternoon');
    expect(dayPartFor(19)).toBe('night');
    expect(dayPartFor(0)).toBe('night');
    expect(dayPartFor(4)).toBe('night');
  });

  it('switches greeting on its own when the hour changes', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 11, 59, 30));
    const fixture = TestBed.createComponent(HeroGreeting);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Buenos días');

    vi.setSystemTime(new Date(2026, 11, 2, 12, 0, 30));
    vi.advanceTimersByTime(60_000);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Buenas tardes');

    fixture.destroy();
    vi.useRealTimers();
  });
});
