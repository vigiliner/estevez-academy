import { TestBed } from '@angular/core/testing';
import type { ManualScreenshot, Product } from '../../../shared/models/product.model';
import { ProductsService } from './products.service';

/** Every screenshot a product shows: docs, common steps, role steps and guides. */
function screenshotsOf(product: Product): { where: string; shot: ManualScreenshot }[] {
  const sections = [...product.functionalDoc, ...product.technicalDoc].flatMap((section) =>
    (section.screenshots ?? []).map((shot) => ({ where: section.title, shot })),
  );
  const steps = [
    ...(product.manualCommonSteps ?? []),
    ...product.userManual.flatMap((role) => role.steps),
  ].flatMap((step) => (step.screenshots ?? []).map((shot) => ({ where: step.title, shot })));
  const guides = (product.manualGuides ?? []).flatMap((guide) =>
    guide.steps.flatMap((step) =>
      step.screenshot ? [{ where: step.title, shot: step.screenshot }] : [],
    ),
  );
  return [...sections, ...steps, ...guides].map(({ where, shot }) => ({
    where: `${product.slug} · ${where}`,
    shot,
  }));
}

describe('Screenshots in the content', () => {
  const all = () => TestBed.inject(ProductsService).allProducts().flatMap(screenshotsOf);

  it('gives every screenshot a description and its real size', () => {
    for (const { where, shot } of all()) {
      expect(shot.alt.trim().length, where).toBeGreaterThan(10);
      expect(shot.width, where).toBeGreaterThan(0);
      expect(shot.height, where).toBeGreaterThan(0);
    }
  });

  it('keeps every marker inside its screenshot and labelled', () => {
    const withMarkers = all().filter(({ shot }) => shot.markers?.length);
    expect(withMarkers.length).toBeGreaterThan(0);

    for (const { where, shot } of withMarkers) {
      for (const marker of shot.markers!) {
        expect(marker.x, where).toBeGreaterThanOrEqual(0);
        expect(marker.x, where).toBeLessThanOrEqual(100);
        expect(marker.y, where).toBeGreaterThanOrEqual(0);
        expect(marker.y, where).toBeLessThanOrEqual(100);
        expect(marker.label.trim(), where).not.toBe('');
      }
    }
  });
});
