import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'jk26:'

// localStorage can throw (private mode, blocked storage) — the app must still work without it.
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    // ignore
  }
}

/** useState that is persisted to localStorage under `key`. */
export function usePersistentState<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() =>
    load<T>(key, typeof initial === 'function' ? (initial as () => T)() : initial),
  )
  useEffect(() => save(key, value), [key, value])
  return [value, setValue] as const
}

export function getSolvedDays(): number[] {
  return load<number[]>('solved', [])
}

export function useSolvedDays() {
  const [solved, setSolved] = usePersistentState<number[]>('solved', [])
  const markSolved = useCallback(
    (day: number) => setSolved((prev) => (prev.includes(day) ? prev : [...prev, day].sort((a, b) => a - b))),
    [setSolved],
  )
  return { solved, markSolved }
}

/** Clears saved state for one day (used by the "start på nytt" button). The best time is kept. */
export function resetDay(day: number) {
  remove(`day:${day}`)
  remove(`timer:${day}`)
}
