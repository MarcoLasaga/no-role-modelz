import useMediaQuery from './useMediaQuery'

// Which kind of device is this? The answer decides which "shell" the app shows.
//   phone    a narrow screen, or a phone held sideways (touch screen that is short)
//   tablet   a touch screen that is at least 640px wide and taller than 500px
//   desktop  everything else (mouse or trackpad, wide screen)
// "pointer: coarse" means the main input is a finger, so a touch laptop with a mouse still counts as desktop.
export const PHONE_QUERY = '(max-width: 639px), (pointer: coarse) and (max-height: 500px)'
export const TABLET_QUERY = '(pointer: coarse) and (min-width: 640px) and (min-height: 501px)'

export default function useDeviceMode() {
  const isPhone = useMediaQuery(PHONE_QUERY)
  const isTablet = useMediaQuery(TABLET_QUERY)

  if (isPhone) return 'phone'
  if (isTablet) return 'tablet'
  return 'desktop'
}