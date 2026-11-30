import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { getDay, TOTAL_DOORS } from '../config/days.ts'
import { useSolvedDays } from '../lib/progress.ts'
import { isPreview, isUnlocked } from '../lib/unlock.ts'
import Door, { type DoorState } from './Door.tsx'

// Fixed "random" placement of the doors, like a real advent calendar.
const ORDER = [7, 15, 1, 22, 11, 4, 18, 9, 24, 3, 13, 20, 6, 16, 2, 10, 23, 8, 14, 19, 5, 12, 21, 17]

export default function Calendar() {
  const { solved } = useSolvedDays()
  const location = useLocation()
  const [toast, setToast] = useState<string | null>((location.state as { toast?: string } | null)?.toast ?? null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const stateOf = (n: number): DoorState => {
    if (!isUnlocked(n)) return 'locked'
    if (!getDay(n)) return 'soon'
    return solved.includes(n) ? 'solved' : 'open'
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:pt-12">
      <header className="mb-8 text-center">
        <p className="text-sm font-bold tracking-[0.3em] text-gull-400 uppercase">Desember {2026}</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold text-sno drop-shadow sm:text-5xl">Guro's Julekalender</h1>
        <p className="mx-auto mt-3 max-w-md text-sno/75">
          Et nytt lite spill bak hver luke 🎄
        </p>
        {solved.length > 0 && (
          <p className="mt-3 text-sm font-semibold text-gull-200">
            {solved.length} av {TOTAL_DOORS} luker løst ⭐
          </p>
        )}
        {isPreview() && (
          <p className="mx-auto mt-3 inline-block rounded-full bg-jul-600/80 px-3 py-1 text-xs font-bold">
            Forhåndsvisning – alle luker er åpne
          </p>
        )}
      </header>

      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3">
        {ORDER.map((n) => (
          <Door key={n} day={n} state={stateOf(n)} onLocked={setToast} />
        ))}
      </div>

      <div
        role="status"
        className={`fixed inset-x-0 bottom-6 z-50 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-2xl bg-sno px-5 py-3 text-center font-semibold text-gran-900 shadow-xl transition-all duration-300 ${
          toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        {toast}
      </div>
    </main>
  )
}
