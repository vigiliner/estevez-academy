import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CityScene, SceneState } from './city-scene';
import { PracticeMap } from './practice-map';

const STATE: SceneState = {
  units: [{ id: 'EJ-101', speed: 62, locked: false }],
  selected: null,
  signal: null,
  danger: null,
  day: 0,
};

describe('PracticeMap', () => {
  let fixture: ComponentFixture<PracticeMap>;
  let seen: (entries: { isIntersecting: boolean }[]) => void;
  let resized: () => void;
  /** Angular asks for frames too, so each one is cancelled by its own number. */
  let frames: Map<number, (now: number) => void>;
  let lastFrame = 0;
  const play = () => {
    const waiting = [...frames.values()];
    frames.clear();
    spies.advance.mockClear();
    for (const run of waiting) run(performance.now() + 16);
    return spies.advance.mock.calls.length;
  };
  const spies = {
    update: vi.fn(),
    settle: vi.fn(),
    advance: vi.fn(),
    draw: vi.fn(),
    resize: vi.fn(),
  };

  beforeEach(() => {
    frames = new Map();
    for (const [name, spy] of Object.entries(spies)) {
      spy.mockReset();
      vi.spyOn(CityScene.prototype, name as keyof typeof spies).mockImplementation(spy);
    }
    vi.spyOn(CityScene.prototype, 'pick').mockImplementation((x) => (x > 10 ? 'EJ-101' : null));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
    vi.stubGlobal('requestAnimationFrame', (run: (now: number) => void) => {
      frames.set(++lastFrame, run);
      return lastFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(run: typeof seen) {
          seen = run;
        }
        observe = () => undefined;
        disconnect = () => undefined;
      },
    );
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(run: () => void) {
          resized = run;
        }
        observe = () => undefined;
        disconnect = () => undefined;
      },
    );
    fixture = TestBed.createComponent(PracticeMap);
    fixture.componentRef.setInput('state', STATE);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('tells the city about every change', () => {
    const next = { ...STATE, selected: 'EJ-101' };
    fixture.componentRef.setInput('state', next);
    fixture.detectChanges();
    expect(spies.update).toHaveBeenLastCalledWith(next);
  });

  it('plays frame by frame, and rests while it is off screen', () => {
    expect(play()).toBe(1);
    expect(play()).toBe(1);
    seen([{ isIntersecting: false }]);
    expect(play()).toBe(0);
    seen([{ isIntersecting: false }, { isIntersecting: true }]);
    expect(play()).toBe(1);
  });

  it('stands still when motion is off, and draws again when its size changes', () => {
    fixture.componentRef.setInput('moving', false);
    fixture.detectChanges();
    expect(play()).toBe(0);
    expect(spies.settle).toHaveBeenCalledTimes(2);
    spies.draw.mockClear();
    resized();
    expect(spies.draw).toHaveBeenCalledTimes(1);
  });

  it('says which unit was touched, and nothing on an empty street', () => {
    const picked: string[] = [];
    fixture.componentInstance.picked.subscribe((id) => picked.push(id));
    const canvas = fixture.nativeElement.querySelector('canvas') as HTMLCanvasElement;
    for (const x of [5, 50]) {
      const click = new MouseEvent('click');
      Object.defineProperty(click, 'offsetX', { value: x });
      canvas.dispatchEvent(click);
    }
    expect(picked).toEqual(['EJ-101']);
  });
});
