import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PrintContext } from './PrintContext'
import buildPrintBlocks from '../components/Print/buildPrintBlocks'
import { PORTFOLIO } from '../data/portfolioData'
import useLocalStorage from '../hooks/useLocalStorage'
import {
  DEFAULT_PRINT_OPTIONS,
  PAPER_SIZES,
  PX_PER_MM,
  getAvailability,
  getContentSize,
  getDefaultProjectIds,
  packBlocks,
  resolveOptions,
} from '../utils/printLayout'
import { STORAGE_KEYS } from '../utils/storageKeys'

const PAGE_SAFETY_PX = 4 // keep a little room at the bottom of every page

// Holds what to print and the finished pages. It works like this:
//   1. your choices (saved in this browser) decide which blocks of content exist;
//   2. a hidden copy measures how tall each block is;
//   3. the blocks are placed onto pages. A block is never split across two pages.
// The Print Portfolio app shows these pages as the preview, and PrintRoot prints them.
export default function PrintProvider({ children }) {
  const [stored, setStored] = useLocalStorage(STORAGE_KEYS.printOptions, DEFAULT_PRINT_OPTIONS)
  const options = useMemo(() => resolveOptions(stored), [stored])
  const paper = PAPER_SIZES[options.paper] ?? PAPER_SIZES.a4
  const contentSize = getContentSize(paper)
  const availability = useMemo(() => getAvailability(), [])

  const blocks = useMemo(() => buildPrintBlocks(options), [options])
  const [pages, setPages] = useState([])
  const measureRef = useRef(null)

  // Measure, then lay out the pages. This waits for the fonts, because text height depends on them.
  useEffect(() => {
    let isCancelled = false

    async function paginate() {
      if (document.fonts?.ready) await document.fonts.ready
      const container = measureRef.current
      if (isCancelled || !container) return

      const heights = Array.from(container.children).map(
        (node) => node.getBoundingClientRect().height + parseFloat(getComputedStyle(node).marginBottom),
      )
      setPages(packBlocks(blocks, heights, contentSize.heightMm * PX_PER_MM - PAGE_SAFETY_PX))
    }

    paginate()
    return () => {
      isCancelled = true
    }
  }, [blocks, contentSize.heightMm])

  // Browsers use the page title as the suggested PDF file name.
  useEffect(() => {
    let previousTitle = document.title
    function handleBeforePrint() {
      previousTitle = document.title
      document.title = `${PORTFOLIO.owner.name} - Portfolio`
    }
    function handleAfterPrint() {
      document.title = previousTitle
    }
    window.addEventListener('beforeprint', handleBeforePrint)
    window.addEventListener('afterprint', handleAfterPrint)
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint)
      window.removeEventListener('afterprint', handleAfterPrint)
    }
  }, [])

  // ----- Changing the choices -----
  const toggleSection = useCallback(
    (sectionId) => {
      setStored((previous) => {
        const current = resolveOptions(previous)
        return { ...current, sections: { ...current.sections, [sectionId]: !current.sections[sectionId] } }
      })
    },
    [setStored],
  )

  const toggleProject = useCallback(
    (projectId) => {
      setStored((previous) => {
        const current = resolveOptions(previous)
        const selected = current.projectIds ?? getDefaultProjectIds()
        const next = selected.includes(projectId)
          ? selected.filter((id) => id !== projectId)
          : [...selected, projectId]
        return { ...current, projectIds: next }
      })
    },
    [setStored],
  )

  const setShowScreenshots = useCallback(
    (value) => setStored((previous) => ({ ...resolveOptions(previous), showScreenshots: value })),
    [setStored],
  )

  const setPaper = useCallback(
    (paperId) => setStored((previous) => ({ ...resolveOptions(previous), paper: paperId })),
    [setStored],
  )

  const value = useMemo(
    () => ({
      options,
      availability,
      selectedProjectIds: options.projectIds ?? getDefaultProjectIds(),
      pages,
      paper,
      toggleSection,
      toggleProject,
      setShowScreenshots,
      setPaper,
    }),
    [options, availability, pages, paper, toggleSection, toggleProject, setShowScreenshots, setPaper],
  )

  return (
    <PrintContext.Provider value={value}>
      {children}
      {/* A hidden copy of the content, used only to measure block heights. */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="pf-doc pf-measure"
        style={{ width: `${contentSize.widthMm}mm` }}
      >
        {blocks.map((block) => (
          <div key={block.key} className="pf-block">
            {block.node}
          </div>
        ))}
      </div>
    </PrintContext.Provider>
  )
}