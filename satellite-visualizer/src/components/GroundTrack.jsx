// src/components/GroundTrack.jsx
import { useMemo } from 'react'
import { Line } from '@react-three/drei'
import { getGroundTrack } from '../utils/orbitalMath'
import { geodeticToVector3 } from '../utils/coordinates'

/**
 * Draws the path a satellite will trace over the next orbit.
 * `satellite` is the selected object from useSatellites (it carries line1/line2).
 */
export default function GroundTrack({ satellite }) {
  // Computing ~190 points is cheap, but there's no reason to redo it on
  // every render. Recompute only when the selected satellite changes.
  const points = useMemo(() => {
    if (!satellite) return []

    const track = getGroundTrack(satellite, 95, 30)

    return track.map((p) =>
      // Slightly above the surface keeps the line from z-fighting with the Earth.
      geodeticToVector3(p.latitude, p.longitude, Math.max(p.altitude, 0) + 20)
    )
  }, [satellite?.name, satellite?.line1])

  // Nothing to draw with fewer than 2 points
  if (points.length < 2) return null

  return <Line points={points} color="#ffd54a" lineWidth={1.5} />
}
