import { lazy, Suspense, useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight } from 'lucide-react'

const Scene = lazy(() => import('./Three/Scene').then((module) => ({ default: module.Scene })))

gsap.registerPlugin(ScrollTrigger)

export function ScrollCanvas() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const progress = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0,
  )

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      return
    }

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress
      },
    })
    return () => trigger.kill()
  }, [])

  const moveBackgroundGrid = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
    const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1
    event.currentTarget.style.setProperty('--mesh-x', `${-x * 14}px`)
    event.currentTarget.style.setProperty('--mesh-y', `${-y * 10}px`)
  }

  const resetBackgroundGrid = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--mesh-x', '0px')
    event.currentTarget.style.setProperty('--mesh-y', '0px')
  }

  return (
    <section className="hero-scroll" ref={sectionRef} aria-label="Plotter interactivo PRINTERCAD">
      <div
        className="hero-sticky"
        onPointerMove={moveBackgroundGrid}
        onPointerLeave={resetBackgroundGrid}
      >
        <div className="hero-copy">
          <h1>Impresión de gran formato.<br /><span>Precisión en cada línea.</span></h1>
          <p className="hero-description">
            Planos e ideas impresos con precisión para arquitectura, ingeniería y diseño.
          </p>
          <a className="button button-primary" href="#servicios">
            Conoce nuestros servicios <ArrowRight size={17} />
          </a>
        </div>

        <div className="canvas-shell">
          <Suspense fallback={<div className="canvas-fallback" aria-label="Preparando el modelo 3D"><span /></div>}>
            <Scene progress={progress} />
          </Suspense>
        </div>
        <div className="scroll-cue" aria-hidden="true">
          <span>Desliza para ver la impresión</span>
          <ArrowDown size={16} />
        </div>
      </div>
    </section>
  )
}
