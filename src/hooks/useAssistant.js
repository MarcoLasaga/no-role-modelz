import { useContext } from 'react'
import { AssistantContext } from '../context/AssistantContext'

// Usage: const { messages, suggestions, isTyping, sendMessage, clearChat } = useAssistant()
export default function useAssistant() {
  const context = useContext(AssistantContext)
  if (!context) {
    throw new Error('useAssistant must be used inside <AssistantProvider>')
  }
  return context
}