import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Z_LAYERS } from '../../utils/zLayers'

// Sizes are fixed (see the h-9 / w-56 classes below) so we can keep the menu on screen
// without measuring it.
const MENU_WIDTH = 224
const ITEM_HEIGHT = 36
const SEPARATOR_HEIGHT = 9
const MENU_PADDING = 8
const SCREEN_MARGIN = 8

// items: [{ id, label, icon, onSelect }]  or  [{ id, separator: true }]
export default function ContextMenu({ x, y, items, onClose }) {
  const menuRef = useRef(null)

  const menuHeight = items.reduce(
    (total, item) => total + (item.separator ? SEPARATOR_HEIGHT : ITEM_HEIGHT),
    MENU_PADDING,
  )
  const left = Math.max(SCREEN_MARGIN, Math.min(x, window.innerWidth - MENU_WIDTH - SCREEN_MARGIN))
  const top = Math.max(SCREEN_MARGIN, Math.min(y, window.innerHeight - menuHeight - SCREEN_MARGIN))

  // Focus the first item so the menu works with the keyboard right away.
  useEffect(() => {
    menuRef.current?.querySelector('button')?.focus()
  }, [])

  // Close on: click outside, Escape, Tab, or window resize/blur.
  useEffect(() => {
    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) onClose()
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape' || event.key === 'Tab') onClose()
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', onClose)
    window.addEventListener('blur', onClose)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('blur', onClose)
    }
  }, [onClose])

  // Up/Down arrows move between items.
  function handleMenuKeyDown(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const buttons = Array.from(menuRef.current.querySelectorAll('button'))
    const currentIndex = buttons.indexOf(document.activeElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    buttons[(currentIndex + step + buttons.length) % buttons.length].focus()
  }

  return (
    <motion.div
      ref={menuRef}
      role="menu"
      aria-label="Desktop menu"
      data-no-desktop-menu
      onKeyDown={handleMenuKeyDown}
      onContextMenu={(event) => event.preventDefault()}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      className="fixed w-56 rounded-control border border-line bg-surface p-1 shadow-window"
      style={{ left, top, zIndex: Z_LAYERS.contextMenu, transformOrigin: 'top left' }}
    >
      {items.map((item) => {
        if (item.separator) {
          return <div key={item.id} role="separator" className="my-1 h-px bg-line" />
        }
        const Icon = item.icon
        return (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            onClick={() => {
              onClose()
              item.onSelect()
            }}
            className="flex h-9 w-full items-center gap-3 rounded-[6px] px-3 text-left text-sm hover:bg-ink/5 focus-visible:bg-ink/5"
          >
            <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            {item.label}
          </button>
        )
      })}
    </motion.div>
  )
}