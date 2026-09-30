import * as satellite from 'satellite.js'

// Computes lat/lng/altitude of a satellite at a given time.
// Returns null if the satellite can't be propagated (decayed or bad TLE).
function positionAt(satrec, date) {
  const pv = satellite.propagate(satrec, date)
  if (!pv.position) return null

  const gmst = satellite.gstime(date)
  const gd = satellite.eciToGeodetic(pv.position, gmst)

  return {
    latitude: satellite.degreesLat(gd.latitude),
    longitude: satellite.degreesLong(gd.longitude),
    altitude: gd.height, // km
  }
}

export function getCurrentPosition({ name, line1, line2 }) {
  const satrec = satellite.twoline2satrec(line1, line2)
  const pos = positionAt(satrec, new Date())
  if (!pos) return null

  // line1/line2 are passed through so ground tracks and pass prediction
  // can reuse the same TLE without refetching.
  return { name, line1, line2, ...pos }
}

// Samples the satellite's position over the next `minutes` to build a path.
// One ISS orbit is about 92 minutes.
export function getGroundTrack({ line1, line2 }, minutes = 95, stepSeconds = 30) {
  const satrec = satellite.twoline2satrec(line1, line2)
  const start = Date.now()
  const points = []

  for (let t = 0; t <= minutes * 60; t += stepSeconds) {
    const pos = positionAt(satrec, new Date(start + t * 1000))
    if (pos) points.push(pos)
  }

  return points
}