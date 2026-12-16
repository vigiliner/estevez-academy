import { labelSpot, markerBadge, markerBox, shiftInside } from './marker-geometry';

describe('markerBox', () => {
  it('centers the framed area on the marker', () => {
    expect(markerBox({ x: 50, y: 40, w: 20, h: 10, label: '' })).toEqual({
      left: 40,
      top: 35,
      width: 20,
      height: 10,
    });
  });

  it('keeps an area at the edges inside the image', () => {
    expect(markerBox({ x: 2, y: 2, w: 20, h: 20, label: '' })).toMatchObject({ left: 1, top: 1 });
    const corner = markerBox({ x: 98, y: 98, w: 20, h: 20, label: '' });
    expect(corner).toEqual({ left: 88, top: 88, width: 11, height: 11 });
  });

  it('has no area for a point-only marker', () => {
    expect(markerBox({ x: 50, y: 50, label: '' })).toBeNull();
    expect(markerBox({ x: 50, y: 50, w: 20, label: '' })).toBeNull();
  });
});

describe('markerBadge', () => {
  it('sits on the top-left corner of the area', () => {
    expect(markerBadge({ x: 50, y: 40, w: 20, h: 10, label: '' })).toEqual({ left: 40, top: 35 });
  });

  it('sits on the point itself, never cut by the edge', () => {
    expect(markerBadge({ x: 30, y: 60, label: '' })).toEqual({ left: 30, top: 60 });
    expect(markerBadge({ x: 0, y: 100, label: '' })).toEqual({ left: 1.5, top: 97.5 });
  });
});

describe('labelSpot', () => {
  it('goes below the area, lined up with its left side', () => {
    expect(labelSpot({ x: 30, y: 20, w: 20, h: 10, label: '' })).toEqual({
      left: 20,
      right: null,
      top: 26.5,
      bottom: null,
    });
  });

  it('goes above when there is no room below, lined up right near the right edge', () => {
    expect(labelSpot({ x: 80, y: 85, w: 20, h: 10, label: '' })).toEqual({
      left: null,
      right: 10,
      top: null,
      bottom: 21.5,
    });
  });

  it('hugs the point when the marker has no area', () => {
    expect(labelSpot({ x: 30, y: 20, label: '' })).toMatchObject({ left: 30, top: 21.5 });
  });
});

describe('shiftInside', () => {
  it('does not move what already fits', () => {
    expect(shiftInside(10, 50, 6, 94)).toBe(0);
  });

  it('brings back what sticks out on either side', () => {
    expect(shiftInside(2, 50, 6, 94)).toBe(4);
    expect(shiftInside(60, 100, 6, 94)).toBe(-6);
  });

  it('lines up with the start when it is too wide for both sides', () => {
    expect(shiftInside(0, 200, 6, 94)).toBe(6);
  });
});
