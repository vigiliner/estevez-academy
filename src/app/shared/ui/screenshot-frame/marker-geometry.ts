import type { ScreenshotMarker } from '../../models/product.model';

/** Margin (in % of the image) kept free around the edges, so outlines and numbers are never cut. */
const EDGE = 1;

export interface MarkerBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** The framed area of a marker, clamped inside the image; null for point-only markers. */
export function markerBox(marker: ScreenshotMarker): MarkerBox | null {
  if (!marker.w || !marker.h) {
    return null;
  }
  const left = clamp(marker.x - marker.w / 2, EDGE, 100 - EDGE);
  const top = clamp(marker.y - marker.h / 2, EDGE, 100 - EDGE);
  return {
    left,
    top,
    width: Math.min(marker.w, 100 - EDGE - left),
    height: Math.min(marker.h, 100 - EDGE - top),
  };
}

/** Where the small number goes: the top-left corner of the framed area, or the point itself. */
export function markerBadge(marker: ScreenshotMarker): {
  readonly left: number;
  readonly top: number;
} {
  const box = markerBox(marker);
  return box
    ? { left: Math.max(box.left, 1.5), top: Math.max(box.top, 2.5) }
    : { left: clamp(marker.x, 1.5, 98.5), top: clamp(marker.y, 2.5, 97.5) };
}

/**
 * Where a marker's label goes (all in % of the image): against the edge of the area it points at
 * — just below it when there is room, otherwise just above — and lined up with the side of the
 * area that keeps it inside the image. Hugging its own area means it never lands on top of a
 * neighbouring marker. Unset sides are null.
 */
export interface LabelSpot {
  readonly left: number | null;
  readonly right: number | null;
  readonly top: number | null;
  readonly bottom: number | null;
}

export function labelSpot(marker: ScreenshotMarker): LabelSpot {
  const box = markerBox(marker) ?? { left: marker.x, top: marker.y, width: 0, height: 0 };
  const gap = 1.5;
  const below = box.top + box.height + gap;
  const placeBelow = below < 80;
  const alignRight = box.left + box.width / 2 > 60;
  return {
    left: alignRight ? null : box.left,
    right: alignRight ? 100 - (box.left + box.width) : null,
    top: placeBelow ? below : null,
    bottom: placeBelow ? null : 100 - box.top + gap,
  };
}

/** How far to move the span `start`–`end` so it stays between `min` and `max` (0 if it fits). */
export function shiftInside(start: number, end: number, min: number, max: number): number {
  if (start < min) {
    return min - start;
  }
  return end > max ? max - end : 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
