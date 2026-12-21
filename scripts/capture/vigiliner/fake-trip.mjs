// A fictitious trip for the "Velocidad y detención" report. The real one comes from an Edge
// Function, which the guard never lets out, and it would show where a client's vehicle was. The
// request is answered here instead: it never leaves the browser. Same shape as the real answer
// (`SpeedReport` in Vigiliner), always the same trip, so a capture can be repeated identically.

/** Public highway México–Querétaro, by eye: nobody's route, only a line that looks right. */
const ROAD = [
  [19.7155, -99.2107],
  [19.806, -99.297],
  [19.93, -99.42],
  [20.07, -99.62],
  [20.215, -99.81],
  [20.388, -99.985],
  [20.5, -100.14],
  [20.565, -100.29],
  [20.5888, -100.3899],
];

/** Stops of the trip: minute it starts and how many minutes it lasts. */
const STOPS = [
  { at: 52, minutes: 22 },
  { at: 128, minutes: 46 },
  { at: 214, minutes: 9 },
  { at: 281, minutes: 18 },
];

/** Name of the unit in the answer: the capture changes it for the one shown in the selector. */
export const TRIP_UNIT = 'UNIDAD-FICTICIA';

const STEP_SECONDS = 60;
const CRUISE_KMH = 82;
const EARTH_KM = 6371;
const radians = (degrees) => (degrees * Math.PI) / 180;
const round = (value, decimals) => Number(value.toFixed(decimals));

function distanceKm([latA, lngA], [latB, lngB]) {
  const dLat = radians(latB - latA);
  const dLng = radians(lngB - lngA);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(latA)) * Math.cos(radians(latB)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

const LEGS = ROAD.slice(1).map((end, i) => ({
  start: ROAD[i],
  end,
  km: distanceKm(ROAD[i], end),
}));
const ROAD_KM = LEGS.reduce((sum, leg) => sum + leg.km, 0);

/** Where the vehicle is after `km` kilometers; at the end of the road it turns back. */
function positionAt(km) {
  const lap = km % (2 * ROAD_KM);
  let left = lap > ROAD_KM ? 2 * ROAD_KM - lap : lap;
  for (const { start, end, km: length } of LEGS) {
    if (left <= length) {
      const part = left / length;
      return start.map((value, axis) => round(value + (end[axis] - value) * part, 6));
    }
    left -= length;
  }
  return ROAD.at(-1);
}

const stopAt = (minute) => STOPS.find(({ at, minutes }) => minute >= at && minute < at + minutes);

/** Speed at a minute: zero while stopped, slower near a stop, and a steady wave on the road. */
function speedAt(minute, lastMinute) {
  if (stopAt(minute)) return 0;
  const edges = [0, lastMinute, ...STOPS.flatMap(({ at, minutes }) => [at, at + minutes - 1])];
  const nearest = Math.min(...edges.map((edge) => Math.abs(minute - edge)));
  const ramp = Math.min(1, nearest / 4);
  const wave = 9 * Math.sin(minute / 6) + 5 * Math.sin(minute / 2.3);
  return Math.round((CRUISE_KMH + wave) * ramp);
}

/** The whole answer for the asked unit and range. */
export function fakeSpeedReport({ unit_id: id, from, to }) {
  const start = new Date(from).getTime();
  const steps = Math.floor((new Date(to).getTime() - start) / (STEP_SECONDS * 1000));
  const timeAt = (minute) => new Date(start + minute * STEP_SECONDS * 1000).toISOString();

  let km = 0;
  const points = [];
  for (let minute = 0; minute <= steps; minute++) {
    const speed = speedAt(minute, steps);
    km += (speed * STEP_SECONDS) / 3600;
    const [latitude, longitude] = positionAt(km);
    points.push({ t: timeAt(minute), speed_kmh: speed, latitude, longitude });
  }

  const stops = STOPS.filter(({ at, minutes }) => at + minutes <= steps).map(({ at, minutes }) => ({
    start: timeAt(at),
    end: timeAt(at + minutes),
    duration_seconds: minutes * 60,
    latitude: points[at].latitude,
    longitude: points[at].longitude,
  }));
  const moving = points.filter((point) => point.speed_kmh > 0);
  const total = moving.reduce((sum, point) => sum + point.speed_kmh, 0);

  return {
    unit: { id, name: TRIP_UNIT, plate: null },
    range: { from, to, requested_from: from, clamped: false },
    points,
    stops,
    summary: {
      point_count: points.length,
      max_speed_kmh: Math.max(...points.map((point) => point.speed_kmh)),
      avg_speed_kmh: round(total / Math.max(1, moving.length), 1),
      stop_count: stops.length,
      stopped_seconds: stops.reduce((sum, stop) => sum + stop.duration_seconds, 0),
      distance_km: round(km, 1),
    },
    warning: null,
  };
}
