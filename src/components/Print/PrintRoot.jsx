import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { PORTFOLIO } from '../../data/portfolioData'
import usePrint from '../../hooks/usePrint'
import PrintPages from './PrintPages'
import './print.css'

// The document that actually comes out of the printer.
// It lives in its own spot in the page (outside the desktop), is invisible on screen,
// and is the ONLY thing shown when printing (see print.css).
// That also means the browser's own Ctrl+P prints the portfolio, never the desktop.
export default function PrintRoot() {
  const { pages, paper } = usePrint()

  const [container] = useState(() => {
    const element = document.createElement('div')
    element.id = 'print-root'
    return element
  })
  useEffect(() => {
    document.body.appendChild(container)
    return () => container.remove()
  }, [container])

  return createPortal(
    <div className="pf-doc">
      {/* The paper size must be written into the page's print rules. */}
      <style>{`@page { size: ${paper.cssSize}; margin: 0; }`}</style>
      <PrintPages pages={pages} paper={paper} ownerName={PORTFOLIO.owner.name} />
    </div>,
    container,
  )
}