import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import type { Provider } from '@angular/core';

/** `loaderParams` for a screenshot that has a `@2x` copy: its 1x width, to tell 1x from 2x requests. */
export interface HiDpiLoaderParams {
  readonly hiDpi: true;
  readonly baseWidth: number;
}

/** `capturas/01-mi-tiempo.webp` → `capturas/01-mi-tiempo@2x.webp`. */
export function hiDpiSrc(src: string): string {
  return src.replace(/(\.[a-z0-9]+)$/i, '@2x$1');
}

/**
 * Image loader for screenshots (see `ManualScreenshot.hiDpi`). Static files, no image CDN: when
 * NgOptimizedImage asks for a size wider than the 1x file (the "2x" entry of `ngSrcset="1x, 2x"`)
 * and the screenshot has a double-resolution copy, it returns that copy; otherwise the file as is.
 */
export function screenshotImageLoader(config: ImageLoaderConfig): string {
  const params = config.loaderParams as Partial<HiDpiLoaderParams> | undefined;
  const wantsHiDpi =
    params?.hiDpi === true &&
    config.width !== undefined &&
    params.baseWidth !== undefined &&
    config.width > params.baseWidth;
  return wantsHiDpi ? hiDpiSrc(config.src) : config.src;
}

/** Provide at component level (`providers`), so only screenshot images use it. */
export const SCREENSHOT_IMAGE_LOADER: Provider = {
  provide: IMAGE_LOADER,
  useValue: screenshotImageLoader,
};
