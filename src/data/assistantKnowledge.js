// EVERYTHING THE ASSISTANT SAYS AND RECOGNIZES LIVES HERE.
// The assistant is a simple built-in guide, not a live AI. It matches the words a visitor
// types against the lists below, then answers with the templates you write.
//
// Templates can contain {tokens}. They are filled in automatically from portfolioData.js
// and projectsData.js, so you rarely need to retype your own information:
//   {name} {role} {tagline} {location} {intro} {background} {email}
//   {linksList} {skillsList} {educationList} {availability}
//   {projectCount} {projectList} {firstProject} {technologies} {firstTech}
//   {appList} {openApps}
// Inside a reply, "\n" starts a new line.

// ---------- Basic lines ----------
export const ASSISTANT_PROFILE = {
  name: 'Portfolio Assistant',
  welcome:
    "Hi! I'm the Portfolio Assistant, a simple built-in guide. I'm not a live AI: I look up answers in the information stored on this site. Ask me about {name}'s projects, skills, education or contact details, or tell me to open an app.",
  fallback:
    "I'm not sure about that yet, but you can explore the desktop or check out the Projects application!",
  errorMessage: 'Something went wrong on my side. Please try asking again.',
  noOfferedApp: 'Great! What would you like to know or open?',
  declined: "No problem! I'm here whenever you need me.",
  nothingToOpen: 'Tell me what you would like to open, for example "open the terminal".',
  noMore: "That's all I have on that for now. Try one of the suggestions below.",
  selfOpen: "You're already talking to me! What would you like to know?",
  // The buttons shown under the welcome message. Each one is a real question the assistant understands.
  suggestedQuestions: [
    'Tell me about the owner',
    'Show me your projects',
    'What skills do you have?',
    'How can I contact you?',
    'What games are available?',
    'Open the terminal',
  ],
}

// ---------- Opening apps ----------
// Phrases that mean "open something". Combined with an app name from APP_ALIASES below.
export const OPEN_VERBS = [
  'open', 'launch', 'show me', 'show', 'start', 'run', 'go to', 'take me to', 'bring up',
  'pull up', 'let me see', 'can i see', 'i want to see', 'view', 'visit', 'check out',
  'look at', 'play',
]

// The words that point to each app. When several match, the longest one wins.
export const APP_ALIASES = {
  about: ['about me', 'about', 'bio', 'background', 'education', 'skills', 'who you are'],
  projects: ['projects', 'project', 'your work', 'case studies'],
  contact: ['contact me', 'contact', 'email', 'social', 'socials'],
  files: ['files', 'file explorer', 'file manager', 'finder', 'folders', 'documents', 'pictures', 'downloads'],
  notes: ['notes', 'note', 'notepad'],
  terminal: ['terminal', 'console', 'command line', 'shell'],
  music: ['music player', 'music', 'songs', 'playlist'],
  calculator: ['calculator', 'calc'],
  calendar: ['calendar', 'events'],
  games: ['games', 'game', 'arcade', 'snake', 'tic tac toe', 'memory match', 'reaction test', 'rock paper scissors'],
  settings: ['settings', 'preferences', 'options', 'system settings'],
  trash: ['trash', 'recycle bin', 'bin'],
  assistant: ['assistant', 'chatbot', 'chat'],
}

// Messages that start with these words are treated as questions, not commands.
// ("What games can I play?" lists games. It does not open them.)
export const INFO_QUESTION_STARTERS = [
  'what', 'whats', 'which', 'who', 'whos', 'why', 'how', 'hows', 'where', 'wheres', 'when',
]

export const NAVIGATION_REPLIES = {
  opening: [
    'Of course! Opening the {app} application.',
    'Sure thing! Opening {app} now.',
    'On it! Opening the {app} application.',
  ],
  alreadyOpen: ['{app} is already open, so I brought it to the front.'],
}

// ---------- Short replies that depend on the conversation ----------
export const OPEN_IT_PHRASES = [
  'open it', 'open that', 'open this', 'show it', 'show me', 'show me that', 'take me there', 'go there',
]
export const YES_PHRASES = [
  'yes', 'yes please', 'yeah', 'yep', 'sure', 'ok', 'okay', 'please do', 'do it', 'go ahead', 'sounds good',
]
export const NO_PHRASES = ['no', 'nope', 'no thanks', 'not now', 'maybe later']
export const MORE_PHRASES = [
  'more', 'tell me more', 'more info', 'more details', 'what else', 'go on', 'continue', 'elaborate',
]

// What the assistant adds when asked for "more", by the topic (intent id) it was just talking about.
export const MORE_INFO = {
  about_owner: 'A little more about {name}: {background} The full story is in the About Me app.',
  education: 'The About Me app has an Education tab with all the details.',
  skills: 'Skills also show up in the projects. Ask me which technologies are used.',
  technologies: 'Ask about one technology, for example "{firstTech}", and I will tell you which projects use it.',
  projects: 'Ask about a specific project, like "{firstProject}", for its description, status and technologies.',
  project_detail: 'Want the whole list? Ask me to show the projects and I will open the Projects app.',
  contact: 'The Contact Me app has a button that copies the email address for you.',
  games: 'High scores are saved in this browser, so you can come back and beat them.',
}

// ---------- Specific projects and technologies ----------
export const PROJECT_REPLY = '{projectName} ({status}). {description}\nBuilt with: {projectTech}.{projectLinks}'
export const TECHNOLOGY_REPLY = '{tech} is used in:\n{matchList}'

// ---------- Synonyms ----------
// Different words that mean the same thing. Single words only; plurals are handled automatically.
// Format: canonicalWord: [other words that should count as it].
export const SYNONYMS = {
  hello: ['hi', 'hey', 'howdy', 'greetings', 'hiya', 'yo', 'sup'],
  thanks: ['thank', 'thx', 'cheers', 'appreciate', 'grateful'],
  bye: ['goodbye', 'later', 'farewell', 'cya', 'goodnight'],
  skill: ['ability', 'abilities', 'expertise', 'strength', 'talent', 'proficiency'],
  tech: ['technology', 'technologies', 'stack', 'tool', 'framework', 'library'],
  education: ['school', 'university', 'college', 'degree', 'study', 'studied', 'schooling', 'academic', 'course'],
  contact: ['email', 'mail', 'reach', 'message', 'linkedin', 'github', 'social', 'socials'],
  project: ['work', 'creation', 'build'],
  owner: ['creator', 'author', 'developer', 'designer', 'builder', 'maker'],
  game: ['gaming', 'arcade', 'minigame'],
  app: ['application'],
  navigate: ['navigation'],
  theme: ['appearance', 'wallpaper'],
}

// ---------- Topics (intents) ----------
// id        -> a unique name
// keywords  -> single words (plurals and synonyms are matched automatically). 2 points each.
// phrases   -> word groups that must appear together. 4 points each.
// priority  -> breaks ties between topics with equal scores (higher wins)
// replies   -> one or more answers; one is picked at random
// followUps -> buttons shown after the answer (each should be a question the assistant understands)
// appId     -> the app related to this topic ("open it" opens this)
// offers    -> true if the reply asks "want me to open it?" so a later "yes" opens the app
export const INTENTS = [
  {
    id: 'greeting',
    keywords: ['hello'],
    phrases: ['good morning', 'good afternoon', 'good evening', 'whats up'],
    replies: [
      "Hi there! I'm the built-in guide for {name}'s portfolio. Ask me about projects, skills, education, or how to find your way around.",
      "Hello! Welcome to {name}'s desktop. What would you like to explore?",
    ],
  },
  {
    id: 'how_are_you',
    phrases: ['how are you', 'how are you doing', 'hows it going', 'how is it going'],
    replies: ["Doing well, thanks for asking! I'm a simple built-in guide, so I'm always ready to help."],
  },
  {
    id: 'about_assistant',
    phrases: [
      'who are you', 'what are you', 'are you real', 'are you ai', 'are you a bot', 'are you a robot',
      'are you chatgpt', 'are you human', 'are you alive', 'how do you work',
    ],
    replies: [
      "I'm the Portfolio Assistant, a simple built-in guide. I'm not a live AI. I match your words against information stored on this site, so I can answer questions about {name}'s portfolio and open apps for you.",
    ],
  },
  {
    id: 'capabilities',
    phrases: ['what can you do', 'what can i ask', 'what do you know', 'help me'],
    keywords: ['help'],
    priority: -1,
    replies: [
      "I can tell you about {name}: background, education, skills, projects and contact details. I can also open apps ('open the terminal') and explain how this desktop works.",
    ],
    followUps: ['Tell me about the owner', 'Show me your projects', 'How do I use this desktop?', 'What apps are on this desktop?'],
  },
  {
    id: 'about_owner',
    keywords: ['owner'],
    phrases: [
      'about the owner', 'about yourself', 'tell me about you', 'who made this', 'who built this',
      'who created this', 'who owns this', 'who is behind',
    ],
    priority: 1,
    appId: 'about',
    offers: true,
    replies: [
      '{name} is {role}. {tagline}\nBased in {location}. Want me to open the About Me app?',
      "Here's the short version: {name}, {role}. {tagline} The About Me app has the full story. Want me to open it?",
    ],
    followUps: ['What is the education background?', 'What skills do you have?', 'Is the owner available for work?', 'Open the About Me app'],
  },
  {
    id: 'location',
    phrases: ['where are you from', 'where do you live', 'where are you based', 'where is the owner based'],
    replies: ['{name} is based in {location}.'],
  },
  {
    id: 'education',
    keywords: ['education'],
    phrases: ['academic background'],
    appId: 'about',
    offers: true,
    replies: ['Education:\n{educationList}\nThe About Me app has an Education tab. Want me to open it?'],
    followUps: ['What skills do you have?', 'Show me your projects', 'Open the About Me app'],
  },
  {
    id: 'skills',
    keywords: ['skill'],
    appId: 'about',
    offers: true,
    replies: ["Here's what {name} works with:\n{skillsList}\nWant me to open the About Me app?"],
    followUps: ['What technologies are used?', 'Show me your projects', 'Open the About Me app'],
  },
  {
    id: 'technologies',
    keywords: ['tech'],
    phrases: ['built with', 'what languages', 'programming languages', 'tech stack'],
    appId: 'projects',
    replies: ['Across the projects, these technologies are used: {technologies}.'],
    followUps: ['Show me your projects', 'What skills do you have?'],
  },
  {
    id: 'projects',
    keywords: ['project'],
    phrases: ['what have you built', 'what have you made', 'what did you build', 'what do you build'],
    appId: 'projects',
    offers: true,
    replies: ['{name} has {projectCount} projects in the portfolio:\n{projectList}\nWant me to open the Projects app?'],
    followUps: ['What technologies are used?', 'Open the Projects app', 'How can I contact you?'],
  },
  {
    id: 'hire',
    phrases: [
      'are you available', 'is the owner available', 'available for work', 'available for hire', 'open to work',
      'looking for work', 'hire you', 'hire the owner', 'freelance',
    ],
    appId: 'contact',
    offers: true,
    priority: 2,
    replies: ['Availability: {availability}. The best way to reach out is the Contact Me app. Want me to open it?'],
  },
  {
    id: 'contact',
    keywords: ['contact'],
    phrases: ['get in touch', 'reach out', 'how can i reach', 'email address', 'social media'],
    appId: 'contact',
    offers: true,
    replies: ['You can reach {name} at {email}.\nElsewhere:\n{linksList}\nWant me to open the Contact Me app?'],
    followUps: ['Open the Contact Me app', 'Show me your projects', 'Tell me about the owner'],
  },
  {
    id: 'games',
    keywords: ['game'],
    phrases: ['what games', 'mini games'],
    appId: 'games',
    offers: true,
    replies: [
      'The Games app has five mini-games: Snake, Tic-Tac-Toe, Memory Match, a Reaction Time Test, and Rock Paper Scissors. High scores are saved in this browser. Want me to open it?',
    ],
    followUps: ['Open the Games app', 'What apps are on this desktop?'],
  },
  {
    id: 'apps_overview',
    keywords: ['app'],
    phrases: ['what apps', 'which apps', 'list apps', 'whats on this desktop', 'what can i open', 'what is on the desktop'],
    replies: ["This desktop has: {appList}.\nSay 'open' and a name, like 'open notes', and I'll launch it."],
    followUps: ['Open the terminal', 'What games are available?', 'How do I use this desktop?'],
  },
  {
    id: 'open_apps',
    phrases: ['what is open', 'whats open', 'which windows are open', 'what apps are open', 'what is running'],
    priority: 2,
    replies: ['{openApps}'],
  },
  {
    id: 'navigation_help',
    keywords: ['navigate'],
    phrases: [
      'how do i use', 'how does this work', 'how to use', 'how do i navigate', 'how do i open',
      'how do i get started', 'where do i start', 'getting started', 'what is this',
    ],
    replies: [
      'Double-click a desktop icon, or click an app in the dock at the bottom, to open it. Drag windows by their title bar, resize them from the edges, and right-click the desktop for more options. You can also just ask me to open something.',
    ],
    followUps: ['How do I minimize a window?', 'What apps are on this desktop?', 'Open the terminal'],
  },
  {
    id: 'windows_help',
    phrases: [
      'how do i minimize', 'how do i close', 'how do i resize', 'how do i move', 'how do i maximize',
      'minimize a window', 'close a window', 'resize a window', 'move a window',
    ],
    keywords: ['window'],
    replies: [
      'Each window has three buttons at the top left: red closes it, yellow minimizes it into the dock, and green maximizes it. Drag the title bar to move a window and drag any edge to resize it. Keyboard users can focus the title bar and use the arrow keys.',
    ],
  },
  {
    id: 'theme_help',
    keywords: ['theme'],
    phrases: ['dark mode', 'light mode', 'change background', 'change wallpaper', 'change theme'],
    appId: 'settings',
    offers: true,
    replies: [
      'Use the sun/moon button at the top right to switch between light and dark. Settings has wallpapers, sounds and more. Want me to open Settings?',
    ],
  },
  {
    id: 'terminal_help',
    phrases: ['terminal commands', 'what commands', 'terminal help', 'command line help'],
    appId: 'terminal',
    offers: true,
    replies: [
      "The Terminal understands commands like help, about, projects, contact, skills, education and open. Type 'help' inside it for the full list. Want me to open it?",
    ],
  },
  {
    id: 'secrets',
    phrases: ['easter egg', 'secret', 'hidden', 'konami', 'cheat code'],
    replies: [
      "A good guide never spoils secrets. I'll only say that the Terminal likes curious people.",
    ],
  },
  {
    id: 'thanks',
    keywords: ['thanks'],
    replies: ["You're welcome! Anything else you'd like to explore?"],
  },
  {
    id: 'goodbye',
    keywords: ['bye'],
    replies: ['See you around! Come back any time.'],
  },
]