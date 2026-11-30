import { useEffect, useMemo, useState } from 'react'
import { usePersistentState } from '../../lib/progress.ts'
import type { GameProps } from '../types.ts'
import { peers } from './solver.ts'

interface Props extends GameProps {
  puzzle: string
  solution: string
}

interface SudokuState {
  values: string
  /** Bitmask of pencil marks per cell (bit n = digit n). */
  notes: number[]
}

const PEERS = Array.from({ length: 81 }, (_, i) => peers(i))
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export default function Sudoku({ day, puzzle, solution, solved, onSolved, showAnswer }: Props) {
  const [state, setState] = usePersistentState<SudokuState>(`day:${day}`, () => ({
    values: puzzle,
    notes: Array(81).fill(0),
  }))
  const [selected, setSelected] = useState<number | null>(null)
  const [pencil, setPencil] = useState(false)
  const { values, notes } = state
  const done = solved || values === solution

  useEffect(() => {
    if (values === solution) onSolved()
  }, [values, solution, onSolved])

  const conflicts = useMemo(() => {
    const out = new Set<number>()
    for (let i = 0; i < 81; i++) {
      if (values[i] !== '.' && PEERS[i].some((p) => values[p] === values[i])) out.add(i)
    }
    return out
  }, [values])

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const ch of values) c[ch] = (c[ch] ?? 0) + 1
    return c
  }, [values])

  const input = (digit: number | null) => {
    if (selected === null || done || puzzle[selected] !== '.') return
    setState((s) => {
      const vals = s.values.split('')
      const nts = [...s.notes]
      if (digit === null) {
        vals[selected] = '.'
        nts[selected] = 0
      } else if (pencil && vals[selected] === '.') {
        nts[selected] ^= 1 << digit
      } else {
        vals[selected] = vals[selected] === String(digit) ? '.' : String(digit)
        // Placing a digit clears the same pencil mark from its peers.
        if (vals[selected] !== '.') for (const p of PEERS[selected]) nts[p] &= ~(1 << digit)
      }
      return { values: vals.join(''), notes: nts }
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') input(Number(e.key))
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') input(null)
      else if (e.key === 'n' || e.key === 'N') setPencil((p) => !p)
      else if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        setSelected((s) => {
          const i = s ?? 40
          const r = Math.floor(i / 9)
          const c = i % 9
          if (e.key === 'ArrowUp') return ((r + 8) % 9) * 9 + c
          if (e.key === 'ArrowDown') return ((r + 1) % 9) * 9 + c
          if (e.key === 'ArrowLeft') return r * 9 + ((c + 8) % 9)
          return r * 9 + ((c + 1) % 9)
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const selVal = selected !== null ? values[selected] : '.'

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4">
      <div className="grid w-full grid-cols-9 overflow-hidden rounded-lg border-[3px] border-gran-950 bg-sno shadow-xl">
        {values.split('').map((v, i) => {
          const r = Math.floor(i / 9)
          const c = i % 9
          const given = puzzle[i] !== '.'
          // Demo mode: cells that are empty or wrong show the correct digit in blue.
          const reveal = !!showAnswer && !given && v !== solution[i]
          const isSel = selected === i
          const related = selected !== null && PEERS[selected].includes(i)
          const sameDigit = v !== '.' && v === selVal
          const bg = isSel
            ? 'bg-gull-400'
            : sameDigit
              ? 'bg-gull-200'
              : related
                ? 'bg-gran-700/10'
                : 'bg-transparent'
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(i)}
              className={`relative flex aspect-square items-center justify-center border-gran-900/25 text-[min(6.5vw,1.6rem)] leading-none ${bg} ${
                c % 3 === 2 && c !== 8 ? 'border-r-2 border-r-gran-950' : c !== 8 ? 'border-r' : ''
              } ${r % 3 === 2 && r !== 8 ? 'border-b-2 border-b-gran-950' : r !== 8 ? 'border-b' : ''} ${
                given ? 'font-extrabold text-gran-950' : reveal ? 'font-bold text-sky-600' : conflicts.has(i) ? 'font-bold text-jul-500' : 'font-semibold text-gran-600'
              } ${done ? 'cursor-default' : ''}`}
              aria-label={`Rad ${r + 1}, kolonne ${c + 1}${v !== '.' ? `: ${v}` : ''}`}
            >
              {reveal ? (
                solution[i]
              ) : v !== '.' ? (
                v
              ) : notes[i] ? (
                <span className="grid h-full w-full grid-cols-3 p-px text-[min(2.3vw,0.6rem)] leading-none font-semibold text-gran-700/80">
                  {DIGITS.map((d) => (
                    <span key={d} className="flex items-center justify-center">
                      {notes[i] & (1 << d) ? d : ''}
                    </span>
                  ))}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {!done && (
        <>
          <div className="grid w-full grid-cols-9 gap-1">
            {DIGITS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => input(d)}
                disabled={counts[String(d)] >= 9}
                className="aspect-[3/4] rounded-lg bg-sno text-xl font-extrabold text-gran-900 shadow active:scale-95 disabled:opacity-30"
              >
                {d}
              </button>
            ))}
          </div>
          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={() => setPencil((p) => !p)}
              className={`flex-1 rounded-full px-4 py-2.5 font-bold transition ${
                pencil ? 'bg-gull-400 text-gran-950' : 'bg-gran-950/40 text-sno'
              }`}
            >
              ✏️ Notater {pencil ? 'på' : 'av'}
            </button>
            <button type="button" onClick={() => input(null)} className="flex-1 rounded-full bg-gran-950/40 px-4 py-2.5 font-bold text-sno">
              ⌫ Visk ut
            </button>
          </div>
          <p className="text-center text-sm text-sno/60">
            Fyll ut rutenettet slik at hver rad, kolonne og hver 3×3-boks inneholder tallene 1–9.
          </p>
        </>
      )}
    </div>
  )
}
