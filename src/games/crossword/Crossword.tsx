import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { usePersistentState } from '../../lib/progress.ts'
import type { GameProps } from '../types.ts'
import { buildGrid, entryCells, type CrosswordData, type Direction } from './model.ts'

interface Props extends GameProps {
  data: CrosswordData
}

interface Cursor {
  r: number
  c: number
  dir: Direction
}

const key = (r: number, c: number) => `${r},${c}`
// The hidden input always holds one space, so a backspace on mobile keyboards shows up as an empty value.
const FILLER = ' '

export default function Crossword({ day, data, solved, onSolved, showAnswer }: Props) {
  const grid = useMemo(() => buildGrid(data), [data])
  const [letters, setLetters] = usePersistentState<Record<string, string>>(`day:${day}`, {})
  const [cursor, setCursor] = useState<Cursor | null>(null)
  const [checked, setChecked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const allCells = useMemo(
    () => grid.cells.flatMap((row, r) => row.map((cell, c) => (cell ? { r, c, cell } : null)).filter((x) => x !== null)),
    [grid],
  )
  const complete = allCells.every(({ r, c, cell }) => letters[key(r, c)] === cell.letter)
  const done = solved || complete

  useEffect(() => {
    if (complete) onSolved()
  }, [complete, onSolved])

  const activeEntry = cursor ? (grid.cells[cursor.r][cursor.c]?.[cursor.dir] ?? null) : null
  const activeCells = useMemo(
    () => new Set(activeEntry !== null ? entryCells(data.entries[activeEntry]).map(([r, c]) => key(r, c)) : []),
    [activeEntry, data],
  )

  const focusInput = () => inputRef.current?.focus({ preventScroll: true })

  const select = (r: number, c: number) => {
    const cell = grid.cells[r][c]
    if (!cell || done) return
    setCursor((cur) => {
      const hasBoth = cell.across !== undefined && cell.down !== undefined
      if (cur && cur.r === r && cur.c === c && hasBoth) return { r, c, dir: cur.dir === 'across' ? 'down' : 'across' }
      const preferred = cur?.dir ?? 'across'
      const dir = cell[preferred] !== undefined ? preferred : preferred === 'across' ? 'down' : 'across'
      return { r, c, dir }
    })
    focusInput()
  }

  const selectEntry = (idx: number) => {
    if (done) return
    const e = data.entries[idx]
    const first = entryCells(e).find(([r, c]) => !letters[key(r, c)]) ?? [e.row, e.col]
    setCursor({ r: first[0], c: first[1], dir: e.dir })
    focusInput()
  }

  const step = (cur: Cursor, delta: number): Cursor => {
    const r = cur.dir === 'down' ? cur.r + delta : cur.r
    const c = cur.dir === 'across' ? cur.c + delta : cur.c
    return grid.cells[r]?.[c] ? { ...cur, r, c } : cur
  }

  const typeLetter = (ch: string) => {
    if (!cursor) return
    setChecked(false)
    setLetters((l) => ({ ...l, [key(cursor.r, cursor.c)]: ch }))
    setCursor(step(cursor, 1))
  }

  const backspace = () => {
    if (!cursor) return
    setChecked(false)
    const k = key(cursor.r, cursor.c)
    if (letters[k]) {
      setLetters((l) => ({ ...l, [k]: '' }))
    } else {
      const prev = step(cursor, -1)
      setLetters((l) => ({ ...l, [key(prev.r, prev.c)]: '' }))
      setCursor(prev)
    }
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value.length < FILLER.length) backspace()
    else {
      const ch = value.slice(-1).toLocaleUpperCase('nb')
      if (/^[A-ZÆØÅ]$/.test(ch)) typeLetter(ch)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!cursor) return
    const moves: Record<string, [number, number, Direction]> = {
      ArrowUp: [-1, 0, 'down'],
      ArrowDown: [1, 0, 'down'],
      ArrowLeft: [0, -1, 'across'],
      ArrowRight: [0, 1, 'across'],
    }
    const m = moves[e.key]
    if (m) {
      e.preventDefault()
      const r = cursor.r + m[0]
      const c = cursor.c + m[1]
      if (grid.cells[r]?.[c]) setCursor({ r, c, dir: grid.cells[r][c]![m[2]] !== undefined ? m[2] : cursor.dir })
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault()
      if (activeEntry !== null) selectEntry((activeEntry + (e.shiftKey ? data.entries.length - 1 : 1)) % data.entries.length)
    }
  }

  const clueList = (dir: Direction) =>
    data.entries
      .map((e, i) => ({ e, i, n: grid.numbers[i] }))
      .filter(({ e }) => e.dir === dir)
      .sort((a, b) => a.n - b.n)

  const active = activeEntry !== null ? data.entries[activeEntry] : null

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4">
      {data.title && <h2 className="font-display text-xl font-semibold text-gull-200">«{data.title}»</h2>}

      <div className="sticky top-2 z-20 min-h-14 w-full rounded-2xl bg-sno px-4 py-3 text-gran-900 shadow-lg">
        {done ? (
          <p className="text-center font-bold text-gran-700">Alle ord er riktige! 🎉</p>
        ) : active ? (
          <p>
            <span className="mr-2 font-extrabold text-jul-600">
              {grid.numbers[activeEntry!]} {active.dir === 'across' ? 'vannrett' : 'loddrett'}
            </span>
            {active.clue} <span className="text-gran-700/60">({active.answer.length})</span>
          </p>
        ) : (
          <p className="text-center text-gran-700/70">Trykk på en rute for å begynne</p>
        )}
      </div>

      <div className="relative w-full" style={{ maxWidth: grid.cols * 46 }}>
        <input
          ref={inputRef}
          value={FILLER}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onSelect={(e) => e.currentTarget.setSelectionRange(FILLER.length, FILLER.length)}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Skriv bokstav"
          className="absolute top-0 left-0 h-px w-px opacity-0"
          style={{ fontSize: 16 }}
        />
        <div className="grid w-full gap-[2px]" style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))` }}>
          {grid.cells.flatMap((row, r) =>
            row.map((cell, c) => {
              if (!cell) return <div key={key(r, c)} className="aspect-square" />
              const k = key(r, c)
              const value = letters[k] ?? ''
              const isCursor = cursor?.r === r && cursor?.c === c && !done
              const inActive = activeCells.has(k) && !done
              const wrong = checked && value && value !== cell.letter
              const reveal = !!showAnswer && value !== cell.letter
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => select(r, c)}
                  className={`relative flex aspect-square items-center justify-center rounded-[3px] font-extrabold uppercase shadow-sm ${
                    isCursor ? 'bg-gull-400' : inActive ? 'bg-gull-200' : 'bg-sno'
                  } ${reveal ? 'text-sky-600' : wrong ? 'text-jul-500' : done ? 'text-gran-700' : 'text-gran-950'}`}
                  style={{ fontSize: `min(${60 / grid.cols}vw, 1.35rem)` }}
                >
                  {cell.number && (
                    <span className="absolute top-[1px] left-[2px] text-[min(2.2vw,0.6rem)] leading-none font-bold text-gran-700/80">
                      {cell.number}
                    </span>
                  )}
                  {reveal ? cell.letter : value}
                </button>
              )
            }),
          )}
        </div>
      </div>

      {!done && (
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="rounded-full bg-gran-950/40 px-5 py-2 text-sm font-bold text-sno hover:bg-gran-950/60"
        >
          ✔ Sjekk bokstavene
        </button>
      )}

      <div className="grid w-full gap-4 sm:grid-cols-2">
        {(['across', 'down'] as const).map((dir) => (
          <section key={dir} className="rounded-2xl bg-gran-950/35 p-4">
            <h3 className="mb-2 font-display text-lg font-semibold text-gull-400">{dir === 'across' ? 'Vannrett' : 'Loddrett'}</h3>
            <ol className="space-y-1">
              {clueList(dir).map(({ e, i, n }) => {
                const filled = entryCells(e).every(([r, c]) => letters[key(r, c)])
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => selectEntry(i)}
                      className={`w-full rounded-lg px-2 py-1 text-left text-sm ${
                        activeEntry === i && !done ? 'bg-gull-400/20' : ''
                      } ${filled ? 'text-sno/50' : 'text-sno'}`}
                    >
                      <span className="mr-1.5 font-bold">{n}.</span>
                      {e.clue}
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
