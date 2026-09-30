// src/Earth.jsx
import { useTexture } from '@react-three/drei'

export default function Earth() {
  const earthTexture = useTexture(
    'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'
  )

  // meshStandardMaterial (not Basic) so the Sun's light creates a real
  // day side and night side. The arbitrary spin lives in the parent group.
  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={earthTexture} />
    </mesh>
  )
}
