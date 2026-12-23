import { useMemo, useEffect } from 'react'
import * as THREE from 'three'

export function usePrintedLogoTexture(source: THREE.Texture) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('No se pudo crear la textura del plano.')
    }

    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    for (let index = 0; index < 1200; index += 1) {
      const x = (index * 137.5) % canvas.width
      const y = (index * 263.3) % canvas.height
      const angle = ((index * 0.6180339887) % 1) * Math.PI
      context.strokeStyle = index % 2 ? 'rgba(120,112,100,.10)' : 'rgba(255,255,255,.55)'
      context.lineWidth = 0.8
      context.beginPath()
      context.moveTo(x, y)
      context.lineTo(x + Math.cos(angle) * 7, y + Math.sin(angle) * 7)
      context.stroke()
    }

    const image = source.image as HTMLImageElement
    const width = 900
    const height = width * image.naturalHeight / image.naturalWidth
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
    context.strokeStyle = '#d4d1ca'
    context.lineWidth = 3
    context.strokeRect(0, 0, canvas.width, canvas.height)

    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    return map
  }, [source])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}
