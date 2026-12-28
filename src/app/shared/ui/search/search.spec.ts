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

  it('opens a result with the mouse without losing the focus of the box', async () => {
    await type('vacaciones');
    const [first] = options();
    const down = new MouseEvent('mousedown', { cancelable: true });
    first.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    first.click();
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledOnce();
    expect(options()).toHaveLength(0);
  });

  it('offers the last searches first and fills the box again with the one picked', async () => {
    await type('vacaciones');
    await press('Enter');
    await type('');
    await open();
    const [recent] = options();
    expect(recent.textContent).toContain('vacaciones');
    const down = new MouseEvent('mousedown', { cancelable: true });
    recent.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    recent.click();
    await fixture.whenStable();
    expect(input.value).toBe('vacaciones');
    // Only the first search navigated: a recent one is not opened by itself.
    expect(navigate).toHaveBeenCalledOnce();
  });

  it('does not repeat a search that only changes in capitals', async () => {
    await type('vacaciones');
    await press('Enter');
    await type('Vacaciones');
    await press('Enter');
    expect(localStorage.getItem('estevez-academy-recent-searches')).toBe('["Vacaciones"]');
  });

  it('closes when the focus leaves it, not when it moves inside', async () => {
    await type('vacaciones');
    const leave = (relatedTarget: Element | null) => {
      input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget }));
      return fixture.whenStable();
    };
    await leave(options()[0]);
    expect(options().length).toBeGreaterThan(0);
    await leave(null);
    expect(options()).toHaveLength(0);
  });

  it('takes the focus with Ctrl+K or ⌘K only in the box that has the shortcut', async () => {
    document.body.append(fixture.nativeElement);
    const shortcut = (init: KeyboardEventInit) => {
      const event = new KeyboardEvent('keydown', { key: 'k', cancelable: true, ...init });
      document.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(shortcut({ ctrlKey: true })).toBe(false);
    fixture.componentRef.setInput('shortcut', true);
    await fixture.whenStable();
    expect(shortcut({})).toBe(false);
    expect(document.activeElement).not.toBe(input);
    expect(shortcut({ ctrlKey: true })).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(shortcut({ key: 'K', metaKey: true })).toBe(true);
  });

  it.each(['{roto', '{"a":1}'])('ignores broken saved searches (%s)', async (stored) => {
    localStorage.setItem('estevez-academy-recent-searches', stored);
    const other = TestBed.createComponent(Search);
    await other.whenStable();
    other.nativeElement.querySelector('input').dispatchEvent(new Event('focus'));
    await other.whenStable();
    expect(other.nativeElement.textContent).not.toContain('Búsquedas recientes');
    expect(other.nativeElement.textContent).toContain('Guías populares');
  });

  it('still works when the browser does not let it save', async () => {
    const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('lleno');
    });
    await type('vacaciones');
    await press('Enter');
    expect(save).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledOnce();
    save.mockRestore();
  });
});
