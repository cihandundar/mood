"use client"

import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'

const TRACKS = [
  { key: 'forest', label: 'Orman', file: '/sounds/forest.mp3' },
  { key: 'rain', label: 'Yağmur', file: '/sounds/rain.mp3' },
  { key: 'river', label: 'Nehir', file: '/sounds/river.mp3' },
  { key: 'wind', label: 'Rüzgar', file: '/sounds/wind.mp3' },
  { key: 'waves', label: 'Dalgalar', file: '/sounds/waves.mp3' },
] as const
type TrackKey = typeof TRACKS[number]['key']
const DEFAULT_VOLUME = 0.2

export function NatureSoundToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(DEFAULT_VOLUME)
  const [track, setTrack] = useState<TrackKey>('forest')

  // Create the audio element once; volume and track changes mutate it in place.
  useEffect(() => {
    let cancelled = false
    const storedTrack = localStorage.getItem('nature_track')
    const initialTrack = TRACKS.find(t => t.key === storedTrack) ?? TRACKS[0]
    setTrack(initialTrack.key)

    const storedVolume = Number(localStorage.getItem('nature_volume') ?? DEFAULT_VOLUME)
    const initialVolume = Number.isFinite(storedVolume)
      ? Math.min(1, Math.max(0, storedVolume))
      : DEFAULT_VOLUME
    setVolume(initialVolume)

    const audio = new Audio()
    audio.preload = 'none' // files are ~40 MB, download only when played
    audio.src = initialTrack.file
    audio.loop = true
    audio.volume = initialVolume
    audioRef.current = audio

    // Try autoplay by default on first load or if user enabled it before
    if (localStorage.getItem('nature_playing') !== 'false') {
      audio
        .play()
        .then(() => {
          if (!cancelled) setIsPlaying(true)
        })
        .catch(() => {
          // autoplay blocked by the browser
        })
    }
    setIsReady(true)

    return () => {
      cancelled = true
      audio.pause()
      audioRef.current = null
    }
  }, [])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      localStorage.setItem('nature_playing', 'false')
    } else {
      try {
        await audio.play()
        setIsPlaying(true)
        localStorage.setItem('nature_playing', 'true')
      } catch {
        // autoplay blocked or other error
      }
    }
  }

  const changeVolume = (v: number) => {
    const audio = audioRef.current
    const clamped = Math.min(1, Math.max(0, v))
    setVolume(clamped)
    if (audio) audio.volume = clamped
    localStorage.setItem('nature_volume', String(clamped))
  }

  const changeTrack = async (next: TrackKey) => {
    setTrack(next)
    localStorage.setItem('nature_track', next)
    const audio = audioRef.current
    const file = TRACKS.find(t => t.key === next)?.file || '/sounds/forest.mp3'
    if (!audio) return
    const wasPlaying = !audio.paused
    audio.pause()
    audio.src = file
    audio.load()
    audio.volume = volume
    if (wasPlaying) {
      try { await audio.play(); setIsPlaying(true) } catch { setIsPlaying(false) }
    }
  }

  const [open, setOpen] = useState(false)

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!open) return
    const onPointer = (e: Event) => {
      const target = e.target as Node | null
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('touchstart', onPointer, { passive: true })
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('touchstart', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={containerRef} className="fixed bottom-26 right-4 z-40 md:bottom-6 md:right-6">
      <button
        type="button"
        disabled={!isReady}
        onClick={() => setOpen((v) => !v)}
        className="flex size-12 items-center justify-center rounded-full border bg-popover shadow-md hover:border-primary"
        aria-label={isPlaying ? 'Doğa sesleri, çalıyor' : 'Doğa sesleri, kapalı'}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {isPlaying ? <Volume2 className="size-5 text-primary" /> : <VolumeX className="size-5 text-muted-foreground" />}
      </button>

      {open && (
        <div role="dialog" aria-label="Doğa sesleri" className="absolute bottom-full right-0 mb-3 w-64 rounded-2xl border bg-popover p-4 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-display font-semibold">Doğa sesleri</span>
            <Button size="sm" variant={isPlaying ? 'outline' : 'default'} onClick={toggle}>
              {isPlaying ? 'Durdur' : 'Başlat'}
            </Button>
          </div>
          <select
            aria-label="Ses"
            value={track}
            onChange={(e) => changeTrack(e.target.value as TrackKey)}
            className="mb-4 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
          >
            {TRACKS.map(t => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
          <label htmlFor="nature-volume" className="flex justify-between text-sm">
            Ses seviyesi
            <span className="tabular-nums">%{Math.round(volume * 100)}</span>
          </label>
          <input
            id="nature-volume"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>
      )}
    </div>
  )
}
