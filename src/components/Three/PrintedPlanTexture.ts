import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

function noise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

export function usePrintedPlanTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 2048
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('No se pudo crear la textura del plano.')
    }

    context.scale(2, 2)
    context.fillStyle = '#fbfaf6'
    context.fillRect(0, 0, 1024, 1024)

    const ink = '#111820'
    context.fillStyle = 'rgba(110,100,85,0.10)'
    for (let index = 0; index < 9000; index += 1) {
      context.fillRect(noise(index * 2) * 1024, noise(index * 2 + 1) * 1024, 1.2, 1.2)
    }

    const line = (x1: number, y1: number, x2: number, y2: number, width = 1) => {
      context.lineWidth = width
      context.beginPath()
      context.moveTo(x1, y1)
      context.lineTo(x2, y2)
      context.stroke()
    }
    const rectangle = (x: number, y: number, width: number, height: number, strokeWidth = 1) => {
      context.lineWidth = strokeWidth
      context.strokeRect(x, y, width, height)
    }
    const circle = (x: number, y: number, radius: number, strokeWidth = 1) => {
      context.lineWidth = strokeWidth
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.stroke()
    }
    const text = (value: string, x: number, y: number, size = 14, weight = '') => {
      context.fillStyle = ink
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.font = weight ? `${weight} ${size}px Arial` : `${size}px Arial`
      context.fillText(value, x, y)
    }
    const clear = (x: number, y: number, width: number, height: number) => {
      context.fillStyle = '#fbfaf6'
      context.fillRect(x, y, width, height)
      context.fillStyle = ink
    }
    const wall = (x1: number, y1: number, x2: number, y2: number, thickness: number) => {
      context.fillStyle = ink
      context.fillRect(
        Math.min(x1, x2) - thickness / 2,
        Math.min(y1, y2) - thickness / 2,
        Math.abs(x2 - x1) + thickness,
        Math.abs(y2 - y1) + thickness,
      )
    }

    context.strokeStyle = context.fillStyle = ink
    rectangle(16, 16, 992, 992, 4)
    rectangle(28, 28, 968, 968, 1)

    const gridX = [140, 370, 560, 720, 884]
    const gridY = [140, 360, 540, 760]
    gridX.forEach((x, index) => {
      context.setLineDash([14, 4, 3, 4])
      line(x, 82, x, 795, 0.6)
      context.setLineDash([])
      circle(x, 66, 15, 1.5)
      text('ABCDE'[index], x, 67, 16, 'bold')
    })
    gridY.forEach((y, index) => {
      context.setLineDash([14, 4, 3, 4])
      line(82, y, 915, y, 0.6)
      context.setLineDash([])
      circle(66, y, 15, 1.5)
      text(String(index + 1), 66, y, 16, 'bold')
    })

    const mark = (x: number, y: number) => line(x - 5, y + 5, x + 5, y - 5, 2)
    line(140, 108, 884, 108)
    gridX.forEach((x) => mark(x, 108))
    gridX.slice(1).forEach((x, index) => {
      text(((x - gridX[index]) / 50).toFixed(2), (x + gridX[index]) / 2, 99, 12)
    })
    line(110, 140, 110, 760)
    gridY.forEach((y) => mark(110, y))
    gridY.slice(1).forEach((y, index) => {
      context.save()
      context.translate(100, (y + gridY[index]) / 2)
      context.rotate(-Math.PI / 2)
      text(((y - gridY[index]) / 50).toFixed(2), 0, 0, 12)
      context.restore()
    })

    ;[
      [140, 140, 884, 140], [884, 140, 884, 760], [140, 760, 884, 760], [140, 140, 140, 760],
    ].forEach(([x1, y1, x2, y2]) => wall(x1, y1, x2, y2, 14))
    ;[
      [370, 140, 370, 540], [140, 360, 370, 360], [140, 540, 884, 540],
      [560, 140, 560, 360], [370, 360, 884, 360], [720, 140, 720, 360],
      [560, 540, 560, 760],
    ].forEach(([x1, y1, x2, y2]) => wall(x1, y1, x2, y2, 8))

    const horizontalWindow = (x: number, y: number, length: number) => {
      clear(x, y - 8, length, 16)
      rectangle(x, y - 8, length, 16, 1.2)
      line(x, y, x + length, y)
    }
    const verticalWindow = (x: number, y: number, length: number) => {
      clear(x - 8, y, 16, length)
      rectangle(x - 8, y, 16, length, 1.2)
      line(x, y, x, y + length)
    }
    ;[
      [195, 140, 110], [420, 140, 95], [595, 140, 85], [755, 140, 90],
      [200, 760, 120], [620, 760, 200],
    ].forEach(([x, y, length]) => horizontalWindow(x, y, length))
    ;[[140, 200, 90], [140, 590, 110], [884, 200, 100], [884, 405, 90]]
      .forEach(([x, y, length]) => verticalWindow(x, y, length))

    const horizontalDoor = (x: number, y: number, length: number, direction: number) => {
      clear(x, y - 7, length, 14)
      line(x, y, x, y + direction * length, 3)
      context.lineWidth = 0.8
      context.beginPath()
      context.arc(x, y, length, direction > 0 ? 0 : -Math.PI / 2, direction > 0 ? Math.PI / 2 : 0)
      context.stroke()
    }
    const verticalDoor = (x: number, y: number, length: number, direction: number) => {
      clear(x - 7, y, 14, length)
      line(x, y, x + direction * length, y, 3)
      context.lineWidth = 0.8
      context.beginPath()
      context.arc(x, y, length, direction > 0 ? 0 : Math.PI / 2, direction > 0 ? Math.PI / 2 : Math.PI)
      context.stroke()
    }
    horizontalDoor(300, 360, 50, -1)
    horizontalDoor(480, 360, 50, -1)
    horizontalDoor(635, 360, 45, -1)
    horizontalDoor(760, 360, 50, -1)
    horizontalDoor(300, 540, 55, 1)
    verticalDoor(560, 575, 55, 1)
    horizontalDoor(440, 760, 70, -1)
    verticalDoor(370, 385, 55, -1)

    const bed = (x: number, y: number, width: number, height: number) => {
      rectangle(x, y, width, height, 1.4)
      rectangle(x + 8, y + 8, width / 2 - 12, 24)
      rectangle(x + width / 2 + 4, y + 8, width / 2 - 12, 24)
      line(x, y + 42, x + width, y + 42)
      line(x + width, y + 42, x + width - 30, y + 70)
      rectangle(x - 26, y, 22, 22)
      rectangle(x + width + 4, y, 22, 22)
    }
    bed(208, 158, 90, 110)
    bed(425, 158, 80, 105)
    bed(775, 158, 75, 105)
    bed(206, 380, 85, 100)
    rectangle(330, 450, 30, 80, 1.2)
    ;[470, 490, 510].forEach((y) => line(330, y, 360, y))
    rectangle(580, 160, 120, 45, 1.4)
    circle(610, 182, 14)
    circle(670, 182, 14)
    rectangle(585, 240, 30, 18)
    circle(600, 278, 16, 1.4)
    rectangle(650, 285, 55, 62)
    line(650, 285, 705, 347)
    line(705, 285, 650, 347)
    rectangle(160, 720, 150, 26, 1.4)
    rectangle(160, 620, 26, 100, 1.4)
    ;[200, 240, 280].forEach((x) => rectangle(x - 16, 718, 32, 28, 0.7))
    rectangle(215, 645, 70, 42, 1.2)
    rectangle(400, 625, 110, 60, 1.6)
    ;[415, 455, 495].forEach((x) => {
      circle(x, 608, 13)
      circle(x, 702, 13)
    })
    rectangle(575, 718, 295, 30, 1.4)
    rectangle(840, 570, 30, 148, 1.4)
    ;[600, 622].forEach((x) => [726, 740].forEach((y) => circle(x, y, 7)))
    rectangle(700, 723, 45, 20)
    rectangle(660, 635, 120, 40, 1.6)
    ;[680, 720, 760].forEach((x) => circle(x, 614, 11))
    rectangle(400, 385, 140, 80, 1.4)
    for (let x = 414; x < 540; x += 14) line(x, 385, x, 465)
    line(408, 425, 525, 425, 1.5)
    line(525, 425, 512, 418, 1.5)
    line(525, 425, 512, 432, 1.5)
    text('SUBE', 470, 480, 11)
    rectangle(640, 400, 150, 70, 1.4)
    ;[665, 715, 765].forEach((x) => rectangle(x - 18, 478, 36, 22))
    circle(850, 500, 20)
    circle(850, 500, 12)

    const rooms: [string, number, number, string][] = [
      ['HABITACIÓN 1', 225, 315, '13.20'], ['HABITACIÓN 2', 465, 295, '10.64'],
      ['BAÑO', 605, 320, '7.04'], ['HABITACIÓN 3', 803, 295, '8.96'],
      ['HABITACIÓN 4', 235, 510, '12.60'], ['HALL', 480, 510, '15.20'],
      ['ESTUDIO', 715, 435, '18.00'], ['SALA', 255, 590, '21.00'],
      ['COMEDOR', 375, 728, '16.40'], ['COCINA', 720, 580, '14.40'],
    ]
    rooms.forEach(([name, x, y, area]) => {
      text(name, x, y, 13, 'bold')
      text(`${area} m²`, x, y + 15, 10)
    })

    circle(945, 210, 26, 1.5)
    context.beginPath()
    context.moveTo(945, 180)
    context.lineTo(957, 224)
    context.lineTo(945, 213)
    context.lineTo(933, 224)
    context.fill()
    text('N', 945, 162, 18, 'bold')
    line(28, 815, 996, 815, 2)
    ;[560, 780].forEach((x) => line(x, 815, x, 996, 1.5))
    ;[875, 935].forEach((y) => line(560, y, 996, y))
    text('PLANTA ARQUITECTÓNICA', 294, 872, 36, 'bold')
    text('VIVIENDA UNIFAMILIAR · NIVEL 1', 294, 915, 18)
    for (let index = 0; index < 5; index += 1) {
      if (index % 2 === 0) context.fillRect(194 + index * 40, 950, 40, 9)
      rectangle(194 + index * 40, 950, 40, 9)
    }
    text('ESCALA 1:50', 294, 978, 13)
    text('PROYECTO', 670, 832, 11)
    text('CASA CAMPESTRE', 670, 856, 19, 'bold')
    text('CONTIENE', 670, 892, 11)
    text('Planta, ejes y cotas', 670, 914, 15)
    text('FECHA: 2026', 670, 966, 14)
    text('PLANO', 888, 832, 11)
    text('A-01', 888, 904, 56, 'bold')

    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    return map
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}
