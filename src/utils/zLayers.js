// Stacking order of everything on screen. Higher number = closer to the viewer.
// The desktop pet sits below the windows so it can never block an app.
export const Z_LAYERS = {
  icons: 10,
  pet: 50,
  windowsBase: 100,
  systemControls: 8000,
  dock: 9000,
  easterEgg: 9050,
  notice: 9100,
  contextMenu: 9200,
  dialog: 9300,
  screensaver: 9400,
  boot: 9999,
}