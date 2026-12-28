// Tests of the fictitious trip. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fakeSpeedReport } from './fake-trip.mjs';

const ASKED = {
  unit_id: 'u1',
  from: '2026-12-15T14:00:00.000Z',
  to: '2026-12-15T20:00:00.000Z',
};

test('the trip covers the asked range and its figures add up', () => {
  const report = fakeSpeedReport(ASKED);
  assert.equal(report.unit.id, 'u1');
  assert.equal(report.points[0].t, ASKED.from);
  assert.equal(report.points.at(-1).t, ASKED.to);
  assert.equal(report.summary.point_count, report.points.length);
  assert.equal(report.summary.stop_count, report.stops.length);
  assert.ok(report.stops.length >= 3);
  assert.ok(report.summary.max_speed_kmh < 110);
  assert.ok(report.summary.distance_km > 200);
});

test('during a stop the vehicle does not move', () => {
  const report = fakeSpeedReport(ASKED);
  for (const stop of report.stops) {
    const during = report.points.filter((point) => point.t >= stop.start && point.t < stop.end);
    assert.equal(during.length, stop.duration_seconds / 60);
    for (const point of during) {
      assert.deepEqual(
        [point.speed_kmh, point.latitude, point.longitude],
        [0, stop.latitude, stop.longitude],
      );
    }
  }
});

test('it is always the same trip, and a short range has no cut stops', () => {
  assert.deepEqual(fakeSpeedReport(ASKED), fakeSpeedReport(ASKED));
  const short = fakeSpeedReport({ ...ASKED, to: '2026-12-15T14:30:00.000Z' });
  assert.equal(short.stops.length, 0);
  assert.equal(short.points.length, 31);
});
