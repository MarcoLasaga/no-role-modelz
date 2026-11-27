// Tiny interface sounds made with the browser's audio engine.
// No sound files are needed, so there is nothing to license.

let audioContext = null

// Each sound is a short list of notes: [frequency in Hz, length in seconds].
const SOUNDS = {
  open: [[520, 0.07], [700, 0.1]],
  close: [[460, 0.07], [330, 0.1]],
  minimize: [[400, 0.09]],
}

// type: 'open' | 'close' | 'minimize'    volume: 0 to 1
export function playUiSound(type, volume) {
  const notes = SOUNDS[type]
  if (!notes || volume <= 0) return

  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audioContext.state === 'suspended') audioContext.resume()

    let startTime = audioContext.currentTime
    for (const [frequency, duration] of notes) {
      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency

      // A quick fade in and out avoids clicks.
      gain.gain.setValueAtTime(0.0001, startTime)
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * 0.15), startTime + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

      oscillator.connect(gain).connect(audioContext.destination)
      oscillator.start(startTime)
      oscillator.stop(startTime + duration + 0.02)
      startTime += duration * 0.8
    }
  } catch {
    // Audio is not available. Interface sounds are optional, so stay quiet.
  }
}