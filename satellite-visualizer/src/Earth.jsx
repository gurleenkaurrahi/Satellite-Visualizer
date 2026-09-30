import { useTexture } from '@react-three/drei'

export default function Earth() {
  const earthTexture = useTexture(
    'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'
  )

  // The arbitrary spin is gone. Satellite lat/lng are Earth-fixed, so if
  // this mesh rotated on its own the markers would drift away from the
  // ground beneath them. The scene still feels alive because the
  // satellites move, and OrbitControls lets you rotate the view yourself.
  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial map={earthTexture} />
    </mesh>
  )
}
