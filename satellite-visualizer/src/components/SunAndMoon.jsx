// src/components/SunAndMoon.jsx
import { useEffect, useMemo, useState } from 'react'
import { useTexture } from '@react-three/drei'
import { getSubPoint } from '../utils/celestial'
import { geodeticToVector3 } from '../utils/coordinates'

// Real distances are impractical (the Sun is ~23,000 Earth radii away), so
// both are placed closer than reality. Say so in your README: it's a
// standard visualization trade-off. The DIRECTIONS are real.
const SUN_DISTANCE = 30
const SUN_RADIUS = 2

const MOON_DISTANCE = 8   // real: ~60 Earth radii
const MOON_RADIUS = 0.27  // real ratio: Moon is ~0.27 x Earth's radius

// Converts a body's overhead point into a 3D position at a chosen distance.
// geodeticToVector3 with altitude 0 returns a point on the unit sphere,
// so multiplying scales it out along the same direction.
function positionFor(bodyName, date, distance) {
  const { latitude, longitude } = getSubPoint(bodyName, date)
  const [x, y, z] = geodeticToVector3(latitude, longitude, 0)
  return [x * distance, y * distance, z * distance]
}

/**
 * Must be rendered INSIDE the same rotating group as Earth and the
 * satellites, so the day/night line stays locked to the geography.
 */
export default function SunAndMoon() {
  const moonTexture = useTexture(
    'https://threejs.org/examples/textures/planets/moon_1024.jpg'
  )

  // Real time, refreshed once a minute. The Sun and Moon move slowly, so
  // there's no reason to recompute every frame.
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])

  const sunPos = useMemo(() => positionFor('Sun', now, SUN_DISTANCE), [now])
  const moonPos = useMemo(() => positionFor('Moon', now, MOON_DISTANCE), [now])

  return (
    <>
      {/* Sunlight. A directional light shines from its position toward the
          world origin (Earth's center), which gives the real terminator. */}
      <directionalLight position={sunPos} intensity={2.8} />

      {/* The Sun itself: a bright sphere plus a soft glow shell.
          meshBasicMaterial ignores lighting so it always looks lit. */}
      <group position={sunPos}>
        <mesh>
          <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
          <meshBasicMaterial color="#ffd27a" toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[SUN_RADIUS * 1.35, 32, 32]} />
          <meshBasicMaterial
            color="#ffb347"
            transparent
            opacity={0.25}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* The Moon. meshStandardMaterial so the Sun lights it too,
          giving it real phases. */}
      <mesh position={moonPos}>
        <sphereGeometry args={[MOON_RADIUS, 48, 48]} />
        <meshStandardMaterial map={moonTexture} />
      </mesh>
    </>
  )
}
