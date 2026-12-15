import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Search } from './search';

/** The box waits 150 ms after the last key before searching. */
const DEBOUNCE_MS = 200;

describe('Search', () => {
  let fixture: ComponentFixture<Search>;
  let input: HTMLInputElement;
  let navigate: ReturnType<typeof vi.spyOn>;

  const options = () =>
    Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[role="option"]'));
  const selectedIndex = () =>
    options().findIndex((option) => option.getAttribute('aria-selected') === 'true');
  const liveMessage = () =>
    fixture.nativeElement.querySelector('[aria-live="polite"]').textContent.trim();

  async function press(key: string): Promise<KeyboardEvent> {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    await fixture.whenStable();
    return event;
  }

  async function type(text: string): Promise<void> {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, DEBOUNCE_MS));
    await fixture.whenStable();
  }

  async function open(): Promise<void> {
    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Search);
    await fixture.whenStable();
    input = fixture.nativeElement.querySelector('input');
  });

  it('moves through the results with the arrows, wrapping at both ends', async () => {
    await type('vacaciones');
    const last = options().length - 1;
    expect(last).toBeGreaterThan(0);
    expect(selectedIndex()).toBe(-1);

    await press('ArrowDown');
    expect(selectedIndex()).toBe(0);
    await press('ArrowUp');
    expect(selectedIndex()).toBe(last);
    const event = await press('ArrowDown');
    expect(selectedIndex()).toBe(0);
    expect(event.defaultPrevented).toBe(true);
  });

  it('opens the first result with Enter when none is selected, and remembers the search', async () => {
    await type('vacaciones');
    const event = await press('Enter');
    expect(event.defaultPrevented).toBe(true);
    expect(navigate).toHaveBeenCalledOnce();
    expect(options()).toHaveLength(0);
    expect(localStorage.getItem('estevez-academy-recent-searches')).toBe('["vacaciones"]');
  });

  it('does nothing with Enter or the arrows when there are no results', async () => {
    await type('zzzzqqq');
    expect(liveMessage()).toBe('Sin resultados');
    const enter = await press('Enter');
    expect(enter.defaultPrevented).toBe(false);
    const down = await press('ArrowDown');
    expect(down.defaultPrevented).toBe(true);
    const up = await press('ArrowUp');
    expect(up.defaultPrevented).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('closes with Escape', async () => {
    await type('vacaciones');
    const event = await press('Escape');
    expect(event.defaultPrevented).toBe(true);
    expect(options()).toHaveLength(0);
  });

  it('announces how many results there are', async () => {
    expect(liveMessage()).toBe('');
    await type('vacaciones');
    expect(liveMessage()).toMatch(/^\d+ resultados encontrados$/);
  });

  it('suggests popular guides in the empty box and opens the selected one with Enter', async () => {
    await open();
    expect(options().length).toBeGreaterThan(0);
    // Nothing selected yet: Enter keeps its default and opens nothing.
    const idle = await press('Enter');
    expect(idle.defaultPrevented).toBe(false);
    expect(navigate).not.toHaveBeenCalled();

    await press('ArrowDown');
    const event = await press('Enter');
    expect(event.defaultPrevented).toBe(true);
    expect(navigate).toHaveBeenCalledOnce();
  });
});
