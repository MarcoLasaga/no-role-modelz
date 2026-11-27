import { APPLICATIONS, getApplication } from '../../data/applicationsData'
import {
  APP_ALIASES,
  ASSISTANT_PROFILE,
  INFO_QUESTION_STARTERS,
  INTENTS,
  MORE_INFO,
  MORE_PHRASES,
  NAVIGATION_REPLIES,
  NO_PHRASES,
  OPEN_IT_PHRASES,
  OPEN_VERBS,
  PROJECT_REPLY,
  SYNONYMS,
  TECHNOLOGY_REPLY,
  YES_PHRASES,
} from '../../data/assistantKnowledge'
import { PORTFOLIO } from '../../data/portfolioData'
import { PROJECTS } from '../../data/projectsData'

// THE LOCAL "BRAIN". It turns a message into a reply using keyword matching, no AI involved.
// Public functions: generateLocalReply, getWelcomeText, getInitialSuggestions.
//
// A reply looks like:
//   { text, openAppId, suggestions, memory }
//   openAppId   an app the desktop should open (or null)
//   suggestions buttons to show under the reply
//   memory      what we remember for the next message (last topic, last app, last project)

// ---------- Text helpers ----------

// "What's your E-mail?" -> "whats your e mail"
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Crude plural handling: "projects" -> "project", "stories" -> "story".
function stem(word) {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

// Every synonym maps to one "canonical" word, so "college" and "school" both count as "education".
const CANONICAL = new Map()
for (const [canonical, variants] of Object.entries(SYNONYMS)) {
  CANONICAL.set(stem(canonical), stem(canonical))
  for (const variant of variants) CANONICAL.set(stem(variant), stem(canonical))
}
const toCanonical = (word) => CANONICAL.get(stem(word)) ?? stem(word)

// True if the phrase appears as whole words (so "map" does not match "mapping").
const containsPhrase = (normalized, phrase) => phrase !== '' && ` ${normalized} `.includes(` ${phrase} `)

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)]

function fillTemplate(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)
}

// ---------- Prepared knowledge (built once when the page loads) ----------
const PREPARED_INTENTS = INTENTS.map((intent) => ({
  ...intent,
  keywordSet: new Set((intent.keywords ?? []).map(toCanonical)),
  phraseList: (intent.phrases ?? []).map(normalize),
}))
const PREPARED_VERBS = OPEN_VERBS.map(normalize)
const PREPARED_ALIASES = Object.entries(APP_ALIASES).flatMap(([appId, aliases]) =>
  aliases.map((alias) => ({ appId, alias: normalize(alias) })),
)
const OPEN_IT = new Set(OPEN_IT_PHRASES.map(normalize))
const YES = new Set(YES_PHRASES.map(normalize))
const NO = new Set(NO_PHRASES.map(normalize))
const MORE = new Set(MORE_PHRASES.map(normalize))
const QUESTION_STARTERS = new Set(INFO_QUESTION_STARTERS)

const EMPTY_MEMORY = { lastIntent: null, lastAppId: null, offeredAppId: null, lastProjectId: null }
const DEFAULT_SUGGESTIONS = ASSISTANT_PROFILE.suggestedQuestions.slice(0, 4)

// ---------- Filling templates with real data ----------
function buildValues(context) {
  const { owner, about, contact } = PORTFOLIO
  const technologies = [...new Set(PROJECTS.flatMap((project) => project.technologies))]
  const openNames = (context.openAppIds ?? []).map((id) => getApplication(id)?.name).filter(Boolean)
  const bullets = (lines) => lines.map((line) => `• ${line}`).join('\n')

  return {
    name: owner.name,
    role: owner.role,
    tagline: owner.tagline,
    location: owner.location,
    intro: about.intro[0] ?? '',
    background: about.background,
    email: contact.email.address,
    linksList: bullets(contact.links.map((link) => `${link.label}: ${link.url}`)),
    skillsList: bullets(about.skills.map((group) => `${group.group}: ${group.items.join(', ')}`)),
    educationList: bullets(
      about.education.map((entry) => `${entry.program}, ${entry.school} (${entry.years})`),
    ),
    availability:
      about.personalInfo.find((item) => item.label.toLowerCase() === 'availability')?.value ?? 'not listed yet',
    projectCount: String(PROJECTS.length),
    projectList: bullets(PROJECTS.map((project) => `${project.name} (${project.status})`)),
    firstProject: PROJECTS[0]?.name ?? 'a project',
    technologies: technologies.join(', '),
    firstTech: technologies[0] ?? 'a technology',
    appList: APPLICATIONS.map((app) => app.name).join(', '),
    openApps: openNames.length
      ? `Right now these are open: ${openNames.join(', ')}.`
      : 'Nothing is open right now.',
  }
}

// ---------- Building replies ----------
function makeReply(text, overrides = {}) {
  return { text, openAppId: null, suggestions: DEFAULT_SUGGESTIONS, memory: EMPTY_MEMORY, ...overrides }
}

function navigationReply(appId, context, values) {
  if (appId === 'assistant') return makeReply(ASSISTANT_PROFILE.selfOpen)

  const app = getApplication(appId)
  const isAlreadyOpen = (context.openAppIds ?? []).includes(appId)
  const template = pickRandom(isAlreadyOpen ? NAVIGATION_REPLIES.alreadyOpen : NAVIGATION_REPLIES.opening)

  return makeReply(fillTemplate(template, { ...values, app: app.name }), {
    openAppId: appId,
    memory: { ...EMPTY_MEMORY, lastIntent: 'navigation', lastAppId: appId },
  })
}

function intentReply(intent, values) {
  return makeReply(fillTemplate(pickRandom(intent.replies), values), {
    suggestions: intent.followUps ?? DEFAULT_SUGGESTIONS,
    memory: {
      ...EMPTY_MEMORY,
      lastIntent: intent.id,
      lastAppId: intent.appId ?? null,
      offeredAppId: intent.offers ? intent.appId : null,
    },
  })
}

function projectReply(project, values) {
  const links = [
    project.liveUrl ? `\nLive: ${project.liveUrl}` : '',
    project.githubUrl ? `\nSource: ${project.githubUrl}` : '',
  ].join('')

  const text = fillTemplate(PROJECT_REPLY, {
    ...values,
    projectName: project.name,
    status: project.status,
    description: project.description,
    projectTech: project.technologies.join(', '),
    projectLinks: links,
  })
  return makeReply(text, {
    suggestions: ['Show me your projects', 'What technologies are used?', 'Open the Projects app'],
    memory: {
      lastIntent: 'project_detail',
      lastAppId: 'projects',
      offeredAppId: null,
      lastProjectId: project.id,
    },
  })
}

function technologyReply(technology, values) {
  const matches = PROJECTS.filter((project) => project.technologies.includes(technology))
  const text = fillTemplate(TECHNOLOGY_REPLY, {
    ...values,
    tech: technology,
    matchList: matches.map((project) => `• ${project.name}`).join('\n'),
  })
  return makeReply(text, {
    suggestions: ['Show me your projects', 'What technologies are used?'],
    memory: { ...EMPTY_MEMORY, lastIntent: 'technologies', lastAppId: 'projects' },
  })
}

function moreReply(memory, values) {
  const template = MORE_INFO[memory.lastIntent]
  if (!template) return makeReply(ASSISTANT_PROFILE.noMore, { memory })
  return makeReply(fillTemplate(template, values), { memory })
}

// ---------- Detection ----------

// "open the terminal", "show me your projects", "play some music" -> an app id
function detectNavigation(normalized) {
  if (!PREPARED_VERBS.some((verb) => containsPhrase(normalized, verb))) return null

  let best = null
  for (const entry of PREPARED_ALIASES) {
    if (containsPhrase(normalized, entry.alias) && (!best || entry.alias.length > best.alias.length)) {
      best = entry
    }
  }
  return best ? best.appId : null
}

// "tell me about the task manager" -> that project (every word of its name must appear).
function findProjectMention(words) {
  const stemmed = new Set(words.map(stem))
  return (
    PROJECTS.find((project) => {
      const nameWords = normalize(project.name)
        .split(' ')
        .filter((word) => word && word !== 'sample')
        .map(stem)
      return nameWords.length > 0 && nameWords.every((word) => stemmed.has(word))
    }) ?? null
  )
}

// "which project uses HTML?" -> "HTML"
function findTechnologyMention(normalized) {
  const technologies = [...new Set(PROJECTS.flatMap((project) => project.technologies))]
  return technologies.find((technology) => containsPhrase(normalized, normalize(technology))) ?? null
}

// Scores every topic and returns the best one (or null if nothing matches well enough).
function findIntent(normalized, canonicalWords) {
  let best = null
  let bestScore = 0

  for (const intent of PREPARED_INTENTS) {
    let score = 0
    for (const keyword of intent.keywordSet) if (canonicalWords.has(keyword)) score += 2
    for (const phrase of intent.phraseList) if (containsPhrase(normalized, phrase)) score += 4
    if (score === 0) continue

    const beatsBest =
      score > bestScore || (score === bestScore && (intent.priority ?? 0) > (best?.priority ?? 0))
    if (beatsBest) {
      best = intent
      bestScore = score
    }
  }
  return bestScore >= 2 ? best : null
}

// ---------- The main function ----------
// context: { memory, openAppIds }
export function generateLocalReply(message, context = {}) {
  const normalized = normalize(message)
  const words = normalized.split(' ').filter(Boolean)
  const memory = { ...EMPTY_MEMORY, ...context.memory }
  const values = buildValues(context)

  // 1. Short replies that only make sense given the conversation so far.
  if (OPEN_IT.has(normalized)) {
    if (!memory.lastAppId) return makeReply(ASSISTANT_PROFILE.nothingToOpen)
    return navigationReply(memory.lastAppId, context, values)
  }
  if (YES.has(normalized)) {
    if (!memory.offeredAppId) return makeReply(ASSISTANT_PROFILE.noOfferedApp)
    return navigationReply(memory.offeredAppId, context, values)
  }
  if (NO.has(normalized)) return makeReply(ASSISTANT_PROFILE.declined)
  if (MORE.has(normalized)) return moreReply(memory, values)

  // 2. Commands: "open the terminal". Questions ("what games can I play?") are not commands.
  if (!QUESTION_STARTERS.has(words[0])) {
    const appId = detectNavigation(normalized)
    if (appId) return navigationReply(appId, context, values)
  }

  // 3. A specific project, or a specific technology.
  const project = findProjectMention(words)
  if (project) return projectReply(project, values)

  const technology = findTechnologyMention(normalized)
  if (technology) return technologyReply(technology, values)

  // 4. Everything else: score the topics.
  const intent = findIntent(normalized, new Set(words.map(toCanonical)))
  if (intent) return intentReply(intent, values)

  return makeReply(ASSISTANT_PROFILE.fallback)
}

export function getWelcomeText() {
  return fillTemplate(ASSISTANT_PROFILE.welcome, buildValues({}))
}

export function getInitialSuggestions() {
  return ASSISTANT_PROFILE.suggestedQuestions
}