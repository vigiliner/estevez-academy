import { hiDpiSrc, screenshotImageLoader } from './screenshot-image-loader';

describe('screenshotImageLoader', () => {
  const src = 'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal.webp';

  it('names the double-resolution copy with @2x before the extension', () => {
    expect(hiDpiSrc(src)).toBe(
      'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal@2x.webp',
    );
  });

  it('serves the 1x file for the base src and the 1x request', () => {
    const loaderParams = { hiDpi: true, baseWidth: 1440 };
    expect(screenshotImageLoader({ src, loaderParams })).toBe(src);
    expect(screenshotImageLoader({ src, width: 1440, loaderParams })).toBe(src);
  });

  it('serves the @2x copy when a wider image is requested', () => {
    expect(
      screenshotImageLoader({ src, width: 2880, loaderParams: { hiDpi: true, baseWidth: 1440 } }),
    ).toBe(hiDpiSrc(src));
  });

  it('serves the same file for both densities when there is no @2x', () => {
    expect(screenshotImageLoader({ src, width: 2880 })).toBe(src);
  });
});
