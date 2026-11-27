import { PROJECTS } from './projectsData'

// The simulated file system shown in the Files app.
// Nothing here touches the visitor's real files.
//
// A node is either:
//   folder: { id, name, kind: 'folder', children: [...] }
//   file:   { id, name, kind: 'file', fileType: 'text' | 'image' | 'project', ... }
//
// text files    -> content: 'the text'
// image files   -> src: 'images/photo.jpg' (a real image you put in public/images/)
//                  and optionally caption: 'what it shows'
// project files -> projectId (links to an entry in projectsData.js)
//
// To show a picture or a download, add a file entry inside the Pictures or Downloads folder below.
// Empty folders show a clean "This folder is empty" message.
export const FILE_SYSTEM = {
  id: 'home',
  name: 'Home',
  kind: 'folder',
  children: [
    {
      id: 'documents',
      name: 'Documents',
      kind: 'folder',
      children: [
        {
          id: 'about-this-portfolio',
          name: 'about-this-portfolio.md',
          kind: 'file',
          fileType: 'text',
          content: [
            '# About this portfolio',
            '',
            'This site is a simulated desktop. The windows, dock, files and apps are',
            'all built with React, Vite, Tailwind CSS, Lucide icons and Framer Motion.',
            '',
            'Nothing here touches your real files. Notes and settings are saved only in',
            "this browser's local storage.",
          ].join('\n'),
        },
        {
          id: 'getting-started',
          name: 'getting-started.txt',
          kind: 'file',
          fileType: 'text',
          content: [
            'Things to try:',
            '',
            '- Drag a window by its title bar, and resize it from any edge.',
            '- Right-click the desktop to change the wallpaper.',
            "- Open the Terminal and type 'help'.",
            '- Write something in Notes. It saves automatically.',
          ].join('\n'),
        },
      ],
    },
    {
      id: 'projects',
      name: 'Projects',
      kind: 'folder',
      // Built from projectsData.js so the two never get out of sync.
      children: PROJECTS.map((project) => ({
        id: `project-${project.id}`,
        name: project.name,
        kind: 'file',
        fileType: 'project',
        projectId: project.id,
      })),
    },
    { id: 'pictures', name: 'Pictures', kind: 'folder', children: [] },
    { id: 'downloads', name: 'Downloads', kind: 'folder', children: [] },
  ],
}