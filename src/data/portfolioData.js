// YOUR PERSONAL INFORMATION LIVES HERE. Edit this file and every app updates:
// About Me, Contact Me, the Terminal, the Assistant, and (soon) the printable portfolio.
//
// Anything you leave empty ('' or []) is simply not shown, and the app displays a clean
// "nothing here yet" message instead.

export const PORTFOLIO = {
  // The name of the operating system. startupName is shown on the boot screen.
  system: {
    osName: 'MarcOS',
    startupName: 'Marco Lasaga MarcOS',
  },

  owner: {
    name: 'Marco Antonio Lasaga',
    initials: 'ML', // shown in the profile circle when there is no photo
    role: 'Student',
    tagline: 'Frontend and design first, fullstack when the project needs it.',
    location: 'Taguig City',
    // After you put your photo in public/images/, set its path here, for example 'images/me.jpg'.
    // Until then the circle shows your initials.
    photo: null,
  },

  about: {
    intro: [
      "I'm a 4th-year BS Computer Science student at the University of Makati, based in Taguig City.",
      "In 2025 I did freelance software work for clients and technical support during the election. I'm open to internships.",
      'Outside school and client work I play games, take photos, play instruments, and build small apps for fun that I never publish.',
    ],
    background: 'On our thesis project, Stylesense, I work as the fullstack developer and project manager.',
    personalInfo: [
      { label: 'Location', value: 'Taguig City' },
      { label: 'Languages', value: 'Filipino, English' },
      { label: 'Availability', value: 'Open to internships' },
    ],
    education: [
      {
        program: 'BS Computer Science',
        school: 'University of Makati',
        years: '4th year',
      },
    ],
    experience: [
      {
        role: 'DESO Technical Support',
        where: 'Bel-Air, Makati',
        dates: '2025 election',
        description: "Mostly troubleshooting, and helped transfer the votes to the system's main database.",
      },
      {
        role: 'Freelance Software Engineer',
        where: 'Work from home',
        dates: '2025',
        description: "Built applications, websites, and whatever else clients needed.",
      },
    ],
    skills: [
      { group: 'Focus', items: ['Frontend development', 'UI design', 'Fullstack development'] },
      { group: 'Languages and frameworks', items: ['React', 'TypeScript', 'C#'] },
      { group: 'Tools', items: ['Git and GitHub', 'Vercel'] },
      { group: 'Other', items: ['Project management'] },
    ],
    interests: [
      'Gaming',
      'Making small apps for fun (not published)',
      'Photography',
      'Learning new things',
      'Music and playing instruments',
    ],
  },

  contact: {
    message: "I'm open to internships. Feel free to email me or reach out on LinkedIn.",
    email: { address: 'marcoantoniolasaga@gmail.com' },
    links: [
      { id: 'github', label: 'GitHub', url: 'https://github.com/MarcoLasaga' },
      { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/marco-antonio-lasaga-0b2641431' },
    ],
  },
}