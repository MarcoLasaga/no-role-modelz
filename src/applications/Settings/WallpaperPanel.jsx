import { useEffect, useId, useRef, useState } from 'react'
import { ImagePlus, RotateCcw } from 'lucide-react'
import { WALLPAPERS, WALLPAPER_FITS, getFitStyle } from '../../data/wallpapers'
import usePreferences from '../../hooks/usePreferences'
import useTheme from '../../hooks/useTheme'
import { ACCEPT_ATTRIBUTE, MAX_FILE_MB, prepareWallpaper } from '../../utils/wallpaperImage'

const formatBytes = (bytes) =>
  bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

// The pieces below live OUTSIDE WallpaperPanel on purpose: a component defined inside another
// component is re-created on every render, which makes buttons lose keyboard focus.

// One clickable preview tile.
function WallpaperTile({ name, style, isSelected, onSelect }) {
  return (
    <button type="button" aria-pressed={isSelected} onClick={onSelect} className="text-left">
      <span
        className={`block aspect-video w-full rounded-control border ${
          isSelected ? 'border-ink ring-2 ring-ink' : 'border-line'
        }`}
        style={style}
      />
      <span className="mt-1 block text-xs">{name}</span>
    </button>
  )
}

// A screen-shaped box showing the image with the chosen fit.
function WallpaperPreview({ url, fit, theme, label }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="aspect-video w-full rounded-control border border-line"
      style={{
        backgroundColor: theme === 'dark' ? '#171717' : '#F5F5F3',
        backgroundImage: `url("${url}")`,
        ...getFitStyle(fit),
      }}
    />
  )
}

// The four position choices: Cover, Contain, Center, Fill.
function FitPicker({ value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2 @md:grid-cols-4">
      {WALLPAPER_FITS.map((option) => {
        const isSelected = value === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.id)}
            className={`rounded-control border px-3 py-2 text-left transition-colors ${
              isSelected ? 'border-ink bg-ink/5' : 'border-line hover:bg-ink/5'
            }`}
          >
            <span className="block text-sm">{option.label}</span>
            <span className="block text-[11px] leading-snug text-ink-muted">{option.hint}</span>
          </button>
        )
      })}
    </div>
  )
}

const buttonClass =
  'inline-flex items-center gap-2 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5 disabled:opacity-40 disabled:hover:bg-transparent'

// The Wallpaper tab: pick a built-in wallpaper, or choose your own image, preview it,
// pick how it fits, and apply it.
export default function WallpaperPanel() {
  const baseId = useId()
  const { preferences, setPreference, customWallpaper, saveCustomWallpaper, resetWallpaper } = usePreferences()
  const { resolvedTheme } = useTheme()

  const fileInputRef = useRef(null)
  const pendingUrlRef = useRef(null) // temporary address of the image being previewed
  const [pending, setPending] = useState(null) // an image chosen but not applied yet
  const [pendingFit, setPendingFit] = useState('cover')
  const [message, setMessage] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  // Free the preview's temporary address when leaving this tab.
  useEffect(
    () => () => {
      if (pendingUrlRef.current) URL.revokeObjectURL(pendingUrlRef.current)
    },
    [],
  )

  function clearPending() {
    if (pendingUrlRef.current) URL.revokeObjectURL(pendingUrlRef.current)
    pendingUrlRef.current = null
    setPending(null)
  }

  // A file was chosen (or dropped): check it and show a preview. Nothing is applied yet.
  async function handleFile(file) {
    if (!file) return
    setMessage('')
    setIsBusy(true)
    try {
      const prepared = await prepareWallpaper(file)
      clearPending()
      pendingUrlRef.current = URL.createObjectURL(prepared.blob)
      setPending({ ...prepared, previewUrl: pendingUrlRef.current })
      setPendingFit(preferences.wallpaperFit)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsBusy(false)
    }
  }

  function handleInputChange(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the visitor pick the same file again later
    handleFile(file)
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    handleFile(event.dataTransfer.files?.[0])
  }

  async function handleApply() {
    if (!pending) return
    setIsBusy(true)
    const { persisted } = await saveCustomWallpaper(pending.blob, { name: pending.name, fit: pendingFit })
    clearPending()
    setIsBusy(false)
    setMessage(
      persisted
        ? 'Your wallpaper is applied and saved in this browser.'
        : 'Applied for this visit only. This browser would not let the site save it.',
    )
  }

  function handleReset() {
    resetWallpaper()
    clearPending()
    setMessage('Wallpaper reset to the default.')
  }

  return (
    <div className="max-w-xl space-y-6">
      {/* Built-in wallpapers, plus your own image once you have applied one */}
      <section aria-labelledby={`${baseId}-builtin`}>
        <h2 id={`${baseId}-builtin`} className="text-sm font-medium">
          Wallpapers
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-4 @md:grid-cols-4">
          {WALLPAPERS.map((wallpaper) => (
            <WallpaperTile
              key={wallpaper.id}
              name={wallpaper.name}
              style={wallpaper[resolvedTheme]}
              isSelected={preferences.wallpaperId === wallpaper.id}
              onSelect={() => setPreference('wallpaperId', wallpaper.id)}
            />
          ))}
          {customWallpaper && (
            <WallpaperTile
              name="Your image"
              style={{
                backgroundImage: `url("${customWallpaper.url}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              isSelected={preferences.wallpaperId === 'custom'}
              onSelect={() => setPreference('wallpaperId', 'custom')}
            />
          )}
        </div>
      </section>

      {/* Your own image */}
      <section aria-labelledby={`${baseId}-own`}>
        <h2 id={`${baseId}-own`} className="text-sm font-medium">
          Your own wallpaper
        </h2>

        <div
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-3 rounded-control border border-dashed p-4 text-sm ${
            isDragging ? 'border-ink bg-ink/5' : 'border-line'
          }`}
        >
          <p className="text-ink-muted">
            Drop an image here, or choose one. JPG, JPEG, PNG or WebP, up to {MAX_FILE_MB} MB. It stays in
            this browser and is never uploaded.
          </p>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
            className={`${buttonClass} mt-3`}
          >
            <ImagePlus size={16} aria-hidden="true" />
            Choose an image…
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_ATTRIBUTE}
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        {/* Preview: shown after you choose a file, BEFORE anything is applied */}
        {pending && (
          <div className="mt-4 space-y-3 rounded-control border border-line p-4">
            <h3 className="text-sm font-medium">Preview</h3>
            <WallpaperPreview
              url={pending.previewUrl}
              fit={pendingFit}
              theme={resolvedTheme}
              label={`Preview of ${pending.name}`}
            />
            <p className="text-xs text-ink-muted">
              {pending.name}, {pending.width} × {pending.height}, {formatBytes(pending.blob.size)}
              {pending.wasResized && '. It was very large, so it will be saved at a smaller size.'}
            </p>

            <FitPicker value={pendingFit} onChange={setPendingFit} label="How the image fits the screen" />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleApply}
                className="inline-flex items-center rounded-control bg-ink px-3 py-2 text-sm text-desktop transition-opacity disabled:opacity-40"
              >
                Apply wallpaper
              </button>
              <button type="button" disabled={isBusy} onClick={clearPending} className={buttonClass}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* The image that is applied right now: change how it fits, any time */}
        {!pending && customWallpaper && (
          <div className="mt-4 space-y-3 rounded-control border border-line p-4">
            <h3 className="text-sm font-medium">Current image</h3>
            <WallpaperPreview
              url={customWallpaper.url}
              fit={preferences.wallpaperFit}
              theme={resolvedTheme}
              label={`Current wallpaper: ${customWallpaper.name}`}
            />
            <p className="text-xs text-ink-muted">{customWallpaper.name}</p>
            <FitPicker
              value={preferences.wallpaperFit}
              onChange={(fit) => setPreference('wallpaperFit', fit)}
              label="How the image fits the screen"
            />
          </div>
        )}
      </section>

      <div>
        <button type="button" onClick={handleReset} className={buttonClass}>
          <RotateCcw size={16} aria-hidden="true" />
          Reset wallpaper
        </button>
        <p className="mt-2 text-xs text-ink-muted">Goes back to the default wallpaper and deletes your saved image.</p>
      </div>

      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </div>
  )
}