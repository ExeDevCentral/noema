import { useEffect, useState } from 'react'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleScrollTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <button
      id="backToTopBtn"
      type="button"
      className={`back-to-top-btn${visible ? ' visible' : ''}`}
      aria-label="Volver arriba"
      title="Volver arriba"
      onClick={handleScrollTop}
    >
      <i className="fas fa-arrow-up" aria-hidden="true" />
    </button>
  )
}
