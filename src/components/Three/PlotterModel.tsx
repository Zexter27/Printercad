import { useEffect, useMemo, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { usePrintedPlanTexture } from './PrintedPlanTexture'

const PAPER_WIDTH = 3.4
const PAPER_MAX_LENGTH = 3.4
const PAPER_SEGMENTS = 60
const CURVE_RADIUS = 0.28
const CMYK_STRIPE_SHAPE = new THREE.Shape()
CMYK_STRIPE_SHAPE.moveTo(0, 0)
CMYK_STRIPE_SHAPE.lineTo(0.08, 0)
CMYK_STRIPE_SHAPE.lineTo(0.08, 0.24)
CMYK_STRIPE_SHAPE.lineTo(0, 0.24)
CMYK_STRIPE_SHAPE.closePath()
const CMYK_STRIPES = [
  { color: '#00aeef', x: 1.9 },
  { color: '#ec008c', x: 2.02 },
  { color: '#ffe000', x: 2.14 },
  { color: '#050505', x: 2.26 },
]

type Props = {
  progress: MutableRefObject<number>
  onPaperHover: (hovering: boolean) => void
}

type FallingSheet = {
  mesh: THREE.Mesh
  elapsed: number
  velocity: number
  direction: number
}

function noise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function projectPlanarUV(geometry: THREE.BufferGeometry) {
  const projected = geometry.index ? geometry.toNonIndexed() : geometry.clone()
  if (!projected.attributes.normal) projected.computeVertexNormals()

  const positions = projected.attributes.position
  const uvs = new Float32Array(positions.count * 2)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const normal = new THREE.Vector3()

  for (let index = 0; index < positions.count; index += 3) {
    a.fromBufferAttribute(positions, index)
    b.fromBufferAttribute(positions, index + 1)
    c.fromBufferAttribute(positions, index + 2)
    normal.subVectors(c, b).cross(a.clone().sub(b))
    const x = Math.abs(normal.x)
    const y = Math.abs(normal.y)
    const z = Math.abs(normal.z)

    for (let vertex = index; vertex < index + 3; vertex += 1) {
      const positionX = positions.getX(vertex)
      const positionY = positions.getY(vertex)
      const positionZ = positions.getZ(vertex)
      const u = x > y && x > z ? positionZ : positionX
      const v = x > y && x > z ? positionY : y > z ? positionZ : positionY
      uvs[vertex * 2] = u * 22
      uvs[vertex * 2 + 1] = v * 22
    }
  }

  projected.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  return projected
}

export function PlotterModel({ progress, onPaperHover }: Props) {
  const interactiveGroup = useRef<THREE.Group>(null)
  const roll = useRef<THREE.Group>(null)
  const paper = useRef<THREE.Mesh>(null)
  const fallingSheets = useRef<FallingSheet[]>([])
  const output = useRef(1)
  const pointerOverPaper = useRef(false)
  const nextCutDirection = useRef(-1)
  const { pointer, size, gl } = useThree()
  const { scene } = useGLTF('/models/plotter-t250.glb')
  const paperTexture = usePrintedPlanTexture()
  const grainTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No se pudo crear la textura de grano del plotter.')

    const image = context.createImageData(canvas.width, canvas.height)
    for (let index = 0; index < image.data.length; index += 4) {
      const value = 90 + noise(index) * 76
      image.data[index] = value
      image.data[index + 1] = value
      image.data[index + 2] = value
      image.data[index + 3] = 255
    }
    context.putImageData(image, 0, 0)

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    return texture
  }, [])
  const carbonTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No se pudo crear la textura de carbono del plotter.')

    const cell = 16
    for (let row = 0; row < 8; row += 1) {
      for (let column = 0; column < 8; column += 1) {
        const horizontal = (row + column) % 4 < 2
        const gradient = horizontal
          ? context.createLinearGradient(0, row * cell, 0, (row + 1) * cell)
          : context.createLinearGradient(column * cell, 0, (column + 1) * cell, 0)
        gradient.addColorStop(0, '#777')
        gradient.addColorStop(0.5, horizontal ? '#fff' : '#d0d0d0')
        gradient.addColorStop(1, '#777')
        context.fillStyle = gradient
        context.fillRect(column * cell, row * cell, cell, cell)
      }
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.anisotropy = gl.capabilities.getMaxAnisotropy()
    return texture
  }, [gl])
  const model = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return

      object.castShadow = true
      object.receiveShadow = true
      object.geometry = projectPlanarUV(object.geometry)
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      const updatedMaterials = materials.map((material) => {
        const nextMaterial = material.clone()
        if (nextMaterial instanceof THREE.MeshStandardMaterial) {
          nextMaterial.metalness = 0
          nextMaterial.roughness = 0.62
          nextMaterial.envMapIntensity = 0.8
          nextMaterial.bumpMap = grainTexture
          nextMaterial.bumpScale = 0.006
          nextMaterial.side = THREE.DoubleSide
          if (nextMaterial.color.r + nextMaterial.color.g + nextMaterial.color.b < 0.6) {
            nextMaterial.color.multiplyScalar(0.6)
            nextMaterial.map = carbonTexture
            nextMaterial.bumpMap = carbonTexture
            nextMaterial.bumpScale = 0.004
            nextMaterial.roughness = 0.45
          }
        }
        return nextMaterial
      })
      object.material = Array.isArray(object.material) ? updatedMaterials : updatedMaterials[0]
    })
    return clone
  }, [carbonTexture, grainTexture, scene])

  const plotterDrop = size.width / size.height < 0.82 ? -2.35 : -0.8
  const reduceMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )
  const paperGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const verticesPerRow = 2
    const count = (PAPER_SEGMENTS + 1) * verticesPerRow
    const positions = new Float32Array(count * 3)
    const uvs = new Float32Array(count * 2)
    const colors = new Float32Array(count * 3)
    for (let row = 0; row <= PAPER_SEGMENTS; row += 1) {
      for (let side = 0; side < verticesPerRow; side += 1) {
        const index = row * verticesPerRow + side
        uvs[index * 2] = side
        positions[index * 3] = side ? PAPER_WIDTH / 2 : -PAPER_WIDTH / 2
      }
    }
    const indices: number[] = []
    for (let row = 0; row < PAPER_SEGMENTS; row += 1) {
      const current = row * verticesPerRow
      const next = current + verticesPerRow
      indices.push(current, next, current + 1, current + 1, next, next + 1)
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geometry.setIndex(indices)
    return geometry
  }, [])
  const paperMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({
      map: paperTexture,
      side: THREE.DoubleSide,
      toneMapped: false,
      vertexColors: true,
    }),
    [paperTexture],
  )

  const cutPrintedSheet = (force: boolean) => {
    if (
      !paper.current
      || output.current < 1
      || progress.current <= 0.15
      || (!force && pointerOverPaper.current)
    ) {
      return
    }

    const geometry = paper.current.geometry.clone()
    geometry.computeBoundingBox()
    const center = new THREE.Vector3()
    geometry.boundingBox?.getCenter(center)
    geometry.translate(-center.x, -center.y, -center.z)
    geometry.computeBoundingSphere()

    const material = paperMaterial.clone()
    material.transparent = true
    material.depthWrite = false

    const sheet = new THREE.Mesh(geometry, material)
    sheet.position.copy(center)
    sheet.frustumCulled = false
    interactiveGroup.current?.add(sheet)
    fallingSheets.current.push({
      mesh: sheet,
      elapsed: 0,
      velocity: 0,
      direction: nextCutDirection.current,
    })
    nextCutDirection.current *= -1
    output.current = 0
  }

  useEffect(() => {
    const sheets = fallingSheets.current
    return () => {
      sheets.forEach(({ mesh }) => {
        mesh.parent?.remove(mesh)
        mesh.geometry.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        materials.forEach((material) => material.dispose())
      })
      sheets.length = 0
    }
  }, [])

  useFrame((state, delta) => {
    const amount = progress.current
    const elapsedDelta = Math.min(delta, 0.05)
    if (interactiveGroup.current && !reduceMotion) {
      interactiveGroup.current.rotation.y += (pointer.x * 0.3 - interactiveGroup.current.rotation.y) * 0.06
      interactiveGroup.current.rotation.x += (pointer.y * 0.1 - interactiveGroup.current.rotation.x) * 0.06
      interactiveGroup.current.position.y = plotterDrop + Math.sin(state.clock.elapsedTime * 1.2) * 0.04
    }
    if (roll.current && !reduceMotion) roll.current.rotation.x -= delta * amount * 2.2

    for (let index = fallingSheets.current.length - 1; index >= 0; index -= 1) {
      const falling = fallingSheets.current[index]
      falling.elapsed += elapsedDelta
      falling.velocity += 7 * elapsedDelta
      falling.mesh.position.y -= falling.velocity * elapsedDelta
      falling.mesh.position.z += 0.5 * elapsedDelta
      falling.mesh.position.x += Math.sin(falling.elapsed * 5) * 0.6 * elapsedDelta * falling.direction
      falling.mesh.rotation.z += 0.35 * elapsedDelta * falling.direction
      falling.mesh.rotation.x -= 0.9 * elapsedDelta
      const material = falling.mesh.material
      if (material instanceof THREE.MeshBasicMaterial) {
        material.opacity = Math.min(1, Math.max(0, (1.5 - falling.elapsed) * 2))
      }

      if (falling.elapsed > 1.5) {
        interactiveGroup.current?.remove(falling.mesh)
        falling.mesh.geometry.dispose()
        const materials = Array.isArray(falling.mesh.material) ? falling.mesh.material : [falling.mesh.material]
        materials.forEach((item) => item.dispose())
        fallingSheets.current.splice(index, 1)
      }
    }

    if (fallingSheets.current.length === 0 && output.current < 1) {
      output.current = Math.min(1, output.current + elapsedDelta / 1.4)
    }

    if (!paper.current) return

    const length = 0.15 + amount * output.current * (PAPER_MAX_LENGTH - 0.15)
    const geometry = paper.current.geometry
    const positions = geometry.attributes.position as THREE.BufferAttribute
    const uvs = geometry.attributes.uv as THREE.BufferAttribute
    const colors = geometry.attributes.color as THREE.BufferAttribute
    const arcLength = CURVE_RADIUS * Math.PI / 2

    for (let index = 0; index < positions.count; index += 1) {
      const distance = Math.floor(index / 2) / PAPER_SEGMENTS * length
      let y: number
      let z: number
      if (distance < arcLength) {
        const angle = distance / CURVE_RADIUS
        y = 1 - CURVE_RADIUS * (1 - Math.cos(angle))
        z = 0.58 + CURVE_RADIUS * Math.sin(angle)
      } else {
        y = 1 - CURVE_RADIUS - (distance - arcLength)
        z = 0.58 + CURVE_RADIUS
      }
      const side = index % 2
      const shade = distance < arcLength ? 0.78 + 0.22 * (distance / arcLength) : 1
      positions.setXYZ(index, side ? PAPER_WIDTH / 2 : -PAPER_WIDTH / 2, y, z)
      uvs.setXY(index, side, (length - distance) / PAPER_MAX_LENGTH)
      colors.setXYZ(index, shade, shade, shade)
    }

    positions.needsUpdate = true
    uvs.needsUpdate = true
    colors.needsUpdate = true
    geometry.boundingSphere = null
    geometry.computeVertexNormals()
  })

  return (
    <group ref={interactiveGroup} position={[0, plotterDrop, 0]}>
      <primitive object={model} scale={5.6} position={[-2.8224, 0.356, 0.8936]} />
      {CMYK_STRIPES.map(({ color, x }, index) => (
        <mesh key={color} position={[x, 1.21, index === 3 ? 0.592 : 0.591]}>
          <shapeGeometry args={[CMYK_STRIPE_SHAPE]} />
          <meshBasicMaterial color={index === 3 ? '#666' : color} toneMapped={false} />
          {index === 3 && (
            <mesh position={[0.003, 0.005, 0.001]} scale={[0.925, 0.925, 1]}>
              <shapeGeometry args={[CMYK_STRIPE_SHAPE]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          )}
        </mesh>
      ))}
      <group ref={roll} position={[0, 1.12, -1.42]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.14, 0.14, 3.8, 36]} />
          <meshStandardMaterial color="#f0efea" roughness={0.75} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.035, 0.035, 3.84, 20]} />
          <meshStandardMaterial color="#a6a39c" roughness={0.58} />
        </mesh>
      </group>
      <mesh
        ref={paper}
        geometry={paperGeometry}
        material={paperMaterial}
        castShadow
        receiveShadow
        frustumCulled={false}
        onPointerEnter={(event) => {
          event.stopPropagation()
          if (event.pointerType === 'mouse' && !pointerOverPaper.current) {
            cutPrintedSheet(false)
          }
          pointerOverPaper.current = true
          onPaperHover(true)
        }}
        onPointerLeave={(event) => {
          event.stopPropagation()
          pointerOverPaper.current = false
          onPaperHover(false)
        }}
        onClick={(event) => {
          event.stopPropagation()
          cutPrintedSheet(true)
        }}
      />
    </group>
  )
}

useGLTF.preload('/models/plotter-t250.glb')
