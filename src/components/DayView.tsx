import { useEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { GAME_NAMES, getDay, type Day } from '../config/days.ts'
import { resetDay, useSolvedDays } from '../lib/progress.ts'
import { isPreview, isUnlocked } from '../lib/unlock.ts'
import type { GameProps } from '../games/types.ts'
import Sudoku from '../games/sudoku/Sudoku.tsx'
import Jigsaw from '../games/jigsaw/Jigsaw.tsx'
import Crossword from '../games/crossword/Crossword.tsx'
import Murdoku from '../games/murdoku/Murdoku.tsx'
import Queens from '../games/queens/Queens.tsx'
import Reward from './Reward.tsx'
import Gate from './Gate.tsx'
import { questions } from '../content/questions.ts'
import { formatTime, useAttemptTimer } from '../lib/timer.ts'

function Game({ config, ...props }: GameProps & { config: Day }) {
  switch (config.type) {
    case 'sudoku':
      return <Sudoku {...props} puzzle={config.puzzle} solution={config.solution} />
    case 'jigsaw':
      return <Jigsaw {...props} image={config.image} pieces={config.pieces} />
    case 'crossword':
      return <Crossword {...props} data={config.crossword} />
    case 'murdoku':
      return <Murdoku {...props} data={config.case} />
    case 'queens':
      return <Queens {...props} puzzle={config.puzzle} />
  }
}

/**
 * Shows the clock above the game. It mounts inside the door question, so the clock only
 * starts once the puzzle is visible. `children` keeps its identity between ticks, so the
 * game itself doesn't re-render every second.
 */
function Timed({ day, active, finishRef, children }: { day: number; active: boolean; finishRef: RefObject<() => void>; children: ReactNode }) {
  const { elapsed, done, running, best, newBest, finish } = useAttemptTimer(day, active)
  useEffect(() => {
    finishRef.current = finish
  }, [finishRef, finish])

  const showClock = running || done
  return (
    <>
      {(showClock || best !== null) && (
        <p className="mx-auto mb-4 flex w-fit items-center gap-3 rounded-full bg-gran-950/40 px-4 py-1.5 text-sm font-semibold tabular-nums">
          {showClock && (
            <span className={done ? 'text-gull-200' : 'text-sno/90'} aria-label="Tid">
              ⏱ {formatTime(elapsed)}
            </span>
          )}
          {best !== null && (
            <span className="text-sno/60">
              {newBest ? <span className="font-bold text-gull-400">🏆 Ny rekord!</span> : <>Beste tid: {formatTime(best)}</>}
            </span>
          )}
        </p>
      )}
      {children}
    </>
  )
}

export default function DayView() {
  const day = Number(useParams().day)
  const config = getDay(day)
  const { solved, markSolved } = useSolvedDays()
  const [showReward, setShowReward] = useState(false)
  // Bumping the key remounts the game so it re-reads (now cleared) saved state.
  const [gameKey, setGameKey] = useState(0)
  // After a restart the day stays solved (star, calendar), but the game itself must be playable again.
  const [replaying, setReplaying] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  // Set by <Timed>; stops the clock when the game reports it is solved.
  const finishTimer = useRef<() => void>(() => {})

  if (!config) return <Navigate to="/" replace state={{ toast: `Luke ${day} er ikke klar ennå 🎅` }} />
  if (!isUnlocked(day)) return <Navigate to="/" replace state={{ toast: `Tålmodighet! Luke ${day} åpner ${day}. desember 🎁` }} />

  const isSolved = solved.includes(day)

  const handleSolved = () => {
    finishTimer.current()
    if (!isSolved) {
      markSolved(day)
      setShowReward(true)
    }
  }

  const playing = !isSolved || replaying
  const game = (
    <Timed key={gameKey} day={day} active={playing} finishRef={finishTimer}>
      <Game config={config} day={day} solved={!playing} onSolved={handleSolved} showAnswer={showAnswer} />
    </Timed>
  )

  const restart = () => {
    resetDay(day)
    setReplaying(true)
    setGameKey((k) => k + 1)
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pt-4 pb-16">
      <nav className="mb-4 flex items-center justify-between">
        <Link to="/" className="rounded-full bg-gran-950/40 px-4 py-2 text-sm font-bold text-sno/90 hover:bg-gran-950/60">
          ← Kalender
        </Link>
        <div className="flex items-center gap-1">
          {isPreview() && (
            <button
              type="button"
              onClick={() => setShowAnswer((s) => !s)}
              aria-pressed={showAnswer}
              className={`rounded-full px-3 py-2 text-sm font-bold ${showAnswer ? 'bg-gull-400 text-gran-950' : 'text-gull-400 hover:text-gull-200'}`}
            >
              🔑 {showAnswer ? 'Skjul fasit' : 'Vis fasit'}
            </button>
          )}
          <button type="button" onClick={restart} className="rounded-full px-3 py-2 text-sm font-semibold text-sno/60 hover:text-sno">
            ↺ Start på nytt
          </button>
        </div>
      </nav>

      <header className="mb-5 text-center">
        <p className="text-sm font-bold tracking-[0.25em] text-gull-400 uppercase">{GAME_NAMES[config.type]}</p>
        <h1 className="font-display text-4xl font-extrabold">Luke {day}</h1>
      </header>

      {isSolved && (
        <p className="mx-auto mb-5 w-fit rounded-2xl border border-gull-400/50 bg-gran-950/40 px-4 py-2 text-sm font-semibold text-gull-200">
          ⭐ Løst!
        </p>
      )}

      {questions[day] ? (
        <Gate day={day} question={questions[day]}>
          {game}
        </Gate>
      ) : (
        game
      )}

      {showReward && <Reward day={day} onClose={() => setShowReward(false)} />}
    </main>
  )
}
