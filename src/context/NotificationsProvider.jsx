import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NotificationsContext } from './NotificationsContext'

const MAX_TOASTS = 3 // popups on screen at once
const MAX_HISTORY = 50 // notifications kept in the center

// Holds every notification for this visit.
//   notify({ title, message, kind })   kind: 'info' | 'achievement' | 'discovery'
// Each notification appears as a toast (a popup) AND is kept in the Notification Center.
export default function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([]) // newest first
  const [toastIds, setToastIds] = useState([]) // which ones are showing as popups
  const [isCenterOpen, setIsCenterOpen] = useState(false)

  const counterRef = useRef(0)
  const isCenterOpenRef = useRef(false)
  useEffect(() => {
    isCenterOpenRef.current = isCenterOpen
  })

  const notify = useCallback(({ title, message, kind = 'info' }) => {
    counterRef.current += 1
    const id = `notification-${counterRef.current}`
    const item = {
      id,
      title,
      message,
      kind,
      createdAt: new Date().toISOString(),
      isRead: isCenterOpenRef.current, // already seen if the center is open
    }
    setNotifications((previous) => [item, ...previous].slice(0, MAX_HISTORY))
    setToastIds((previous) => [id, ...previous].slice(0, MAX_TOASTS))
    return id
  }, [])

  const dismissToast = useCallback((id) => {
    setToastIds((previous) => previous.filter((toastId) => toastId !== id))
  }, [])

  const removeNotification = useCallback((id) => {
    setNotifications((previous) => previous.filter((item) => item.id !== id))
    setToastIds((previous) => previous.filter((toastId) => toastId !== id))
  }, [])

  const clearNotifications = useCallback(() => {
    setNotifications([])
    setToastIds([])
  }, [])

  const openCenter = useCallback(() => {
    setIsCenterOpen(true)
    setNotifications((previous) => previous.map((item) => ({ ...item, isRead: true })))
  }, [])
  const closeCenter = useCallback(() => setIsCenterOpen(false), [])
  const toggleCenter = useCallback(() => {
    if (isCenterOpenRef.current) closeCenter()
    else openCenter()
  }, [openCenter, closeCenter])

  const toasts = useMemo(
    () => notifications.filter((item) => toastIds.includes(item.id)),
    [notifications, toastIds],
  )
  const unreadCount = notifications.filter((item) => !item.isRead).length

  const value = useMemo(
    () => ({
      notifications,
      toasts,
      unreadCount,
      isCenterOpen,
      notify,
      dismissToast,
      removeNotification,
      clearNotifications,
      closeCenter,
      toggleCenter,
    }),
    [
      notifications,
      toasts,
      unreadCount,
      isCenterOpen,
      notify,
      dismissToast,
      removeNotification,
      clearNotifications,
      closeCenter,
      toggleCenter,
    ],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}