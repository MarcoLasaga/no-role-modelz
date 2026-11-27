import { AppWindow, Boxes, Calculator, Gamepad2, Globe, LayoutGrid, Shirt } from 'lucide-react'

// The folders in the Projects sidebar. "all" is special: it shows every project.
export const PROJECT_CATEGORIES = [
  { id: 'all', name: 'All Projects', icon: LayoutGrid },
  { id: 'websites', name: 'Websites', icon: Globe },
  { id: 'web-apps', name: 'Web Applications', icon: AppWindow },
  { id: 'other', name: 'Other Projects', icon: Boxes },
]

// YOUR PROJECTS. For each one:
//   category       'websites', 'web-apps' or 'other'
//   role           what you did on it
//   status         'Completed', 'In progress' or 'Concept'
//   thumbnail      null for now. After you put a screenshot in public/images/, set its path,
//                  for example 'images/stylesense.png'. Until then a plain tile with the
//                  project's initials is shown.
//   liveUrl        full web address, or null (the "View live project" button is then hidden)
//   githubUrl      full web address, or null (the "View source code" button is then hidden)
//   icon           a small icon used in lists (any icon from lucide-react)
//   includeInPrint true to include it in the printable portfolio
//   isNew          optional: true announces it once with a "New project available" notification
export const PROJECTS = [
  {
    id: 'stylesense',
    name: 'Stylesense',
    category: 'web-apps',
    description:
      'Our thesis project: an outfit recommender for fashion enthusiasts. It works from the clothes in your closet and suggests outfits.',
    role: 'Fullstack and Project Manager',
    technologies: ['React', 'TypeScript'],
    status: 'In progress',
    thumbnail: null,
    liveUrl: null,
    githubUrl: 'https://github.com/MarcoLasaga/destini---shadow-to-star',
    icon: Shirt,
    includeInPrint: true,
  },
  {
    id: 'automata-final-project',
    name: 'Automata Final Project',
    category: 'web-apps',
    description: 'Final project for Automata: an algorithmic calculator.',
    role: 'Fullstack',
    technologies: ['React'],
    status: 'Completed',
    thumbnail: null,
    liveUrl: 'https://automata-sheloh-dynasty.vercel.app/',
    githubUrl: 'https://github.com/MarcoLasaga/Final-Project-Automata',
    icon: Calculator,
    includeInPrint: true,
  },
  {
    id: 'taya',
    name: 'Taya',
    category: 'other',
    description:
      'A game about a son in a family who starts out happy and dies at the end, much like That Dragon, Cancer.',
    role: 'Fullstack',
    technologies: ['C#'],
    status: 'Completed',
    thumbnail: null,
    liveUrl: null,
    githubUrl: 'https://github.com/MarcoLasaga/Taya',
    icon: Gamepad2,
    includeInPrint: true,
  },
  {
    id: 'egov-landing-page',
    name: 'Egov Landing Page',
    category: 'websites',
    description: 'Landing page for our entry in the eGov hackathon.',
    role: 'Frontend',
    technologies: ['React', 'TypeScript'],
    status: 'Completed',
    thumbnail: null,
    liveUrl: 'https://egovlandingpage-three.vercel.app/',
    githubUrl: 'https://github.com/StDevRhenz/egovlandingpage',
    icon: Globe,
    includeInPrint: true,
  },
]