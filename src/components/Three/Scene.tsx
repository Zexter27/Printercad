import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useState } from 'react'
import type { MutableRefObject } from 'react'
import * as THREE from 'three'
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

function StudioEnvironment() {
  const { gl } = useThree()
  const environment = useMemo(() => {
    const studio = new THREE.Scene()
    studio.background = new THREE.Color(0x30363c)

    const softbox = (width: number, height: number, x: number, y: number, z: number, intensity: number) => {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(intensity, intensity, intensity),
        side: THREE.DoubleSide,
      })
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material)
      panel.position.set(x, y, z)
      panel.lookAt(0, 0, 0)
      studio.add(panel)
    }

    softbox(8, 4, 0, 7, 3, 4)
    softbox(2, 7, -7, 2, 2, 2.5)
    softbox(1, 7, 7, 2, -3, 3)

    const generator = new THREE.PMREMGenerator(gl)
    const target = generator.fromScene(studio, 0.04)
    generator.dispose()
    studio.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => material.dispose())
    })
    return target
  }, [gl])

  useEffect(() => {
    return () => environment.dispose()
  }, [environment])

  return <primitive object={environment.texture} attach="environment" />
}

export function Scene({ progress }: { progress: MutableRefObject<number> }) {
  const [paperHovered, setPaperHovered] = useState(false)

  return (
    <Canvas
      className={paperHovered ? 'paper-hovered' : undefined}
      dpr={[1, 1.5]}
      shadows="percentage"
      camera={{ position: [2.4, 1.14, 9.5], fov: 35, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop="always"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
      }}
    >
      <CameraSetup />
      <StudioEnvironment />
      <hemisphereLight args={['#ffffff', '#445566', 0.85]} />
      <directionalLight
        position={[3, 5, 6]}
        intensity={0.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={4}
        shadow-bias={-0.001}
      />
      <directionalLight position={[-5, 3, -4]} color="#9fd8ff" intensity={0.8} />
      <Suspense fallback={null}>
        <PlotterModel progress={progress} onPaperHover={setPaperHovered} />
      </Suspense>
    </Canvas>
  )
}
