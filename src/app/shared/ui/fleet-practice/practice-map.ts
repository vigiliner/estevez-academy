import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { CityScene, SceneState } from './city-scene';

/** A slow frame (a hidden tab, a busy computer) must not make the units jump. */
const LONGEST_FRAME = 0.05;

/**
 * The canvas of the practice map. It draws only while it is on screen, and stands still when
 * `moving` is false. The list of units next to it says the same in text, so it is hidden from
 * screen readers.
 */
@Component({
  selector: 'app-practice-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `<canvas #canvas class="block h-full w-full cursor-pointer" (click)="pick($event)">
  </canvas>`,
})
export class PracticeMap {
  readonly state = input.required<SceneState>();
  readonly moving = input(true);
  readonly picked = output<string>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private scene: CityScene | null = null;
  private visible = true;
  private frame = 0;
  private last = 0;

  constructor() {
    const destroyed = inject(DestroyRef);
    const page = inject(DOCUMENT).documentElement;
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      const context = canvas.getContext('2d');
      if (!context) return;
      this.scene = new CityScene(context);
      const setLight = () => this.scene?.setLight(!page.classList.contains('dark'));
      setLight();
      this.scene.update(this.state());
      this.scene.settle();
      // From the page itself, so the city changes in the same instant as the rest of the colors.
      const themed = new MutationObserver(() => {
        setLight();
        this.scene?.draw();
      });
      themed.observe(page, { attributeFilter: ['class'] });
      const resized = new ResizeObserver(() => this.fit());
      resized.observe(canvas);
      const seen = new IntersectionObserver((entries) => {
        // A quick scroll brings several changes at once: only the last one is still true.
        this.visible = entries.at(-1)?.isIntersecting ?? true;
        this.wake();
      });
      seen.observe(canvas);
      destroyed.onDestroy(() => {
        themed.disconnect();
        resized.disconnect();
        seen.disconnect();
        cancelAnimationFrame(this.frame);
      });
      this.fit();
      this.wake();
    });
    effect(() => {
      // Read before `?.`: with no scene yet, its arguments would not run and nothing would be tracked.
      const state = this.state();
      this.moving();
      this.scene?.update(state);
      this.wake();
    });
  }

  protected pick(event: MouseEvent): void {
    const unit = this.scene?.pick(event.offsetX, event.offsetY);
    if (unit) this.picked.emit(unit);
  }

  private fit(): void {
    const canvas = this.canvas().nativeElement;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    this.scene?.resize(canvas.clientWidth, canvas.clientHeight, density);
    this.scene?.draw();
  }

  private wake(): void {
    cancelAnimationFrame(this.frame);
    if (!this.scene) return;
    if (!this.moving()) {
      this.scene.settle();
      this.scene.draw();
      return;
    }
    if (!this.visible) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.play(now));
  }

  private play(now: number): void {
    this.scene?.advance(Math.min(LONGEST_FRAME, Math.max(0, (now - this.last) / 1000)));
    this.scene?.draw();
    this.last = now;
    this.frame = requestAnimationFrame((next) => this.play(next));
  }
}
