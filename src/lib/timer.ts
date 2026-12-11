import { useCallback, useEffect, useRef, useState } from 'react'
import { usePersistentState } from './progress.ts'

/** The current try at a day: time spent so far, and whether it has been solved. */
export interface Attempt {
  elapsed: number
  done: boolean
}

export const attemptKey = (day: number) => `timer:${day}`
export const bestKey = (day: number) => `best:${day}`

const TICK_MS = 1000

/** "4:07", or "1:02:09" past an hour. */
export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

/**
 * Times one try at a day while `active`. Only time with the tab visible counts, so leaving
 * the puzzle open overnight doesn't ruin the time. The try is saved, so a reload continues it.
 */
export function useAttemptTimer(day: number, active: boolean) {
  const [attempt, setAttempt] = usePersistentState<Attempt>(attemptKey(day), { elapsed: 0, done: false })
  const [best, setBest] = usePersistentState<number | null>(bestKey(day), null)
  const [newBest, setNewBest] = useState(false)
  const running = active && !attempt.done
  // Start of the time not yet added to `attempt.elapsed`; null while paused.
  const since = useRef<number | null>(null)
  // Games can report "solved" more than once before the next render.
  const finished = useRef(false)

  /** Folds the time since the last tick into the saved total. */
  const flush = useCallback(() => {
    if (since.current === null) return 0
    const now = Date.now()
    const delta = now - since.current
    since.current = now
    return delta
  }, [])

  useEffect(() => {
    if (!running) return
    const visible = () => document.visibilityState === 'visible'
    since.current = visible() ? Date.now() : null
    const tick = () => {
      const delta = flush()
      if (delta) setAttempt((a) => (a.done ? a : { ...a, elapsed: a.elapsed + delta }))
    }
    const onVisibility = () => {
      if (visible()) since.current = Date.now()
      else {
        tick()
        since.current = null
      }
    }
    const t = setInterval(tick, TICK_MS)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      tick()
      since.current = null
      clearInterval(t)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [running, flush, setAttempt])

  /** Stops the clock and keeps the time if it beats the best one. */
  const finish = useCallback(() => {
    if (!running || finished.current) return
    finished.current = true
    const final = attempt.elapsed + flush()
    since.current = null
    setAttempt({ elapsed: final, done: true })
    if (best === null || final < best) {
      setBest(final)
      setNewBest(true)
    }
  }, [running, attempt.elapsed, best, flush, setAttempt, setBest])

  return { elapsed: attempt.elapsed, done: attempt.done, running, best, newBest, finish }
}
