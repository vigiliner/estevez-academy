import { observeActiveSection } from './section-scroll-spy';

describe('observeActiveSection', () => {
  const VIEW_HEIGHT = 500;
  /** Distance from the top of the content to each section. */
  const SECTIONS = { resumen: 0, alta: 400, baja: 1400 };
  let root: HTMLElement;
  let active: string | undefined;
  let cleanup: () => void;

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => callback());
    root = document.createElement('main');
    root.id = 'main-content';
    Object.defineProperty(root, 'clientHeight', { value: VIEW_HEIGHT });
    Object.defineProperty(root, 'scrollHeight', { value: 1600 });
    for (const [id, top] of Object.entries(SECTIONS)) {
      const section = document.createElement('section');
      section.id = id;
      section.getBoundingClientRect = () => ({ top: top - root.scrollTop }) as DOMRect;
      root.append(section);
    }
    document.body.append(root);
    active = undefined;
    cleanup = () => undefined;
  });

  afterEach(() => {
    root.remove();
    vi.unstubAllGlobals();
  });

  const observe = (ids: readonly string[]) =>
    observeActiveSection(
      document,
      ids,
      (id) => (active = id),
      (fn) => (cleanup = fn),
    );
  const scrollTo = (top: number) => {
    root.scrollTop = top;
    root.dispatchEvent(new Event('scroll'));
  };

  it('follows the section being read', () => {
    observe(Object.keys(SECTIONS));
    expect(active).toBe('resumen');
    scrollTo(350);
    expect(active).toBe('alta');
  });

  it('activates the last section at the bottom, even if it never reaches the top', () => {
    observe(Object.keys(SECTIONS));
    scrollTo(1100);
    expect(active).toBe('baja');
  });

  it('stops listening after the cleanup', () => {
    observe(Object.keys(SECTIONS));
    cleanup();
    scrollTo(1100);
    expect(active).toBe('resumen');
  });

  it('does nothing when none of the sections is on the page', () => {
    observe(['otra']);
    expect(active).toBeUndefined();
  });
});
