// Door N opens on December N, 2026, Norwegian time.
//
// Overrides for testing (stored for the rest of the browser session):
//   ?preview=1            → all doors open
//   ?date=2026-12-05      → pretend today is that date
//   ?preview=0            → clear overrides
// In `npm run dev` all doors are open unless ?date is given.

export const YEAR = 2026

interface Overrides {
  preview?: boolean
  date?: string
}

const KEY = 'jk26:overrides'

function readOverrides(): Overrides {
  let stored: Overrides = {}
  try {
    stored = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Overrides
  } catch {
    // ignore
  }
  const params = new URLSearchParams(window.location.search)
  if (params.get('preview') === '0') stored = {}
  if (params.get('preview') === '1') stored.preview = true
  const date = params.get('date')
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) stored.date = date
  try {
    sessionStorage.setItem(KEY, JSON.stringify(stored))
  } catch {
    // ignore
  }
  return stored
}

const overrides = readOverrides()

/** Today's date in Europe/Oslo as YYYY-MM-DD. */
export function todayInOslo(): string {
  if (overrides.date) return overrides.date
  // sv-SE formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date())
}

export function isPreview(): boolean {
  return !!overrides.preview || (import.meta.env.DEV && !overrides.date)
}

export function isUnlocked(day: number): boolean {
  if (isPreview()) return true
  const opens = `${YEAR}-12-${String(day).padStart(2, '0')}`
  return todayInOslo() >= opens
}
