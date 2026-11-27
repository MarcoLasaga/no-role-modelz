import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AssistantContext } from './AssistantContext'
import { getInitialSuggestions, getWelcomeText } from '../applications/Assistant/assistantEngine'
import { askAssistant } from '../applications/Assistant/assistantService'
import { ASSISTANT_PROFILE } from '../data/assistantKnowledge'
import useWindowManager from '../hooks/useWindowManager'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const createWelcomeMessages = () => [{ id: 'welcome', role: 'assistant', text: getWelcomeText() }]

// Keeps the chat alive while the page is open, even if the Assistant window is closed and reopened.
// (A page refresh starts a fresh conversation.)
export default function AssistantProvider({ children }) {
  const { windows, openWindow } = useWindowManager()

  const [messages, setMessages] = useState(createWelcomeMessages)
  const [suggestions, setSuggestions] = useState(getInitialSuggestions)
  const [isTyping, setIsTyping] = useState(false)

  const memoryRef = useRef({}) // what the assistant remembers about the conversation
  const openAppIdsRef = useRef([]) // which windows are open right now
  const typingRef = useRef(false)
  const sessionRef = useRef(0) // changes when the chat is cleared, so late replies can be ignored
  const idCounter = useRef(0)

  useEffect(() => {
    openAppIdsRef.current = Object.keys(windows)
  })

  const nextId = () => {
    idCounter.current += 1
    return `message-${idCounter.current}`
  }

  const sendMessage = useCallback(
    async (rawText) => {
      const text = rawText.trim()
      if (!text || typingRef.current) return

      const session = sessionRef.current
      typingRef.current = true
      setIsTyping(true)
      setMessages((previous) => [...previous, { id: nextId(), role: 'user', text }])

      try {
        const result = await askAssistant(text, {
          memory: memoryRef.current,
          openAppIds: openAppIdsRef.current,
        })

        // A short pause so the typing dots are visible (longer answers take a bit longer).
        await sleep(Math.min(1400, 450 + result.text.length * 7))
        if (session !== sessionRef.current) return // the chat was cleared meanwhile

        memoryRef.current = result.memory
        setMessages((previous) => [...previous, { id: nextId(), role: 'assistant', text: result.text }])
        setSuggestions(result.suggestions)
        if (result.openAppId) openWindow(result.openAppId)
      } catch {
        if (session === sessionRef.current) {
          setMessages((previous) => [
            ...previous,
            { id: nextId(), role: 'assistant', text: ASSISTANT_PROFILE.errorMessage },
          ])
        }
      } finally {
        if (session === sessionRef.current) {
          typingRef.current = false
          setIsTyping(false)
        }
      }
    },
    [openWindow],
  )

  const clearChat = useCallback(() => {
    sessionRef.current += 1
    typingRef.current = false
    memoryRef.current = {}
    setIsTyping(false)
    setMessages(createWelcomeMessages())
    setSuggestions(getInitialSuggestions())
  }, [])

  const value = useMemo(
    () => ({ messages, suggestions, isTyping, sendMessage, clearChat }),
    [messages, suggestions, isTyping, sendMessage, clearChat],
  )

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>
}