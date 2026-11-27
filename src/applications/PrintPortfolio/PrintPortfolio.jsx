import { useRef } from 'react'
import { Printer } from 'lucide-react'
import PrintPages from '../../components/Print/PrintPages'
import { PORTFOLIO } from '../../data/portfolioData'
import { PROJECTS } from '../../data/projectsData'
import useElementWidth from '../../hooks/useElementWidth'
import usePrint from '../../hooks/usePrint'
import { PAPER_SIZES, PRINT_SECTIONS, PX_PER_MM } from '../../utils/printLayout'

// The Print Portfolio app: choose what to include on the left, check the preview on the right,
// then press the button. The preview shows the same pages that will come out of the printer.
export default function PrintPortfolio() {
  const {
    options,
    availability,
    selectedProjectIds,
    pages,
    paper,
    toggleSection,
    toggleProject,
    setShowScreenshots,
    setPaper,
  } = usePrint()

  const previewRef = useRef(null)
  const previewWidth = useElementWidth(previewRef)

  // Shrink the pages to fit the preview area (never bigger than real size).
  const pageWidthPx = paper.widthMm * PX_PER_MM
  const scale = previewWidth > 0 ? Math.min(1, (previewWidth - 32) / pageWidthPx) : 0.5

  const hasScreenshots = PROJECTS.some((project) => project.thumbnail)

  return (
    <div className="@container flex h-full flex-col @2xl:flex-row">
      {/* Choices */}
      <aside className="max-h-72 w-full shrink-0 overflow-y-auto border-b border-line p-4 @2xl:max-h-none @2xl:w-72 @2xl:border-b-0 @2xl:border-r">
        <h1 className="text-sm font-medium">Print Portfolio</h1>
        <p className="mt-1 text-xs text-ink-muted">
          A clean document for paper or PDF, made from your information. It is not a copy of the desktop.
        </p>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Include</legend>
          <div className="mt-2 space-y-0.5">
            {PRINT_SECTIONS.map((section) => {
              const isAvailable = availability[section.id]
              return (
                <div key={section.id}>
                  <label className={`flex items-start gap-2 py-1 text-sm ${isAvailable ? '' : 'opacity-50'}`}>
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 accent-ink"
                      checked={isAvailable && options.sections[section.id]}
                      disabled={!isAvailable}
                      onChange={() => toggleSection(section.id)}
                    />
                    <span>
                      {section.label}
                      {!isAvailable && <span className="block text-xs text-ink-muted">Nothing provided yet</span>}
                    </span>
                  </label>

                  {/* Which projects */}
                  {section.id === 'projects' && isAvailable && options.sections.projects && (
                    <div className="mb-1 ml-6 space-y-0.5 border-l border-line pl-3">
                      {PROJECTS.map((project) => (
                        <label key={project.id} className="flex items-start gap-2 py-0.5 text-sm">
                          <input
                            type="checkbox"
                            className="mt-0.5 size-4 accent-ink"
                            checked={selectedProjectIds.includes(project.id)}
                            onChange={() => toggleProject(project.id)}
                          />
                          <span>{project.name}</span>
                        </label>
                      ))}
                      <label className={`flex items-start gap-2 py-0.5 text-sm ${hasScreenshots ? '' : 'opacity-50'}`}>
                        <input
                          type="checkbox"
                          className="mt-0.5 size-4 accent-ink"
                          checked={hasScreenshots && options.showScreenshots}
                          disabled={!hasScreenshots}
                          onChange={(event) => setShowScreenshots(event.target.checked)}
                        />
                        <span>
                          Include screenshots
                          {!hasScreenshots && (
                            <span className="block text-xs text-ink-muted">No screenshots added yet</span>
                          )}
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Paper size</legend>
          <div className="mt-2 space-y-0.5">
            {Object.values(PAPER_SIZES).map((size) => (
              <label key={size.id} className="flex items-center gap-2 py-1 text-sm">
                <input
                  type="radio"
                  name="paper-size"
                  className="size-4 accent-ink"
                  checked={paper.id === size.id}
                  onChange={() => setPaper(size.id)}
                />
                {size.label}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={pages.length === 0}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-control bg-ink px-3 py-2.5 text-sm text-desktop transition-opacity disabled:opacity-40"
        >
          <Printer size={16} aria-hidden="true" />
          Print or save as PDF
        </button>
        <p className="mt-3 text-xs text-ink-muted">
          In the print dialog, choose "Save as PDF" as the destination to make a file. Page numbers are part
          of the document, so you can leave your browser's own headers and footers off.
        </p>
      </aside>

      {/* Preview */}
      <section
        aria-label="Print preview"
        ref={previewRef}
        className="min-h-0 min-w-0 flex-1 overflow-auto bg-desktop p-4"
      >
        <p className="mb-3 text-center text-xs text-ink-muted">
          Preview, {pages.length} {pages.length === 1 ? 'page' : 'pages'}, {paper.label}
        </p>
        <div className="pf-doc pf-preview flex flex-col items-center gap-4" style={{ zoom: scale }}>
          <PrintPages pages={pages} paper={paper} ownerName={PORTFOLIO.owner.name} />
        </div>
      </section>
    </div>
  )
}