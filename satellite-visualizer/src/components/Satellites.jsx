// src/components/Satellites.jsx
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useSatellites } from '../hooks/useSatellites'
import { geodeticToVector3 } from '../utils/coordinates'

const EARTH_RADIUS = 1 // scene units; matches the Earth sphere radius

/**
 * Draws a satellite icon (body, two solar panels, antenna) on a canvas and
 * turns it into a texture. No image file needed. Drawn in light colors so
 * <spriteMaterial color=...> can tint it.
 */
let cachedTexture = null
function getSatelliteTexture() {
  if (cachedTexture) return cachedTexture

  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')

  // Solar panels with grid lines
  ctx.fillStyle = '#9fb7d6'
  ctx.fillRect(4, 44, 42, 40)
  ctx.fillRect(82, 44, 42, 40)
  ctx.strokeStyle = '#3c5478'
  ctx.lineWidth = 2
  for (let i = 1; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(4 + i * 10.5, 44)
    ctx.lineTo(4 + i * 10.5, 84)
    ctx.moveTo(82 + i * 10.5, 44)
    ctx.lineTo(82 + i * 10.5, 84)
    ctx.stroke()
  }
  ctx.strokeRect(4, 44, 42, 40)
  ctx.strokeRect(82, 44, 42, 40)

  // Arms
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(46, 61, 6, 6)
  ctx.fillRect(76, 61, 6, 6)

  // Body
  ctx.fillRect(52, 40, 24, 48)
  ctx.strokeStyle = '#555'
  ctx.strokeRect(52, 40, 24, 48)

  // Antenna dish
  ctx.beginPath()
  ctx.moveTo(64, 40)
  ctx.lineTo(64, 24)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(64, 20, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  cachedTexture = new THREE.CanvasTexture(c)
  return cachedTexture
}

// Reused every frame so we don't allocate vectors 60 times a second.
const _satPos = new THREE.Vector3()
const _dir = new THREE.Vector3()

/**
 * True if the straight line from the camera to the point passes through
 * the Earth first, i.e. the satellite is on the far side of the globe.
 * This is a ray-vs-sphere test (sphere centered at the world origin).
 */
function isBehindEarth(camera, point) {
  const origin = camera.position
  _dir.subVectors(point, origin)
  const distance = _dir.length()
  _dir.divideScalar(distance) // normalize

  const b = origin.dot(_dir)
  const c = origin.dot(origin) - EARTH_RADIUS * EARTH_RADIUS
  const discriminant = b * b - c

  if (discriminant < 0) return false // ray misses the Earth entirely

  const nearHit = -b - Math.sqrt(discriminant)
  return nearHit > 0 && nearHit < distance // Earth is between camera and satellite
}

/**
 * The name tag. Every frame it checks whether its satellite is hidden
 * behind the Earth and toggles visibility directly on the DOM node
 * (no React state, so no re-renders 60 times a second).
 */
function SatelliteLabel({ name }) {
  const anchorRef = useRef()
  const labelRef = useRef()

  useFrame(({ camera }) => {
    if (!anchorRef.current || !labelRef.current) return

    anchorRef.current.getWorldPosition(_satPos)
    labelRef.current.style.visibility = isBehindEarth(camera, _satPos)
      ? 'hidden'
      : 'visible'
  })

  return (
    <group ref={anchorRef}>
      {/* No distanceFactor: the label stays a fixed, readable pixel size */}
      <Html style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
        <div
          ref={labelRef}
          style={{
            color: '#fff',
            fontSize: '12px',
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            transform: 'translate(14px, -50%)',
            padding: '2px 6px',
            background: 'rgba(0,0,0,0.7)',
            border: '1px solid rgba(255,255,255,0.25)',
            borderRadius: 4,
          }}
        >
          {name}
        </div>
      </Html>
    </group>
  )
}

const keyOf = (sat) => `${sat.name}-${sat.line1.slice(2, 7)}`

export default function Satellites({
  source,
  onSelect,
  selected = null,
  color = '#ffffff',  // tint applied to the icon
  size = 0.14,        // icon size in scene units (Earth radius = 1)
  labels = 'hover',   // 'hover' | 'always'
}) {
  const { positions, loading, error } = useSatellites(source, 1000)
  const [hoveredKey, setHoveredKey] = useState(null)

  if (error) console.error('Satellite load error:', error)
  if (loading || error) return null

  const texture = getSatelliteTexture()
  const selectedKey = selected ? keyOf(selected) : null

  return (
    <>
      {positions.map((sat) => {
        const [x, y, z] = geodeticToVector3(
          sat.latitude,
          sat.longitude,
          sat.altitude
        )
        const key = keyOf(sat)
        const showLabel =
          labels === 'always' || hoveredKey === key || selectedKey === key

        return (
          <sprite
            key={key}
            position={[x, y, z]}
            scale={[size, size, 1]}
            onClick={(e) => {
              e.stopPropagation() // don't let the click fall through to Earth
              onSelect?.(sat)
            }}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHoveredKey(key)
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              setHoveredKey(null)
              document.body.style.cursor = 'auto'
            }}
          >
            <spriteMaterial map={texture} color={color} transparent />

            {showLabel && <SatelliteLabel name={sat.name} />}
          </sprite>
        )
      })}
    </>
  )
}
