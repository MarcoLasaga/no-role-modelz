import { useContext } from 'react'
import { NotificationsContext } from '../context/NotificationsContext'

// Usage: const { notify } = useNotifications()
//        notify({ title: 'Saved', message: 'Your note was saved.' })
export default function useNotifications() {
  const context = useContext(NotificationsContext)
  if (!context) {
    throw new Error('useNotifications must be used inside <NotificationsProvider>')
  }
  return context
}