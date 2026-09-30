// src/utils/celestial.js
import * as Astronomy from 'astronomy-engine'

/**
 * Returns the point on Earth's surface where the given body is directly
 * overhead (the "sub-point"), as latitude/longitude in degrees.
 *
 * Why this works: a body's sky position is (right ascension, declination).
 *   - declination  == the latitude it is overhead at
 *   - longitude    == right ascension minus Earth's rotation angle
 *                     (Greenwich apparent sidereal time)
 *
 * That gives us the body's direction in the SAME Earth-fixed frame we use
 * for the satellites, so the day/night line and the Moon line up with the
 * geography on the globe.
 *
 * @param {'Sun' | 'Moon'} bodyName
 * @param {Date} date
 */
export function getSubPoint(bodyName, date = new Date()) {
  // Observer position barely matters for the Sun; for the Moon it shifts
  // the result by up to ~1 degree, which is invisible at this scale.
  const observer = new Astronomy.Observer(0, 0, 0)

  const eq = Astronomy.Equator(
    Astronomy.Body[bodyName],
    date,
    observer,
    true, // "of date" coordinates, to match sidereal time below
    true  // apply aberration
  )

  const gastHours = Astronomy.SiderealTime(date) // Greenwich sidereal time, hours
  let longitude = (eq.ra - gastHours) * 15 // 15 degrees per hour

  // Normalize to [-180, 180]
  longitude = ((((longitude + 180) % 360) + 360) % 360) - 180

  return { latitude: eq.dec, longitude }
}