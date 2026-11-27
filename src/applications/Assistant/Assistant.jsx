import { Fragment, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, RotateCcw, Send } from 'lucide-react'
import { ASSISTANT_PROFILE } from '../../data/assistantKnowledge'
import useAssistant from '../../hooks/useAssistant'
import useMediaQuery from '../../hooks/useMediaQuery'

// Finds web addresses and email addresses in a message so they can be clickable.
const LINK_PATTERN = /(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g

function renderWithLinks(text) {
  // split() with a capture group alternates: normal text, link, normal text, link...
  return text.split(LINK_PATTERN).map((part, index) => {
    if (index % 2 === 0) return part

    // Keep sentence punctuation (like a final period) outside the link.
    const [, linkText, trailing] = part.match(/^(.*?)([.,;:!?)]*)$/)
    const isEmail = !linkText.startsWith('http')
    return (
      <Fragment key={index}>
        <a
          href={isEmail ? `mailto:${linkText}` : linkText}
          {...(isEmail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          className="underline underline-offset-2"
        >
          {linkText}
        </a>
        {trailing}
      </Fragment>
    )
  })
}

function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <p
        className={`max-w-[85%] whitespace-pre-line break-words rounded-[12px] px-3 py-2 text-sm leading-relaxed ${
          isUser ? 'bg-ink text-desktop' : 'border border-line bg-desktop'
        }`}
      >
        <span className="sr-only">{isUser ? 'You: ' : 'Assistant: '}</span>
        {renderWithLinks(message.text)}
      </p>
    </motion.div>
  )
}

// Three bouncing dots, shown while the assistant "types".
function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex gap-1 rounded-[12px] border border-line bg-desktop px-3 py-3">
        <span className="sr-only">The assistant is typing</span>
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            aria-hidden="true"
            className="size-1.5 rounded-full bg-ink-muted"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: dot * 0.15 }}
          />
        ))}
      </div>
    </div>
  )
}

export default function Assistant() {
  const { messages, suggestions, isTyping, sendMessage, clearChat } = useAssistant()
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)
  // On phones and tablets, focusing the input would pop the on-screen keyboard open
  // before the visitor has even read the welcome message.
  const isTouch = useMediaQuery('(pointer: coarse)')

  // Keep the newest message in view.
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, isTyping])

  function handleSubmit(event) {
    event.preventDefault()
    if (!draft.trim() || isTyping) return
    sendMessage(draft)
    setDraft('')
  }

  function handleSuggestion(question) {
    sendMessage(question)
    if (!isTouch) inputRef.current?.focus()
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <div className="relative shrink-0">
          <div className="grid size-9 place-items-center rounded-full border border-line bg-desktop">
            <Bot size={18} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <span
            title="Online"
            className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-surface bg-emerald-500"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-medium">{ASSISTANT_PROFILE.name}</h1>
          <p className="truncate text-xs text-ink-muted">
            <span className="sr-only">Online. </span>Online, built-in guide (not a live AI)
          </p>
        </div>
        <button
          type="button"
          onClick={clearChat}
          aria-label="Clear chat"
          title="Clear chat"
          className="grid size-8 place-items-center rounded-control transition-colors hover:bg-ink/5"
        >
          <RotateCcw size={16} aria-hidden="true" />
        </button>
      </header>

      <div
        ref={listRef}
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3"
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Suggested questions: each one is a real question the assistant understands. */}
      <div className="flex max-h-24 flex-wrap gap-2 overflow-y-auto border-t border-line px-3 pt-2">
        {suggestions.map((question) => (
          <button
            key={question}
            type="button"
            disabled={isTyping}
            onClick={() => handleSuggestion(question)}
            className="rounded-control border border-line px-2.5 py-1 text-xs transition-colors hover:bg-ink/5 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            {question}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 p-3">
        <input
          ref={inputRef}
          autoFocus={!isTouch}
          type="text"
          aria-label="Message to the assistant"
          placeholder="Ask about the portfolio…"
          maxLength={300}
          autoComplete="off"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-control border border-line bg-surface px-3 text-sm"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!draft.trim() || isTyping}
          className="grid size-9 shrink-0 place-items-center rounded-control bg-ink text-desktop transition-opacity disabled:opacity-40"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}