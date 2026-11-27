import { useEffect, useMemo, useRef, useState } from 'react'
import { Music, Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react'
import { PLAYLIST } from '../../data/musicData'
import useLocalStorage from '../../hooks/useLocalStorage'
import { getSampleTrackUrl } from '../../utils/sampleAudio'
import { STORAGE_KEYS } from '../../utils/storageKeys'

function formatClock(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const rest = Math.floor(seconds % 60)
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

// A real file if the track has a src, otherwise a generated sample, otherwise nothing.
function resolveSource(track) {
  if (track.src) return track.src
  if (track.recipe) return getSampleTrackUrl(track.id, track.recipe)
  return null
}

// A music player. The play button reflects what the audio element is REALLY doing,
// so if a file fails to load the player says so instead of pretending.
export default function MusicPlayer() {
  const audioRef = useRef(null)
  const playOnLoadRef = useRef(false) // start playing as soon as the next track has loaded

  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const [volume, setVolume] = useLocalStorage(STORAGE_KEYS.musicVolume, 0.7)

  const track = PLAYLIST[trackIndex]
  const source = useMemo(() => resolveSource(track), [track])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  function playAudio() {
    audioRef.current?.play().catch(() => {
      setErrorMessage('Playback was blocked or this file cannot be played.')
    })
  }

  // Switch to another track. shouldPlay = start it right away.
  function selectTrack(index, shouldPlay) {
    setErrorMessage('')
    if (index === trackIndex) {
      // Same track: just restart it.
      if (audioRef.current) audioRef.current.currentTime = 0
      if (shouldPlay) playAudio()
      return
    }
    playOnLoadRef.current = shouldPlay
    setCurrentTime(0)
    setDuration(0)
    setTrackIndex(index)
  }

  function handleTogglePlay() {
    const audio = audioRef.current
    if (!audio || !source) return
    if (audio.paused) {
      setErrorMessage('')
      playAudio()
    } else {
      audio.pause()
    }
  }

  function handlePrevious() {
    // Like most players: restart the track if it has been playing for a few seconds.
    if (currentTime > 3) {
      selectTrack(trackIndex, isPlaying)
      return
    }
    selectTrack((trackIndex - 1 + PLAYLIST.length) % PLAYLIST.length, isPlaying)
  }

  function handleNext() {
    selectTrack((trackIndex + 1) % PLAYLIST.length, isPlaying)
  }

  function handleSeek(event) {
    const time = Number(event.target.value)
    if (audioRef.current) audioRef.current.currentTime = time
    setCurrentTime(time)
  }

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-5">
      <audio
        ref={audioRef}
        src={source ?? undefined}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const length = event.currentTarget.duration
          setDuration(Number.isFinite(length) ? length : 0)
        }}
        onLoadedData={() => {
          if (playOnLoadRef.current) {
            playOnLoadRef.current = false
            playAudio()
          }
        }}
        onEnded={() => selectTrack((trackIndex + 1) % PLAYLIST.length, true)}
        onError={() => {
          setIsPlaying(false)
          setErrorMessage('Could not load this audio file. Check its path in src/data/musicData.js.')
        }}
      />

      {/* Album art, title and artist */}
      <div className="flex flex-col items-center text-center">
        {track.artworkSrc ? (
          <img
            src={track.artworkSrc}
            alt={`Cover of ${track.album}`}
            loading="lazy"
            className="size-36 rounded-control border border-line object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={`Album artwork for ${track.album}`}
            className="grid size-36 place-items-center rounded-control border border-line text-ink/40"
            style={track.artwork}
          >
            <Music size={40} strokeWidth={1.25} aria-hidden="true" />
          </div>
        )}
        <h1 className="mt-3 text-base font-medium">{track.title}</h1>
        <p className="text-sm text-ink-muted">{track.artist}</p>
        <p className="text-xs text-ink-muted">{track.album}</p>
        {!track.src && <p className="mt-1 text-xs text-ink-muted">Sample tone, generated in your browser</p>}
      </div>

      {/* Progress */}
      <div>
        <input
          type="range"
          aria-label="Seek"
          aria-valuetext={`${formatClock(currentTime)} of ${formatClock(duration)}`}
          min="0"
          max={duration || 1}
          step="0.1"
          value={Math.min(currentTime, duration || 1)}
          disabled={!duration}
          onChange={handleSeek}
          className="w-full accent-ink disabled:opacity-40"
        />
        <div className="flex justify-between text-xs tabular-nums text-ink-muted">
          <span>{formatClock(currentTime)}</span>
          <span>{formatClock(duration)}</span>
        </div>
      </div>

      {/* Transport controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="Previous track"
          onClick={handlePrevious}
          className="grid size-10 place-items-center rounded-control transition-colors hover:bg-ink/5"
        >
          <SkipBack size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          disabled={!source}
          onClick={handleTogglePlay}
          className="grid size-12 place-items-center rounded-full bg-ink text-desktop transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {isPlaying ? <Pause size={22} aria-hidden="true" /> : <Play size={22} aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-label="Next track"
          onClick={handleNext}
          className="grid size-10 place-items-center rounded-control transition-colors hover:bg-ink/5"
        >
          <SkipForward size={20} aria-hidden="true" />
        </button>
      </div>

      {!source && (
        <p role="alert" className="text-center text-sm text-ink-muted">
          This track has no audio file yet. Add one in src/data/musicData.js.
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="text-center text-sm">
          {errorMessage}
        </p>
      )}

      {/* Volume */}
      <div className="flex items-center gap-3">
        <VolumeIcon size={18} aria-hidden="true" className="shrink-0 text-ink-muted" />
        <input
          type="range"
          aria-label="Volume"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="min-w-0 flex-1 accent-ink"
        />
      </div>

      {/* Playlist */}
      <section aria-labelledby="playlist-heading">
        <h2 id="playlist-heading" className="text-sm font-medium">
          Playlist
        </h2>
        <ul className="mt-2 list-none space-y-0.5 p-0">
          {PLAYLIST.map((item, index) => {
            const isCurrent = index === trackIndex
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => selectTrack(index, true)}
                  className={`flex w-full items-center gap-3 rounded-control px-3 py-2 text-left transition-colors ${
                    isCurrent ? 'bg-ink/10' : 'hover:bg-ink/5'
                  }`}
                >
                  <span className="grid w-5 shrink-0 place-items-center text-xs text-ink-muted">
                    {isCurrent && isPlaying ? <Volume2 size={14} aria-label="Now playing" /> : index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm">{item.title}</span>
                    <span className="block truncate text-xs text-ink-muted">{item.artist}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}