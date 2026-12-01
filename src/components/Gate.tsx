import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { withAnswer } from '../content/questions.ts'
import { isCorrect, type DoorQuestion } from '../lib/answers.ts'
import { usePersistentState } from '../lib/progress.ts'
import { isPreview } from '../lib/unlock.ts'

const MAX_TRIES = 2
const LOCKOUT_MS = 5 * 60 * 1000

const MONTHS = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember']
const YEARS = Array.from({ length: 12 }, (_, i) => 2026 - i)

interface GateState {
  passed: boolean
  failures: number
  lockedUntil: number
}

interface Props {
  day: number
  question: DoorQuestion
  children: ReactNode
}

const fieldClass =
  'w-full rounded-xl border-2 border-gran-700/30 bg-white px-3 py-3 text-lg text-gran-900 focus:border-gull-500 focus:outline-none'

/** Day / month / year dropdowns in Norwegian order. The browser's own date picker follows the OS locale. */
function DatePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [y = '', m = '', d = ''] = value ? value.split('-') : []
  const [parts, setParts] = useState({ d, m, y })
  const update = (next: Partial<typeof parts>) => {
    const p = { ...parts, ...next }
    setParts(p)
    onChange(p.d && p.m && p.y ? `${p.y}-${p.m}-${p.d}` : '')
  }
  return (
    <div className="mt-5 grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
      <select value={parts.d} onChange={(e) => update({ d: e.target.value })} className={fieldClass} aria-label="Dag">
        <option value="">Dag</option>
        {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map((v) => (
          <option key={v} value={v}>
            {Number(v)}.
          </option>
        ))}
      </select>
      <select value={parts.m} onChange={(e) => update({ m: e.target.value })} className={fieldClass} aria-label="Måned">
        <option value="">Måned</option>
        {MONTHS.map((name, i) => (
          <option key={name} value={String(i + 1).padStart(2, '0')}>
            {name}
          </option>
        ))}
      </select>
      <select value={parts.y} onChange={(e) => update({ y: e.target.value })} className={fieldClass} aria-label="År">
        <option value="">År</option>
        {YEARS.map((v) => (
          <option key={v} value={String(v)}>
            {v}
          </option>
        ))}
      </select>
    </div>
  )
}

/** Asks a question before showing the door's puzzle. Two wrong answers lock it for five minutes. */
export default function Gate({ day, question, children }: Props) {
  const [state, setState] = usePersistentState<GateState>(`gate:${day}`, { passed: false, failures: 0, lockedUntil: 0 })
  const [input, setInput] = useState('')
  const [shake, setShake] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const locked = state.lockedUntil > now

  // Tick while locked so the countdown updates and the form comes back by itself.
  useEffect(() => {
    if (!locked) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [locked])

  if (state.passed) return <>{children}</>

  const check = (value: string) => {
    if (locked || !value.trim()) return
    if (isCorrect(withAnswer(day), value)) {
      setState({ passed: true, failures: 0, lockedUntil: 0 })
      return
    }
    setShake(true)
    setTimeout(() => setShake(false), 400)
    // Keep a picked date so a near miss can be adjusted; clear typed answers.
    if (question.type !== 'date') setInput('')
    setState((s) => {
      // A finished lockout starts a fresh round of tries.
      const failures = (s.lockedUntil && s.lockedUntil <= Date.now() ? 0 : s.failures) + 1
      return failures >= MAX_TRIES
        ? { passed: false, failures: 0, lockedUntil: Date.now() + LOCKOUT_MS }
        : { ...s, failures, lockedUntil: 0 }
    })
    setNow(Date.now())
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    check(input)
  }

  const remaining = Math.max(0, state.lockedUntil - now)
  const mm = Math.floor(remaining / 60000)
  const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0')
  const triesLeft = MAX_TRIES - state.failures

  return (
    <div className="mx-auto max-w-md">
      <form
        onSubmit={submit}
        className={`rounded-3xl border-4 border-gull-400 bg-sno p-6 text-center text-gran-900 shadow-2xl ${shake ? 'animate-shake' : 'animate-pop'}`}
      >
        <div className="text-5xl">{locked ? '🔒' : '🔐'}</div>
        <p className="mt-2 text-xs font-bold tracking-[0.2em] text-jul-600 uppercase">Svar for å åpne luken</p>
        <h2 className="mt-3 font-display text-2xl leading-snug font-semibold">{question.question}</h2>

        {locked ? (
          <p className="mt-5 rounded-2xl bg-jul-600/10 px-4 py-3 font-semibold text-jul-700">
            For mange feil svar! Prøv igjen om {mm}:{ss} ⏳
          </p>
        ) : (
          <>
            {question.type === 'choice' ? (
              <div className="mt-5 flex gap-3">
                {question.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => check(option)}
                    className="flex-1 rounded-full bg-jul-600 px-5 py-3 text-lg font-bold text-sno hover:bg-jul-500"
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              <>
                {question.type === 'date' ? (
                  <DatePicker value={input} onChange={setInput} />
                ) : (
                  <input
                    type="text"
                    inputMode={question.type === 'number' ? 'numeric' : undefined}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    autoComplete="off"
                    autoCorrect="off"
                    className={`mt-5 ${fieldClass}`}
                    placeholder="Ditt svar …"
                    aria-label="Svar"
                  />
                )}
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="mt-4 w-full rounded-full bg-jul-600 px-5 py-3 font-bold text-sno hover:bg-jul-500 disabled:opacity-40"
                >
                  Åpne luken 🎁
                </button>
              </>
            )}
            {state.failures > 0 && (
              <p className="mt-3 text-sm font-semibold text-jul-600">
                Feil svar! Du har {triesLeft} forsøk igjen før luken låses i 5 minutter.
              </p>
            )}
          </>
        )}
      </form>

      {isPreview() && (
        <button
          type="button"
          onClick={() => setState({ passed: true, failures: 0, lockedUntil: 0 })}
          className="mx-auto mt-4 block rounded-full px-4 py-2 text-sm font-semibold text-gull-400 hover:text-gull-200"
        >
          Hopp over spørsmålet (forhåndsvisning)
        </button>
      )}
    </div>
  )
}
