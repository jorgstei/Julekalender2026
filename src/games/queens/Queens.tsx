import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { load, save, usePersistentState } from '../../lib/progress.ts'
import type { GameProps } from '../types.ts'
import { conflicts, isSolved, regionGrid, type Mark, type QueensPuzzle } from './model.ts'

interface Props extends GameProps {
  puzzle: QueensPuzzle
}

// Christmas tones, light enough for a dark crown to stand out on all of them.
const REGION_COLORS = [
  '#e9a7a1', // tyttebær
  '#a3cfa9', // gran
  '#f3d47e', // gull
  '#bcd9ec', // is
  '#f5b789', // klementin
  '#cdaad0', // gløgg
  '#f6c9d8', // polkagris
  '#d8b68f', // pepperkake
  '#e7e3da', // snø
  '#93cbc3', // furu
]

const CONFLICT_BG = 'repeating-linear-gradient(-45deg, rgb(214 58 47 / 0.55) 0 4px, transparent 4px 9px)'
const NEXT: Record<Mark, Mark> = { '.': 'x', x: 'q', q: '.' }

export default function Queens({ day, puzzle, solved, onSolved, showAnswer }: Props) {
  const n = puzzle.regions.length
  const regions = useMemo(() => regionGrid(puzzle.regions), [puzzle])
  const [marks, setMarks] = usePersistentState<string>(`day:${day}`, () => '.'.repeat(n * n))
  const [autoX, setAutoXState] = useState(() => load('queens:autoX', true))
  const history = useRef<string[]>([])
  // While the pointer is down after turning an empty cell into ✕, swiping crosses out more cells.
  const swipe = useRef<{ active: boolean; last: number }>({ active: false, last: -1 })

  const complete = isSolved(marks, regions, n)
  const done = solved || complete

  useEffect(() => {
    if (complete) onSolved()
  }, [complete, onSolved])

  const bad = useMemo(() => conflicts(marks, regions, n), [marks, regions, n])

  /** Cells a queen rules out – shown as faint ✕ when auto-kryss is on. */
  const ruledOut = useMemo(() => {
    const out = new Set<number>()
    if (!autoX) return out
    for (let q = 0; q < n * n; q++) {
      if (marks[q] !== 'q') continue
      const qr = Math.floor(q / n)
      const qc = q % n
      for (let k = 0; k < n * n; k++) {
        const r = Math.floor(k / n)
        const c = k % n
        if (k !== q && (r === qr || c === qc || regions[k] === regions[q] || (Math.abs(r - qr) <= 1 && Math.abs(c - qc) <= 1)))
          out.add(k)
      }
    }
    return out
  }, [autoX, marks, regions, n])

  // Latest marks for the window listeners, which can fire several times between renders.
  const latest = useRef(marks)
  latest.current = marks

  const update = (fn: (m: string[]) => void) => {
    const prev = latest.current
    const next = prev.split('')
    fn(next)
    const s = next.join('')
    if (s === prev) return
    history.current.push(prev)
    latest.current = s
    setMarks(s)
  }

  const cycle = (k: number) => {
    if (done) return
    const next = NEXT[latest.current[k] as Mark]
    swipe.current = { active: next === 'x', last: k }
    update((m) => (m[k] = next))
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, k: number) => {
    if (e.button !== 0) return
    e.preventDefault()
    // Touch gets implicit pointer capture on the first cell; release it so we can track the swipe.
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    cycle(k)
  }

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!swipe.current.active) return
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-cell]')
      if (!el) return
      const k = Number(el.dataset.cell)
      if (k === swipe.current.last) return
      swipe.current.last = k
      update((m) => {
        if (m[k] === '.') m[k] = 'x'
      })
    }
    const onUp = () => (swipe.current.active = false)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  })

  const undo = () => {
    const prev = history.current.pop()
    if (prev !== undefined) setMarks(prev)
  }

  const clear = () => {
    if (marks === '.'.repeat(n * n)) return
    history.current.push(marks)
    setMarks('.'.repeat(n * n))
  }

  const setAutoX = (on: boolean) => {
    setAutoXState(on)
    save('queens:autoX', on)
  }

  const placed = [...marks].filter((m) => m === 'q').length
  const thick = '2.5px solid #081a11'
  const thin = '1px solid rgb(15 42 29 / 0.25)'

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4">
      <div className="flex w-full items-center justify-between text-sm text-sno/70">
        <span>
          {placed} / {n} 👑
        </span>
        {!done && (
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={autoX} onChange={(e) => setAutoX(e.target.checked)} className="accent-gull-400" />
            Vis utelukkede ruter
          </label>
        )}
      </div>

      <div
        className="grid w-full touch-none overflow-hidden rounded-lg border-[3px] border-gran-950 shadow-xl select-none"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {[...marks].map((m, k) => {
          const r = Math.floor(k / n)
          const c = k % n
          const g = regions[k]
          const answer = !!showAnswer && puzzle.solution[r] === c && m !== 'q'
          const conflict = bad.has(k)
          const style: CSSProperties = {
            backgroundColor: REGION_COLORS[g % REGION_COLORS.length],
            backgroundImage: conflict ? CONFLICT_BG : undefined,
            borderRight: c === n - 1 ? undefined : regions[k + 1] !== g ? thick : thin,
            borderBottom: r === n - 1 ? undefined : regions[k + n] !== g ? thick : thin,
          }
          return (
            <button
              key={k}
              type="button"
              data-cell={k}
              style={style}
              onPointerDown={(e) => onPointerDown(e, k)}
              // Keyboard (Enter/Space) arrives as a click with detail 0; mouse/touch is handled on pointer down.
              onClick={(e) => e.detail === 0 && cycle(k)}
              className={`flex aspect-square items-center justify-center leading-none ${n >= 9 ? 'text-[min(6vw,1.6rem)]' : 'text-[min(7vw,1.8rem)]'} ${
                done ? 'cursor-default' : 'cursor-pointer'
              }`}
              aria-label={`Rad ${r + 1}, kolonne ${c + 1}${m === 'q' ? ': dronning' : m === 'x' ? ': kryss' : ''}`}
            >
              {m === 'q' ? (
                <span className={conflict ? 'animate-shake' : done ? 'animate-pop' : ''}>👑</span>
              ) : answer ? (
                <span className="rounded-full opacity-70 ring-4 ring-sky-500">👑</span>
              ) : m === 'x' ? (
                <span className="text-[0.7em] font-extrabold text-gran-950/60">✕</span>
              ) : ruledOut.has(k) && !done ? (
                <span className="text-[0.55em] font-bold text-gran-950/25">✕</span>
              ) : null}
            </button>
          )
        })}
      </div>

      {done ? (
        <p className="rounded-2xl border border-gull-400/50 bg-gran-950/40 px-4 py-2 text-center font-semibold text-gull-200">
          Alle dronningene står trygt! 👑🎄
        </p>
      ) : (
        <>
          <div className="flex w-full gap-2">
            <button type="button" onClick={undo} className="flex-1 rounded-full bg-gran-950/40 px-4 py-2.5 font-bold text-sno">
              ↶ Angre
            </button>
            <button type="button" onClick={clear} className="flex-1 rounded-full bg-gran-950/40 px-4 py-2.5 font-bold text-sno">
              ⌫ Tøm brettet
            </button>
          </div>
          <p className="text-center text-sm text-sno/60">
            Plasser én 👑 i hver rad, hver kolonne og hvert fargefelt. To dronninger kan ikke stå inntil hverandre – heller
            ikke på skrå. Trykk én gang for ✕, to ganger for 👑. Dra for å krysse ut flere ruter.
          </p>
        </>
      )}
    </div>
  )
}
