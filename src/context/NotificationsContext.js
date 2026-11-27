import { createContext } from 'react'

// Just the empty "container". NotificationsProvider fills it, useNotifications reads it.
export const NotificationsContext = createContext(null)