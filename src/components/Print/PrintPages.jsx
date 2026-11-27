import { PAGE_MARGINS_MM } from '../../utils/printLayout'

// Draws the pages: fixed-size sheets of paper, each with its blocks and a footer
// with the page number. The preview and the real printout use this same component,
// so what you see is what you print.
//   pages   a list of pages, each a list of blocks (from PrintProvider)
//   paper   one of PAPER_SIZES
export default function PrintPages({ pages, paper, ownerName }) {
  return (
    <>
      {pages.map((page, pageIndex) => (
        <section
          key={pageIndex}
          className="pf-page"
          aria-label={`Page ${pageIndex + 1} of ${pages.length}`}
          style={{
            width: `${paper.widthMm}mm`,
            // A hair shorter than the sheet, so rounding can never push an extra blank page.
            height: `${paper.heightMm - 0.5}mm`,
            '--pf-top': `${PAGE_MARGINS_MM.top}mm`,
            '--pf-side': `${PAGE_MARGINS_MM.side}mm`,
            '--pf-bottom': `${PAGE_MARGINS_MM.bottom}mm`,
          }}
        >
          {page.map((block) => (
            <div key={block.key} className="pf-block">
              {block.node}
            </div>
          ))}
          <footer className="pf-footer">
            <span>{ownerName}</span>
            <span>
              Page {pageIndex + 1} of {pages.length}
            </span>
          </footer>
        </section>
      ))}
    </>
  )
}