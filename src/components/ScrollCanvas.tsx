import { lazy, Suspense, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight } from 'lucide-react'

const Scene = lazy(() => import('./Three/Scene').then((module) => ({ default: module.Scene })))

gsap.registerPlugin(ScrollTrigger)

export function ScrollCanvas() {
  const sectionRef = useRef<HTMLElement>(null)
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

  return (
    <section className="hero-scroll" ref={sectionRef} aria-label="Plotter interactivo PRINTERCAD">
      <div className="hero-sticky">
        <div className="hero-copy">
          <h1>Impresión de gran formato.<br /><span>Precisión en cada línea.</span></h1>
          <p className="hero-description">
            Planos e ideas impresos con precisión para arquitectura, ingeniería y diseño.
          </p>
          <a className="button button-primary" href="#contacto">
            Cuéntanos qué necesitas <ArrowRight size={17} />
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
