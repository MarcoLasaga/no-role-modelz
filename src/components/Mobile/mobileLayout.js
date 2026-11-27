// How the home screen is laid out on phones and tablets.
// Dock apps are the ones in the dock; every other app goes on the home grid.
export const PHONE_DOCK_APP_IDS = ['about', 'projects', 'contact', 'assistant']
export const TABLET_DOCK_APP_IDS = ['about', 'projects', 'contact', 'assistant', 'files', 'notes', 'settings']

// Sizes for each variant (the tablet's are larger).
export const VARIANT_STYLES = {
  phone: {
    tile: 'size-14 rounded-[1.05rem]',
    glyph: 26,
    label: 'max-w-[4.75rem] text-[11px]',
    gridCols: 'grid-cols-4 landscape:grid-cols-6',
    dockGap: 'gap-3',
  },
  tablet: {
    tile: 'size-20 rounded-[1.5rem]',
    glyph: 36,
    label: 'max-w-[6.5rem] text-xs',
    gridCols: 'grid-cols-5 landscape:grid-cols-7',
    dockGap: 'gap-5',
  },
}