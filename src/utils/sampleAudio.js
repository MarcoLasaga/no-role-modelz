// Builds short original sample tracks entirely from code, so the Music Player works
// without any audio files. Each track is a looping arpeggio rendered as a WAV file in memory.

const SAMPLE_RATE = 22050
const urlCache = new Map() // trackId -> blob URL, so each track is only built once

function writeText(view, offset, text) {
  for (let index = 0; index < text.length; index += 1) {
    view.setUint8(offset + index, text.charCodeAt(index))
  }
}

function renderWav({ notes, noteSeconds, loops }) {
  const samplesPerNote = Math.floor(SAMPLE_RATE * noteSeconds)
  const totalNotes = notes.length * loops
  const totalSamples = samplesPerNote * totalNotes
  const fadeSamples = SAMPLE_RATE * 0.5
  const padFrequency = notes[0] / 2 // a soft low note underneath the arpeggio
  const pcm = new Int16Array(totalSamples)

  for (let noteIndex = 0; noteIndex < totalNotes; noteIndex += 1) {
    const frequency = notes[noteIndex % notes.length]
    for (let i = 0; i < samplesPerNote; i += 1) {
      const sampleIndex = noteIndex * samplesPerNote + i
      const t = i / SAMPLE_RATE

      // Quick attack, gentle decay.
      const envelope = Math.min(1, t / 0.02) * Math.exp((-3 * t) / noteSeconds)
      const tone = Math.sin(2 * Math.PI * frequency * t) + 0.3 * Math.sin(2 * Math.PI * frequency * 2 * t)
      const pad = 0.25 * Math.sin((2 * Math.PI * padFrequency * sampleIndex) / SAMPLE_RATE)

      // Fade the whole track in and out so it starts and ends softly.
      const fade = Math.min(1, sampleIndex / fadeSamples, (totalSamples - sampleIndex) / fadeSamples)

      pcm[sampleIndex] = Math.round((tone * envelope * 0.45 + pad * 0.4) * fade * 32767 * 0.6)
    }
  }

  // WAV file = 44-byte header + the raw samples.
  const buffer = new ArrayBuffer(44 + pcm.length * 2)
  const view = new DataView(buffer)
  writeText(view, 0, 'RIFF')
  view.setUint32(4, 36 + pcm.length * 2, true)
  writeText(view, 8, 'WAVE')
  writeText(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeText(view, 36, 'data')
  view.setUint32(40, pcm.length * 2, true)
  pcm.forEach((sample, index) => view.setInt16(44 + index * 2, sample, true))

  return new Blob([buffer], { type: 'audio/wav' })
}

// Returns a playable URL for a generated track (built on first use).
export function getSampleTrackUrl(trackId, recipe) {
  if (!urlCache.has(trackId)) {
    urlCache.set(trackId, URL.createObjectURL(renderWav(recipe)))
  }
  return urlCache.get(trackId)
}