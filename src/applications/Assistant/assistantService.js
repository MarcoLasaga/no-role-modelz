import { generateLocalReply } from './assistantEngine'

// THE ONE PLACE WHERE REPLIES COME FROM.
//
// Right now it uses the local keyword engine, so everything works offline with no backend.
// To use a real AI provider in the future, change only the body of this function, for example
// by calling YOUR OWN server endpoint:
//
//   const response = await fetch('/api/assistant', { method: 'POST', body: JSON.stringify({ message }) })
//   return await response.json()
//
// Never put an API key in frontend code: anyone could read it. Keep keys on your server.
// Whatever you use, return this same shape so the chat window needs no changes:
//   { text, openAppId, suggestions, memory }
//
// context = { memory, openAppIds }
export async function askAssistant(message, context) {
  return generateLocalReply(message, context)
}