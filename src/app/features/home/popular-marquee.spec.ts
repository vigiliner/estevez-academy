import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { FeaturedGuide } from '../../shared/models/product.model';
import { PopularMarquee } from './popular-marquee';

const guide = (id: string, icon: Partial<FeaturedGuide> = {}): FeaturedGuide => ({
  id,
  label: `Guía ${id}`,
  title: `Cómo hacer ${id}`,
  productLabel: 'Demo',
  routerLink: ['/productos', 'demo', 'manual'],
  fragment: `guia-${id}`,
  ...icon,
});
const GUIDES = [guide('a', { iconUrl: 'demo.png' }), guide('b', { iconPath: 'M0 0' }), guide('c')];

const CHIP_WIDTH = 200;
/** Width of one copy of the ribbon: where the loop wraps around. */
const LOOP_WIDTH = 624;

describe('PopularMarquee', () => {
  let fixture: ComponentFixture<PopularMarquee>;
  let host: HTMLElement;
  let room: number;
  let frames: Map<number, (time: number) => void>;
  let resized: () => void;
  let seen: (entries: { isIntersecting: boolean }[]) => void;
  let motionChanged: (event: { matches: boolean }) => void;
  const removeMotionListener = vi.fn();
  const disconnect = vi.fn();

  beforeEach(() => {
    room = 400;
    frames = new Map();
    let nextFrame = 1;
    removeMotionListener.mockClear();
    disconnect.mockClear();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.stubGlobal('requestAnimationFrame', (callback: (time: number) => void) => {
      frames.set(nextFrame, callback);
      return nextFrame++;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_type: string, listener: typeof motionChanged) =>
        (motionChanged = listener),
      removeEventListener: removeMotionListener,
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: () => void) {
          resized = callback;
        }
      },
    );
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: typeof seen) {
          seen = callback;
        }
      },
    );
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => room);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.tagName === 'LI') {
        return CHIP_WIDTH;
      }
      return this.dataset['copy'] ? LOOP_WIDTH : 70;
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function render(guides = GUIDES): void {
    fixture = TestBed.createComponent(PopularMarquee);
    fixture.componentRef.setInput('guides', guides);
    host = fixture.nativeElement;
    fixture.detectChanges();
    resized();
    detect();
  }

  function detect(): void {
    fixture.detectChanges();
    fixture.detectChanges();
  }

  function send(target: Element, type: string, init: object = {}): void {
    target.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), init));
    detect();
  }

  function runFrame(time: number): void {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(time));
  }

  const ribbon = () => host.querySelector<HTMLElement>('.ribbon')!;
  const running = () => frames.size > 0;
  const pauseButton = () => host.querySelector<HTMLElement>('button[aria-pressed]')!;

  it('shows a plain list when every chip fits', () => {
    room = 1200;
    render();
    expect(ribbon()).toBeNull();
    expect(host.querySelectorAll('a')).toHaveLength(3);
    expect(running()).toBe(false);
  });

  it('stays still when there is nothing to measure', () => {
    render([]);
    expect(ribbon()).toBeNull();
  });

  it('draws the chips twice, with the copy hidden from the keyboard and screen readers', () => {
    render();
    const [list, copy] = host.querySelectorAll('ul');
    expect(list.getAttribute('aria-label')).toBe('Tareas frecuentes');
    expect(copy.getAttribute('aria-hidden')).toBe('true');
    expect([...copy.querySelectorAll('a')].every((chip) => chip.tabIndex === -1)).toBe(true);
    expect(list.querySelector('a')?.hasAttribute('tabindex')).toBe(false);
    expect(list.querySelector('a')?.getAttribute('href')).toBe('/productos/demo/manual#guia-a');
  });

  it('drifts slowly and does not jump after a long frame', () => {
    render();
    runFrame(1000);
    expect(ribbon().scrollLeft).toBe(0);
    runFrame(1020);
    expect(ribbon().scrollLeft).toBeCloseTo(0.68);
    // Ten seconds later (the tab was hidden) it still advances one capped step.
    runFrame(11_020);
    expect(ribbon().scrollLeft).toBeCloseTo(2.38);
  });

  it('wraps around at the end of the first copy', () => {
    render();
    send(host, 'mouseenter');
    ribbon().scrollLeft = LOOP_WIDTH - 1;
    send(host, 'mouseleave');
    runFrame(1000);
    runFrame(1050);
    expect(ribbon().scrollLeft).toBeCloseTo(0.7);
  });

  it('stops under the pointer', () => {
    render();
    expect(running()).toBe(true);
    send(host, 'mouseenter');
    expect(running()).toBe(false);
    send(host, 'mouseleave');
    expect(running()).toBe(true);
  });

  it('stops while a chip has the keyboard focus, until it leaves the ribbon', () => {
    render();
    const [first, second] = host.querySelectorAll('a');
    send(first, 'focusin');
    expect(running()).toBe(false);
    send(first, 'focusout', { relatedTarget: second });
    expect(running()).toBe(false);
    send(second, 'focusout', { relatedTarget: null });
    expect(running()).toBe(true);
  });

  it('can be paused and resumed with the keyboard button', () => {
    render();
    pauseButton().click();
    detect();
    expect(running()).toBe(false);
    expect(pauseButton().textContent?.trim()).toBe('Reanudar las guías');
    pauseButton().click();
    detect();
    expect(running()).toBe(true);
  });

  it('waits a moment after a swipe, and ignores mouse clicks', () => {
    render();
    send(ribbon(), 'pointerdown', { pointerType: 'mouse' });
    send(ribbon(), 'pointerup');
    expect(running()).toBe(true);
    send(ribbon(), 'pointerdown', { pointerType: 'touch' });
    send(ribbon(), 'pointerup');
    vi.advanceTimersByTime(2400);
    detect();
    expect(running()).toBe(false);
    vi.advanceTimersByTime(100);
    detect();
    expect(running()).toBe(true);
  });

  it('keeps the loop seamless when the reader scrolls by hand', () => {
    render();
    send(ribbon(), 'scroll');
    expect(ribbon().scrollLeft).toBe(0);

    send(host, 'mouseenter');
    ribbon().scrollLeft = LOOP_WIDTH + 76;
    send(ribbon(), 'scroll');
    expect(ribbon().scrollLeft).toBe(76);
    send(ribbon(), 'scroll');
    expect(ribbon().scrollLeft).toBe(76);
    ribbon().scrollLeft = 0;
    send(ribbon(), 'scroll');
    expect(ribbon().scrollLeft).toBe(LOOP_WIDTH);
  });

  it('rests while it is off screen', () => {
    render();
    seen([{ isIntersecting: false }]);
    detect();
    expect(running()).toBe(false);
    seen([{ isIntersecting: true }]);
    detect();
    expect(running()).toBe(true);
  });

  it('becomes a plain list when the reader asks for less motion', () => {
    render();
    motionChanged({ matches: true });
    detect();
    expect(ribbon()).toBeNull();
    expect(running()).toBe(false);
  });

  it('leaves nothing running when it goes away', () => {
    render();
    fixture.destroy();
    expect(running()).toBe(false);
    expect(removeMotionListener).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledTimes(2);
  });
});
