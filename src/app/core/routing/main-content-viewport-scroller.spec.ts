import { TestBed } from '@angular/core/testing';
import { MainContentViewportScroller } from './main-content-viewport-scroller';

describe('MainContentViewportScroller', () => {
  let scroller: MainContentViewportScroller;
  let main: HTMLElement;
  let section: HTMLElement;
  const scrollTo = vi.fn();

  beforeEach(() => {
    scrollTo.mockClear();
    main = document.createElement('main');
    main.id = 'main-content';
    main.scrollTo = scrollTo;
    main.getBoundingClientRect = () => ({ left: 0, top: 60 }) as DOMRect;
    section = document.createElement('section');
    section.id = 'alta';
    section.tabIndex = -1;
    section.getBoundingClientRect = () => ({ left: 0, top: 360 }) as DOMRect;
    main.append(section);
    document.body.append(main);
    TestBed.configureTestingModule({ providers: [MainContentViewportScroller] });
    scroller = TestBed.inject(MainContentViewportScroller);
  });

  afterEach(() => main.remove());

  it('reads and restores the position of the main container, not the window', () => {
    main.scrollTop = 250;
    expect(scroller.getScrollPosition()).toEqual([0, 250]);
    scroller.scrollToPosition([0, 80], { behavior: 'smooth' });
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 80, behavior: 'smooth' });
  });

  it('scrolls to an anchor from the current position and moves the focus there', () => {
    main.scrollTop = 100;
    scroller.scrollToAnchor('alta');
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 400 });
    expect(document.activeElement).toBe(section);
  });

  it('leaves the requested offset above the anchor, fixed or computed', () => {
    scroller.setOffset([0, 20]);
    scroller.scrollToAnchor('alta');
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 280 });
    scroller.setOffset(() => [0, 50]);
    scroller.scrollToAnchor('alta');
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 250 });
  });

  it('finds anchors by name too, and ignores unknown ones', () => {
    section.removeAttribute('id');
    section.setAttribute('name', 'alta');
    scroller.scrollToAnchor('alta');
    expect(scrollTo).toHaveBeenCalledTimes(1);
    scroller.scrollToAnchor('no-existe');
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('does nothing while the page has no main container', () => {
    main.remove();
    expect(scroller.getScrollPosition()).toEqual([0, 0]);
    scroller.scrollToPosition([0, 80]);
    scroller.scrollToAnchor('alta');
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('leaves the window scroll restoration of the browser alone', () => {
    const before = history.scrollRestoration;
    scroller.setHistoryScrollRestoration();
    expect(history.scrollRestoration).toBe(before);
  });
});
