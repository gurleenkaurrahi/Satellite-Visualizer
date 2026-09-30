import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'

export default function Earth() {

  const meshRef = useRef() //access a 3D earth

  const earthTexture = useTexture( // download earth image
    'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'
  )

  // useFrame runs on every rendered frame (like a game loop) — this is how
  // we get continuous rotation instead of a static sphere
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.07 // slow spin
    }
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={earthTexture} />
    </mesh>
  )
}
