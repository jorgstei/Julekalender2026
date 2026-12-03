import { Link } from 'react-router'
import { getDay } from '../config/days.ts'

export type DoorState = 'locked' | 'open' | 'solved' | 'soon'

const GAME_ICONS = { sudoku: '🔢', jigsaw: '🧩', crossword: '✏️', murdoku: '🔎', queens: '👑' }

// A little colour variety, like printed calendar doors.
const TINTS = ['bg-jul-600', 'bg-gran-700', 'bg-jul-700', 'bg-gran-600']

interface Props {
  day: number
  state: DoorState
  onLocked: (message: string) => void
}

export default function Door({ day, state, onLocked }: Props) {
  const base =
    'relative flex aspect-square flex-col items-center justify-center rounded-xl border-2 font-display transition-transform select-none'
  const config = getDay(day)

  if (state === 'open' || state === 'solved') {
    const solved = state === 'solved'
    return (
      <Link
        to={`/luke/${day}`}
        className={`${base} ${
          solved
            ? 'border-gull-400/60 bg-gran-800/90 text-gull-200'
            : `${TINTS[day % TINTS.length]} animate-glow border-gull-400 text-sno hover:scale-105 active:scale-95`
        }`}
        aria-label={`Luke ${day}${solved ? ' (løst)' : ''}`}
      >
        <span className="text-3xl font-extrabold sm:text-4xl">{day}</span>
        {solved ? (
          <span className="absolute top-1 right-1.5 text-sm">⭐</span>
        ) : (
          config && <span className="absolute bottom-1 text-xs opacity-80">{GAME_ICONS[config.type]}</span>
        )}
      </Link>
    )
  }

  const message =
    state === 'locked'
      ? `Tålmodighet! Luke ${day} åpner ${day}. desember 🎁`
      : `Luke ${day} er ikke helt ferdig ennå – kom tilbake snart! 🎅`

  return (
    <button
      type="button"
      onClick={() => onLocked(message)}
      className={`${base} border-sno/15 bg-gran-950/60 text-sno/45 hover:text-sno/70`}
      aria-label={`Luke ${day} (låst)`}
    >
      <span className="text-3xl font-extrabold sm:text-4xl">{day}</span>
      <span className="absolute bottom-1 text-[10px] opacity-70">{state === 'locked' ? '🔒' : '🎁'}</span>
    </button>
  )
}
