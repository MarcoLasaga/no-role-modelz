// THE PLAYLIST. Each track has:
//   title, artist, album  -> shown in the player
//   artwork               -> CSS styles for the cover tile (or use artworkSrc below)
//   artworkSrc            -> optional: '/images/cover.jpg' (file in public/images/)
//   src                   -> path to a real audio file, e.g. '/music/my-song.mp3'
//                            (put the file in public/music/). Only use music you own
//                            or that is royalty-free / properly licensed.
//   recipe                -> used when there is NO src: the player generates a short
//                            original sample tone from these notes instead.
//
// TO ADD YOUR OWN SONG: copy a track, give it a new id, set src, and delete its recipe.
export const PLAYLIST = [
  {
    id: 'sample-morning-light',
    title: 'Morning Light',
    artist: 'Portfolio OS (generated sample)',
    album: 'Sample Tones',
    artwork: { backgroundImage: 'linear-gradient(135deg, #F3F0E6, #D8D2C0)' },
    src: null,
    recipe: { notes: [261.63, 329.63, 392.0, 493.88], noteSeconds: 0.6, loops: 8 },
  },
  {
    id: 'sample-slow-tide',
    title: 'Slow Tide',
    artist: 'Portfolio OS (generated sample)',
    album: 'Sample Tones',
    artwork: { backgroundImage: 'linear-gradient(135deg, #E3E8EC, #BCC6CF)' },
    src: null,
    recipe: { notes: [220.0, 261.63, 329.63, 392.0], noteSeconds: 0.7, loops: 7 },
  },
  {
    id: 'sample-night-drive',
    title: 'Night Drive',
    artist: 'Portfolio OS (generated sample)',
    album: 'Sample Tones',
    artwork: { backgroundImage: 'linear-gradient(135deg, #CFCBD6, #8F8A9C)' },
    src: null,
    recipe: { notes: [293.66, 349.23, 440.0, 523.25], noteSeconds: 0.5, loops: 9 },
  },
]