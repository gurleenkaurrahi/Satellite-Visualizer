// src/utils/coordinates.js

// Your Earth sphere has radius 1 in scene units, and Earth's real radius
// is ~6371 km. So 1 scene unit = 6371 km. We use that to scale altitude.
const EARTH_RADIUS_KM = 6371
export const EARTH_RADIUS_SCENE = 1

/**
 * Converts geographic coordinates (what satellite.js gives us) into
 * Cartesian XYZ coordinates (what three.js needs to position a mesh).
 *
 * Pure function â€” no React, no three.js imports. Easy to unit test.
 *
 * @param {number} latitude  degrees, -90 to 90
 * @param {number} longitude degrees, -180 to 180
 * @param {number} altitudeKm kilometers above sea level
 * @returns {[number, number, number]} [x, y, z] in scene units
 */
export function geodeticToVector3(latitude, longitude, altitudeKm) {
  // Distance from Earth's center, in scene units
  const radius = EARTH_RADIUS_SCENE + altitudeKm / EARTH_RADIUS_KM

  // Convert to spherical angles. phi is measured from the north pole,
  // theta around the equator. The +180 on longitude lines things up with
  // how the equirectangular Earth texture is wrapped onto the sphere.
  const phi = (90 - latitude) * (Math.PI / 180)
  const theta = (longitude + 180) * (Math.PI / 180)

  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)

  return [x, y, z]
}