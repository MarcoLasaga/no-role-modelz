import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PreferencesContext } from './PreferencesContext'
import useLocalStorage from '../hooks/useLocalStorage'
import { STORAGE_KEYS } from '../utils/storageKeys'
import { deleteWallpaper, loadWallpaper, saveWallpaper } from '../utils/wallpaperStorage'

// Settings the visitor can change (see the Settings app).
const DEFAULT_PREFERENCES = {
  wallpaperId: 'paper', // a built-in wallpaper id, or 'custom'
  wallpaperFit: 'cover', // how the visitor's own image fits: cover, contain, center or fill
  showDesktopIcons: true,
  animationsEnabled: true,
  soundEnabled: false, // interface sounds start off so visitors are never surprised
  soundVolume: 0.5,
  showPet: true, // the desktop pet
  screensaverMinutes: 5, // idle minutes before the screensaver starts (0 = never)
}

export default function PreferencesProvider({ children }) {
  const [storedPreferences, setStoredPreferences] = useLocalStorage(
    STORAGE_KEYS.preferences,
    DEFAULT_PREFERENCES,
  )

  // The visitor's own wallpaper image: { url, name } while one is loaded, otherwise null.
  // The image itself lives in IndexedDB. "url" is a temporary address the browser makes for it.
  const [wallpaperImage, setWallpaperImage] = useState(null)
  const urlRef = useRef(null)

  // Fill in any missing keys with defaults (helps when we add new settings later).
  const preferences = useMemo(
    () => ({ ...DEFAULT_PREFERENCES, ...storedPreferences }),
    [storedPreferences],
  )

  // Usage: setPreference('wallpaperId', 'dots')
  const setPreference = useCallback(
    (key, value) => setStoredPreferences((previous) => ({ ...previous, [key]: value })),
    [setStoredPreferences],
  )

  // Shows a wallpaper image (or clears it when blob is null), freeing the old temporary address.
  const showWallpaperBlob = useCallback((blob, name) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = blob ? URL.createObjectURL(blob) : null
    setWallpaperImage(blob ? { url: urlRef.current, name } : null)
  }, [])

  // When the site opens: load the saved wallpaper from IndexedDB.
  useEffect(() => {
    let isCancelled = false

    async function restoreWallpaper() {
      try {
        const record = await loadWallpaper()
        if (isCancelled) return
        if (record?.blob) {
          showWallpaperBlob(record.blob, record.name)
          return
        }
      } catch {
        // IndexedDB is not available. Nothing to restore.
      }

      // Older versions kept the image as text in LocalStorage. Move it to IndexedDB once.
      try {
        const legacyImage = window.localStorage.getItem(STORAGE_KEYS.customWallpaper)
        if (!legacyImage) return
        const blob = await (await fetch(legacyImage)).blob()
        if (isCancelled) return
        showWallpaperBlob(blob, 'Your image')
        await saveWallpaper({ blob, name: 'Your image', savedAt: Date.now() }).catch(() => {})
        window.localStorage.removeItem(STORAGE_KEYS.customWallpaper)
      } catch {
        // Nothing to move.
      }
    }

    restoreWallpaper()
    return () => {
      isCancelled = true
    }
  }, [showWallpaperBlob])

  // Free the temporary address when the app closes.
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  // Applies a new wallpaper image and remembers it. Returns { persisted }:
  // false means it is showing now, but the browser would not let us save it for next time.
  const saveCustomWallpaper = useCallback(
    async (blob, { name, fit }) => {
      showWallpaperBlob(blob, name)
      setStoredPreferences((previous) => ({ ...previous, wallpaperId: 'custom', wallpaperFit: fit }))
      try {
        await saveWallpaper({ blob, name, savedAt: Date.now() })
        return { persisted: true }
      } catch {
        return { persisted: false }
      }
    },
    [showWallpaperBlob, setStoredPreferences],
  )

  // Back to the default wallpaper, and delete the saved image.
  const resetWallpaper = useCallback(() => {
    showWallpaperBlob(null)
    deleteWallpaper().catch(() => {})
    try {
      window.localStorage.removeItem(STORAGE_KEYS.customWallpaper)
    } catch {
      // Storage blocked. Nothing to remove.
    }
    setStoredPreferences((previous) => ({ ...previous, wallpaperId: 'paper', wallpaperFit: 'cover' }))
  }, [showWallpaperBlob, setStoredPreferences])

  const resetPreferences = useCallback(() => {
    setStoredPreferences(DEFAULT_PREFERENCES)
    showWallpaperBlob(null)
    deleteWallpaper().catch(() => {})
  }, [setStoredPreferences, showWallpaperBlob])

  // What the desktop and home screen use: the image address, its fit, and its file name.
  const customWallpaper = useMemo(
    () =>
      wallpaperImage
        ? { url: wallpaperImage.url, name: wallpaperImage.name, fit: preferences.wallpaperFit }
        : null,
    [wallpaperImage, preferences.wallpaperFit],
  )

  // Switch off CSS transitions everywhere when animations are turned off (see globals.css).
  useEffect(() => {
    document.documentElement.classList.toggle('no-animations', !preferences.animationsEnabled)
  }, [preferences.animationsEnabled])

  const value = useMemo(
    () => ({
      preferences,
      setPreference,
      customWallpaper,
      saveCustomWallpaper,
      resetWallpaper,
      resetPreferences,
    }),
    [preferences, setPreference, customWallpaper, saveCustomWallpaper, resetWallpaper, resetPreferences],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}