// src/App.jsx
import { useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import Earth from './Earth'
import Satellites from './components/Satellites'
import GroundTrack from './components/GroundTrack'
import SunAndMoon from './components/SunAndMoon'

// Sources are defined OUTSIDE the component on purpose so their references
// are stable (inline objects would trigger an infinite refetch loop).
const GENERAL_SOURCE = { group: 'stations' }

const CANADIAN_SOURCE = {
  ids: [
    32382, // RADARSAT-2
    44322, // RADARSAT Constellation 1
    44323, // RADARSAT Constellation 2
    44324, // RADARSAT Constellation 3
    39089, // NEOSSat
    27858, // SCISAT-1
  ],
}

/**
 * Earth, Sun, Moon, satellites and ground track share one group, so the
 * whole assembly rotates together. Every marker stays locked over its
 * correct ground position and the day/night line stays on the right
 * geography (the spin is a time-lapse, as explained earlier).
 */
function RotatingWorld({ onSelect, selected, speed = 0.05 }) {
  const groupRef = useRef()

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * speed
    }
  })

  return (
    <group ref={groupRef}>
      <Earth />
      <SunAndMoon />

      <Satellites
        source={GENERAL_SOURCE}
        onSelect={onSelect}
        selected={selected}
        size={0.14}
        labels="hover"
      />

      <Satellites
        source={CANADIAN_SOURCE}
        onSelect={onSelect}
        selected={selected}
        color="#4ade80"
        size={0.2}
        labels="always"
      />

      <GroundTrack satellite={selected} />
    </group>
  )
}

export default function App() {
  const [selected, setSelected] = useState(null)

  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#000' }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 50 }}>
        {/* Low ambient light so the night side is dark but not pitch black.
            The main light now comes from the Sun inside SunAndMoon. */}
        <ambientLight intensity={0.25} />

        <Stars radius={100} depth={50} count={3000} factor={4} fade />

        <RotatingWorld onSelect={setSelected} selected={selected} />

        {/* maxDistance raised so you can zoom out far enough to see the Moon */}
        <OrbitControls enablePan={false} minDistance={1.5} maxDistance={25} />
      </Canvas>

      {selected && (
        <div
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            padding: '16px 20px',
            background: 'rgba(12, 16, 24, 0.85)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 8,
            color: '#fff',
            fontFamily: 'system-ui, sans-serif',
            minWidth: 220,
            maxWidth: 'calc(100vw - 40px)',
          }}
        >
          <h2 style={{ margin: '0 0 10px', fontSize: 15 }}>{selected.name}</h2>
          <div style={{ fontSize: 13, lineHeight: 1.7 }}>
            <div>Latitude: {selected.latitude.toFixed(2)}°</div>
            <div>Longitude: {selected.longitude.toFixed(2)}°</div>
            <div>Altitude: {selected.altitude.toFixed(1)} km</div>
          </div>
          <button
            onClick={() => setSelected(null)}
            style={{
              marginTop: 12,
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.3)',
              color: '#fff',
              borderRadius: 4,
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
