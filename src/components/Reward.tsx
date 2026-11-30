import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'

const BITS = ['⭐', '❄️', '🎄', '❤️', '✨', '🎁']

interface Props {
  day: number
  message?: string
  onClose: () => void
}

export default function Reward({ day, message, onClose }: Props) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        bit: BITS[i % BITS.length],
        left: `${(i * 29) % 100}%`,
        duration: 2.8 + ((i * 7) % 30) / 10,
        delay: ((i * 5) % 20) / 10,
        drift: `${((i * 23) % 80) - 40}px`,
      })),
    [],
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gran-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {confetti.map((c, i) => (
          <span
            key={i}
            className="absolute -top-10 animate-fall text-2xl"
            style={
              {
                left: c.left,
                animationDuration: `${c.duration}s`,
                animationDelay: `${c.delay}s`,
                animationIterationCount: 2,
                '--drift': c.drift,
              } as CSSProperties
            }
          >
            {c.bit}
          </span>
        ))}
      </div>
      <div className="relative w-full max-w-sm animate-pop rounded-3xl border-4 border-gull-400 bg-sno p-6 text-center text-gran-900 shadow-2xl">
        <div className="text-5xl">🎉</div>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-jul-600">Luke {day} løst!</h2>
        <p className="mt-4 text-lg leading-relaxed whitespace-pre-line">{message ?? 'Gratulerer! Godt jobbet 🎄'}</p>
        <div className="mt-6 flex flex-col gap-2">
          <Link to="/" className="rounded-full bg-jul-600 px-5 py-3 font-bold text-sno hover:bg-jul-500">
            Tilbake til kalenderen
          </Link>
          <button type="button" onClick={onClose} className="rounded-full px-5 py-2 font-semibold text-gran-700 hover:bg-gran-900/5">
            Se på puslespillet
          </button>
        </div>
      </div>
    </div>
  )
}
