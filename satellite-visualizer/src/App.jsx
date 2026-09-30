import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import Earth from './Earth'

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <Canvas camera={{ position: [0, 0, 4], fov: 50 }}>
        {/* Basic lighting so the Earth isn't flat black */}
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 3, 5]} intensity={2} />

        {/* Background stars for atmosphere — purely decorative */}
        <Stars radius={100} depth={50} count={3000} factor={4} fade />

        {/* Our Earth component, built separately */}
        <Earth />

        {/* Lets you click-and-drag to rotate the view, scroll to zoom */}
        <OrbitControls enablePan={false} minDistance={2} maxDistance={10} />
      </Canvas>
    </div>
  )
}