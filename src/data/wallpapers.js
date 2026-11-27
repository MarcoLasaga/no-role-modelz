// Built-in wallpapers. Each one has a light and a dark version,
// written as plain CSS style objects.
export const WALLPAPERS = [
  {
    id: 'paper',
    name: 'Paper',
    light: { backgroundColor: '#F5F5F3' },
    dark: { backgroundColor: '#171717' },
  },
  {
    id: 'dots',
    name: 'Dot grid',
    light: {
      backgroundColor: '#F5F5F3',
      backgroundImage: 'radial-gradient(circle, #D6D6D1 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    },
    dark: {
      backgroundColor: '#171717',
      backgroundImage: 'radial-gradient(circle, #2E2E2E 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    },
  },
  {
    id: 'haze',
    name: 'Haze',
    light: {
      backgroundColor: '#F5F5F3',
      backgroundImage: 'linear-gradient(160deg, #FAFAF8 0%, #EAEAE6 100%)',
    },
    dark: {
      backgroundColor: '#171717',
      backgroundImage: 'linear-gradient(160deg, #1D1D1D 0%, #111111 100%)',
    },
  },
]

// How the visitor's own image fits the screen.
export const WALLPAPER_FITS = [
  { id: 'cover', label: 'Cover', hint: 'Fills the screen. Edges may be cropped.' },
  { id: 'contain', label: 'Contain', hint: 'Shows the whole image. May leave bars.' },
  { id: 'center', label: 'Center', hint: 'Original size, in the middle.' },
  { id: 'fill', label: 'Fill', hint: 'Stretches to the screen. May distort.' },
]

const FIT_STYLES = {
  cover: { backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' },
  contain: { backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' },
  center: { backgroundSize: 'auto', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' },
  fill: { backgroundSize: '100% 100%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' },
}

// The CSS for one of the four fits (falls back to Cover).
export function getFitStyle(fit) {
  return FIT_STYLES[fit] ?? FIT_STYLES.cover
}

// Falls back to the first wallpaper if the saved id no longer exists.
export function getWallpaper(wallpaperId) {
  return WALLPAPERS.find((wallpaper) => wallpaper.id === wallpaperId) ?? WALLPAPERS[0]
}

// The CSS style for the desktop background.
// 'custom' is the visitor's own image: customWallpaper is { url, fit, name } (see PreferencesProvider).
export function getWallpaperStyle(wallpaperId, theme, customWallpaper) {
  if (wallpaperId === 'custom' && customWallpaper?.url) {
    return {
      backgroundColor: theme === 'dark' ? '#171717' : '#F5F5F3', // shows through "Contain" and "Center"
      backgroundImage: `url("${customWallpaper.url}")`,
      ...getFitStyle(customWallpaper.fit),
    }
  }
  return getWallpaper(wallpaperId)[theme]
}