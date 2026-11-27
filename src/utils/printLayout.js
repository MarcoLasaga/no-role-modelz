import { PORTFOLIO } from '../data/portfolioData'
import { PROJECTS } from '../data/projectsData'

// The rules for the printable portfolio: paper sizes, margins, and which sections exist.

export const PX_PER_MM = 96 / 25.4 // browsers measure at 96 pixels per inch

export const PAPER_SIZES = {
  a4: { id: 'a4', label: 'A4', cssSize: 'A4', widthMm: 210, heightMm: 297 },
  letter: { id: 'letter', label: 'Letter (short bond)', cssSize: 'letter', widthMm: 215.9, heightMm: 279.4 },
}

// Margins inside each page, in millimeters. "bottom" includes the room for the page-number footer.
export const PAGE_MARGINS_MM = { top: 15, side: 17, bottom: 24 }

// The checkboxes in the Print Portfolio app. The header (your name) is always printed.
export const PRINT_SECTIONS = [
  { id: 'photo', label: 'Profile photo' },
  { id: 'intro', label: 'Introduction' },
  { id: 'education', label: 'Education' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'interests', label: 'Interests' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact and links' },
]

export const DEFAULT_PRINT_OPTIONS = {
  sections: {
    photo: true,
    intro: true,
    education: true,
    experience: true,
    skills: true,
    interests: false,
    projects: true,
    contact: true,
  },
  projectIds: null, // null = every project marked includeInPrint in projectsData.js
  showScreenshots: false,
  paper: 'a4',
}

// Fills in anything missing from saved options (helps when options are added later).
export function resolveOptions(stored) {
  return {
    ...DEFAULT_PRINT_OPTIONS,
    ...stored,
    sections: { ...DEFAULT_PRINT_OPTIONS.sections, ...stored?.sections },
  }
}

export function getDefaultProjectIds() {
  return PROJECTS.filter((project) => project.includeInPrint !== false).map((project) => project.id)
}

// The projects that will be printed, in the same order as projectsData.js.
export function getSelectedProjects(options) {
  const ids = options.projectIds ?? getDefaultProjectIds()
  return PROJECTS.filter((project) => ids.includes(project.id))
}

// The printable area inside a page, in millimeters.
export function getContentSize(paper) {
  return {
    widthMm: paper.widthMm - PAGE_MARGINS_MM.side * 2,
    heightMm: paper.heightMm - PAGE_MARGINS_MM.top - PAGE_MARGINS_MM.bottom,
  }
}

const hasItems = (list) => Array.isArray(list) && list.length > 0

// Which sections actually have information. A section without any is never printed,
// even if its box is ticked, so nothing is invented.
export function getAvailability() {
  const { owner, about, contact } = PORTFOLIO
  return {
    photo: Boolean(owner.photo),
    intro: hasItems(about.intro) || Boolean(about.background),
    education: hasItems(about.education),
    experience: hasItems(about.experience),
    skills: hasItems(about.skills),
    interests: hasItems(about.interests),
    projects: hasItems(PROJECTS),
    contact: Boolean(contact.email?.address) || hasItems(contact.links),
  }
}

// Places content blocks onto pages, in order, never splitting a block across two pages.
//   blocks         the pieces of content
//   heights        each block's measured height in pixels (including the space under it)
//   pageHeightPx   how much room a page has
export function packBlocks(blocks, heights, pageHeightPx) {
  if (blocks.length === 0) return []

  const pages = [[]]
  let used = 0
  blocks.forEach((block, index) => {
    const height = heights[index]
    const currentPage = pages[pages.length - 1]
    if (currentPage.length > 0 && used + height > pageHeightPx) {
      pages.push([])
      used = 0
    }
    pages[pages.length - 1].push(block)
    used += height
  })
  return pages
}