import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Building2,
  ChevronRight,
  Clock3,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Ruler,
  X,
} from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './App.css'
import { ScrollCanvas } from './components/ScrollCanvas'
import { business, services } from './data/business'

gsap.registerPlugin(ScrollTrigger)

const navItems = [
  ['Servicios', 'servicios'],
  ['Formatos', 'formatos'],
  ['Trabajos', 'trabajos'],
  ['Nosotros', 'nosotros'],
] as const

const formatTopics = [
  'Tamaños de impresión',
  'Escalas disponibles',
  'Precios y cotizaciones',
]

const galleryItems = [
  { src: '/gallery/hp-designjet-t250.jpeg', alt: 'Plotter HP DesignJet T250 en PRINTERCAD', caption: 'HP DesignJet T250' },
  { src: '/gallery/printed-plan.jpeg', alt: 'Planos impresos de gran formato', caption: 'Planos impresos' },
  { src: '/gallery/topography-plan.jpeg', alt: 'Plano técnico topográfico impreso', caption: 'Detalle topográfico' },
  { src: '/gallery/epson-plotter.jpeg', alt: 'Equipo Epson de impresión de gran formato', caption: 'Impresión de gran formato' },
]

const experienceItems = [
  { title: 'Casi 20 años', caption: 'acompañando proyectos en Mocoa', Icon: Clock3 },
  { title: 'Planos que se leen', caption: 'arquitectura, ingeniería y topografía', Icon: Building2 },
  { title: 'Te orientamos antes de imprimir', caption: 'formato, escala y preparación del archivo', Icon: MessageCircle },
  { title: 'Medidas y líneas precisas', caption: 'cada detalle importa', Icon: Ruler },
]

const copyrightYear = new Date().getFullYear()

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <a className={`brand ${footer ? 'brand-footer' : ''}`} href="#inicio" aria-label="PRINTERCAD - Inicio">
      <img src="/logo.png" alt="PRINTERCAD" />
    </a>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = 'PRINTERCAD | Impresión de Planos en Mocoa, Putumayo'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 34 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          },
        )
      })
    }, mainRef)

    return () => context.revert()
  }, [])

  const serviceLoop = [...services, ...services]

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Navegación principal">
            {navItems.map(([label, id]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>
          <a className="header-contact" href="#contacto" aria-label="Ir a contacto">
            <Phone size={18} />
          </a>
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" aria-label="Navegación móvil">
            {navItems.map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
                {label}<ChevronRight size={18} />
              </a>
            ))}
            <a href="#contacto" onClick={() => setMenuOpen(false)}>Contacto<ChevronRight size={18} /></a>
          </nav>
        )}
      </header>

      <main ref={mainRef}>
        <div id="inicio">
          <ScrollCanvas />
        </div>

        <section className="section services-section" id="servicios">
          <div className="section-heading reveal">
            <h2>Nuestros servicios</h2>
          </div>
          <div className="service-marquee" aria-label="Servicios PRINTERCAD">
            <div className="service-track">
              {serviceLoop.map(([name, description], index) => (
                <article className="service-card" key={`${name}-${index}`} aria-hidden={index >= services.length}>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section formats-section" id="formatos">
          <div className="formats-content">
            <div className="section-heading formats-heading reveal">
              <h2>Formatos, escalas y precios</h2>
            </div>
            <div className="format-cards">
              {formatTopics.map((topic) => (
                <article className="format-card reveal" key={topic}>
                  <span>Próximamente</span>
                  <h3>{topic}</h3>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section work-section" id="trabajos">
          <div className="section-heading reveal">
            <h2>Precisión en cada impresión.</h2>
          </div>
          <div className="gallery">
            {galleryItems.map((item, index) => (
              <figure className={`gallery-item gallery-item-${index + 1} reveal`} key={item.src}>
                <img src={item.src} alt={item.alt} loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="experience-section" id="nosotros">
          <div className="trust-section">
            <div className="trust-copy reveal">
              <h2>Cerca de 20 años<br />resolviendo contigo.</h2>
              <p>
                Desde Mocoa, acompañamos proyectos de arquitectura, ingeniería y construcción con
                impresión precisa y orientación cercana.
              </p>
              <a className="text-link" href="#contacto">
                Conversemos sobre tu proyecto <ArrowRight size={18} />
              </a>
            </div>
            <div className="trust-list reveal">
              {experienceItems.map(({ title, caption, Icon }) => (
                <div className="trust-item" key={title}>
                  <Icon size={21} aria-hidden="true" />
                  <div><strong>{title}</strong><span>{caption}</span></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section contact-section" id="contacto">
          <div className="contact-copy reveal">
            <h2>Cuéntanos qué necesitas imprimir.</h2>
            <p>Hablemos de tu plano, formato o proyecto. Estamos para ayudarte.</p>
            <a className="button button-primary button-large" href={business.whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle size={19} /> Contactar por WhatsApp
            </a>
          </div>
          <div className="contact-details reveal">
            <div><MapPin size={21} /><div><strong>Ubicación</strong><p>{business.address}<br />{business.city}</p></div></div>
            <div><Phone size={21} /><div><strong>WhatsApp</strong><p>{business.whatsapp}</p></div></div>
            <div><Clock3 size={21} /><div><strong>Horario</strong>{business.hours.map((item) => <p key={item.day}>{item.day}: {item.ranges.join(' · ')}</p>)}</div></div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <Brand footer />
            <p>Impresión de planos y soluciones de gran formato en Mocoa, Putumayo.</p>
          </div>
          <div><strong>Servicios</strong><a href="#servicios">Planos arquitectónicos</a><a href="#servicios">Documentos CAD</a><a href="#servicios">Digitalización</a></div>
          <div><strong>Contacto</strong><a href={business.whatsappUrl} target="_blank" rel="noreferrer">{business.whatsapp}</a><p>{business.address}<br />Mocoa, Putumayo</p></div>
          <div><strong>Horario</strong><p>Lunes a sábado<br />9:00 a. m. – 12:00 p. m.<br />2:00 p. m. – 7:00 p. m.<br />Domingos: cerrado</p></div>
        </div>
        <div className="footer-bottom">
          <span>© {copyrightYear} PRINTERCAD. Todos los derechos reservados.</span>
          <a href="#inicio">Volver arriba</a>
        </div>
      </footer>
    </>
  )
}

export default App
