import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ManualScreenshot } from '../../models/product.model';
import { ScreenshotFrame } from './screenshot-frame';

/** Access to the protected signal under test. */
type Inspectable = { loaderParams: () => unknown };

describe('ScreenshotFrame', () => {
  const shot: ManualScreenshot = {
    src: 'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal.webp',
    width: 1394,
    height: 854,
    alt: 'Mi tiempo personal con el botón Nueva solicitud',
    hiDpi: true,
  };
  let fixture: ComponentFixture<ScreenshotFrame>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ScreenshotFrame);
    fixture.componentRef.setInput('shot', shot);
    fixture.detectChanges();
  });

  // Regression (2026-12-03): a new loaderParams object on every change detection made
  // NgOptimizedImage reload the image forever — the loading shimmer never went away.
  it('keeps the same loaderParams object across change detections', () => {
    const frame = fixture.componentInstance as unknown as Inspectable;
    const first = frame.loaderParams();
    fixture.detectChanges();
    fixture.detectChanges();
    expect(frame.loaderParams()).toBe(first);
    expect(first).toEqual({ hiDpi: true, baseWidth: 1394 });
  });

  it('asks for the @2x copy in the srcset of hiDpi screenshots', () => {
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('srcset')).toContain('01-mi-tiempo-personal@2x.webp 2x');
  });
});
