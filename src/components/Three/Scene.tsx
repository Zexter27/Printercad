import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import type { MutableRefObject } from 'react'
import { PlotterModel } from './PlotterModel'

function CameraSetup() {
  const { camera, size } = useThree()

  useEffect(() => {
    const aspect = size.width / size.height
    const distance = Math.max(12, 9.5 / aspect)
    camera.position.set(distance * 0.25, distance * 0.12, distance)
    camera.lookAt(0, -0.2, 0)
    camera.updateProjectionMatrix()
  }, [camera, size])

  return null
}

export function Scene({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows="percentage"
      camera={{ position: [2.4, 1.14, 9.5], fov: 35, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop="always"
    >
      <CameraSetup />
      <hemisphereLight args={['#ffffff', '#445566', 1.1]} />
      <directionalLight
        position={[3, 5, 6]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.001}
      />
      <directionalLight position={[-5, 3, -4]} color="#9fd8ff" intensity={0.8} />
      <Suspense fallback={null}>
        <PlotterModel progress={progress} />
      </Suspense>
    </Canvas>
  )
}
