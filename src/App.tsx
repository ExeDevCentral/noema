import { useEffect, useState } from 'react'
import Navbar, { PageType } from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CraftedBar from './components/CraftedBar'
import BackToTop from './components/BackToTop'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import ErrorBoundary from './components/ErrorBoundary'
import { LanguageProvider } from './context/LanguageContext'
import { useRevealOnScroll } from './hooks/useRevealOnScroll'

const PAGE_TITLES: Record<PageType, string> = {
  inicio: 'NOEMA | Investigación y Estudios · Paraguay',
  'sobre-noema': 'Sobre NOEMA | Investigación y Estudios · Paraguay',
  servicios: 'Servicios de Investigación | NOEMA · Paraguay',
  contacto: 'Contacto | NOEMA — Investigación y Estudios · Paraguay',
}

export default function App() {
  const [activePage, setActivePage] = useState<PageType>('inicio')
  const [preselectedService, setPreselectedService] = useState<string>('')

  useRevealOnScroll()

  // Sync state with URL hash on load & hashchange
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '')
      if (['inicio', 'sobre-noema', 'servicios', 'contacto'].includes(hash)) {
        setActivePage(hash as PageType)
      }
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  // Keep document title synchronized with current view
  useEffect(() => {
    document.title = PAGE_TITLES[activePage]
  }, [activePage])

  const navigateTo = (page: PageType, serviceKey?: string) => {
    if (serviceKey) {
      setPreselectedService(serviceKey)
    }
    setActivePage(page)
    window.location.hash = `#${page}`
    window.scrollTo(0, 0)
  }

  return (
    <ErrorBoundary sectionName="App">
      <LanguageProvider>
        <a href="#main-content" className="skip-to-content">
          Saltar al contenido principal
        </a>

        <div className="ambient-bg" aria-hidden="true">
          <div className="ambient-glow" />
          <div className="ambient-grain" />
          <div className="ambient-particles">
            <span /><span /><span /><span />
            <span /><span /><span /><span />
          </div>
        </div>

        <Navbar activePage={activePage} setActivePage={navigateTo} />

        <main id="main-content" tabIndex={-1} className="main-content-view">
          <ErrorBoundary sectionName={activePage}>
            {activePage === 'inicio' && <Hero onNavigate={navigateTo} />}
            {activePage === 'sobre-noema' && <About onNavigate={navigateTo} />}
            {activePage === 'servicios' && <Services onNavigate={navigateTo} />}
            {activePage === 'contacto' && (
              <Contact
                onNavigate={navigateTo}
                preselectedService={preselectedService}
              />
            )}
          </ErrorBoundary>
        </main>

        <Footer onNavigate={navigateTo} />
        <CraftedBar />
        <BackToTop />
        <FloatingWhatsApp />
      </LanguageProvider>
    </ErrorBoundary>
  )
}
