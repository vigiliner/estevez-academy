import { shiftInside } from './marker-geometry';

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
