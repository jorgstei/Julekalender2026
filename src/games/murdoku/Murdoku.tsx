import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { usePersistentState } from '../../lib/progress.ts'
import type { GameProps } from '../types.ts'
import { clueText, colLabel, isWalkable, OBJECT_CODES, objectAt, OBJECTS, type MurdokuCase, type ObjectKey, type Placement } from './model.ts'

interface Props extends GameProps {
  data: MurdokuCase
}

interface MurdokuState {
  placement: Placement
  marks: string[]
  checkedClues: string[]
  solvedCase: boolean
}

// Dark hatching marks furniture nobody can stand on; red stripes mark a rug.
const BLOCKED_BG = 'repeating-linear-gradient(-45deg, rgb(15 42 29 / 0.38) 0 3px, rgb(15 42 29 / 0.12) 3px 8px)'
const RUG_BG = 'repeating-linear-gradient(45deg, rgb(179 38 30 / 0.28) 0 4px, transparent 4px 9px)'

const ROOM_TINTS = ['#f6e3c5', '#d9ead3', '#d6e4f0', '#f4d6d6', '#e6dcf0', '#f3efc8', '#d5ece9', '#efd9c9']

// A wooden table, sized 1em so it scales with the cell's font size like the emojis do.
function TableIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" className="inline-block">
      <g stroke="#4a2a12" strokeWidth="0.6" strokeLinejoin="round">
        <rect x="6.3" y="8" width="1.8" height="10" fill="#7a4a24" />
        <rect x="15.9" y="8" width="1.8" height="10" fill="#7a4a24" />
        <polygon points="5,5.5 19,5.5 22.5,10 1.5,10" fill="#d0925a" />
        <rect x="1.5" y="10" width="21" height="2.6" fill="#9a5f2e" />
        <rect x="2.8" y="12.6" width="2.3" height="8.4" fill="#8b5329" />
        <rect x="18.9" y="12.6" width="2.3" height="8.4" fill="#8b5329" />
      </g>
    </svg>
  )
}

/** The icon drawn for an object: an emoji, or an SVG where no emoji exists. */
function objectIcon(obj: ObjectKey) {
  return obj === 'bord' ? <TableIcon /> : OBJECTS[obj].emoji || null
}

export default function Murdoku({ day, data, solved, onSolved, showAnswer }: Props) {
  const n = data.rooms.length
  const [state, setState] = usePersistentState<MurdokuState>(`day:${day}`, {
    placement: {},
    marks: [],
    checkedClues: [],
    solvedCase: false,
  })
  const [selected, setSelected] = useState<string | null>(data.people[0].id)
  const [mode, setMode] = useState<'place' | 'mark'>('place')
  const [wrongGuess, setWrongGuess] = useState<string | null>(null)
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!blockedMsg) return
    const t = setTimeout(() => setBlockedMsg(null), 1800)
    return () => clearTimeout(t)
  }, [blockedMsg])
  const { placement, marks, checkedClues } = state
  const done = solved || state.solvedCase

  useEffect(() => {
    if (state.solvedCase) onSolved()
  }, [state.solvedCase, onSolved])

  const roomIds = useMemo(() => Object.keys(data.roomInfo), [data])
  // Objects that appear on this map, split by whether a person can stand on them.
  const objectsOnMap = useMemo(() => {
    const keys = new Set(data.objects.flatMap((row) => [...row].map((ch) => OBJECT_CODES[ch]).filter(Boolean)))
    const list = [...keys].map((k) => ({ key: k, ...OBJECTS[k] }))
    return { walkable: list.filter((o) => o.walkable), blocked: list.filter((o) => !o.walkable) }
  }, [data])
  const tint = (id: string) => ROOM_TINTS[roomIds.indexOf(id) % ROOM_TINTS.length]

  const whoAt = (r: number, c: number) =>
    Object.entries(placement).find(([, [pr, pc]]) => pr === r && pc === c)?.[0]
  const person = (id: string) => data.people.find((p) => p.id === id)!
  const solutionAt = (r: number, c: number) =>
    Object.entries(data.solution).find(([, [sr, sc]]) => sr === r && sc === c)?.[0]

  const usedRows = new Set(Object.values(placement).map(([r]) => r))
  const usedCols = new Set(Object.values(placement).map(([, c]) => c))

  const allPlaced = data.people.every((p) => placement[p.id])
  const correct = allPlaced && data.people.every((p) => {
    const [r, c] = placement[p.id]
    const [sr, sc] = data.solution[p.id]
    return r === sr && c === sc
  })

  const update = (fn: (s: MurdokuState) => Partial<MurdokuState>) => setState((s) => ({ ...s, ...fn(s) }))

  const tapCell = (r: number, c: number) => {
    if (done) return
    const k = `${r},${c}`
    if (mode === 'mark') {
      if (whoAt(r, c)) return
      update((s) => ({ marks: s.marks.includes(k) ? s.marks.filter((m) => m !== k) : [...s.marks, k] }))
      return
    }
    if (!isWalkable(data, r, c)) {
      const obj = objectAt(data, r, c)!
      setBlockedMsg(`Ingen kan stå på ${OBJECTS[obj].noun} ${OBJECTS[obj].emoji}`.trim())
      return
    }
    const occupant = whoAt(r, c)
    if (occupant) {
      // Tapping a placed person removes them and selects them again.
      update((s) => {
        const { [occupant]: _removed, ...rest } = s.placement
        return { placement: rest }
      })
      setSelected(occupant)
      return
    }
    if (!selected) return
    update((s) => {
      return { placement: { ...s.placement, [selected]: [r, c] }, marks: s.marks.filter((m) => m !== k) }
    })
    // Select the next person who still needs a spot.
    const next = data.people.find((p) => p.id !== selected && !placement[p.id])
    setSelected(next?.id ?? null)
  }

  const accuse = (id: string) => {
    if (id === data.murderer) update(() => ({ solvedCase: true }))
    else {
      setWrongGuess(id)
      setTimeout(() => setWrongGuess(null), 1600)
    }
  }

  const border = (r: number, c: number): CSSProperties => {
    const room = data.rooms[r][c]
    const thick = '3px solid #0f2a1d'
    const thin = '1px solid rgb(15 42 29 / 0.18)'
    return {
      borderTop: r === 0 || data.rooms[r - 1][c] !== room ? thick : thin,
      borderLeft: c === 0 || data.rooms[r][c - 1] !== room ? thick : thin,
      borderBottom: r === n - 1 ? thick : undefined,
      borderRight: c === n - 1 ? thick : undefined,
    }
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <section className="rounded-2xl bg-gran-950/35 p-4">
        <h2 className="font-display text-xl font-semibold text-gull-200">{data.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-sno/80">{data.intro}</p>
        <details className="mt-2 text-sm text-sno/70">
          <summary className="cursor-pointer font-semibold text-gull-400">Slik spiller du</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Plasser alle personene på kartet. Hver rad og hver kolonne har nøyaktig én person.</li>
            <li>Personer kan stå på tomme ruter, stoler, benker, senger, sofaer og tepper. Skraverte ruter (bord, planter, hyller o.l.) er opptatt.</li>
            <li>Alle hintene må stemme. «Ved siden av» betyr rett over, under, til venstre eller høyre.</li>
            <li>Morderen er den eneste som var alene i et rom sammen med offeret.</li>
          </ul>
        </details>
      </section>

      {/* map */}
      <div className="mx-auto w-full" style={{ maxWidth: n * 64 + 24 }}>
        {/* Container query units let the emojis scale with the cell size. */}
        <div className="grid" style={{ gridTemplateColumns: `20px repeat(${n}, minmax(0, 1fr))`, containerType: 'inline-size' }}>
          <div />
          {Array.from({ length: n }, (_, c) => (
            <div key={c} className="pb-1 text-center text-xs font-bold text-sno/60">
              {colLabel(c)}
            </div>
          ))}
          {data.rooms.map((row, r) => (
            <div key={r} className="contents">
              <div className="flex items-center justify-center pr-1 text-xs font-bold text-sno/60">{r + 1}</div>
              {[...row].map((room, c) => {
                const obj = objectAt(data, r, c)
                const who = whoAt(r, c)
                const blocked = !isWalkable(data, r, c)
                const crossed = !who && !blocked && (usedRows.has(r) || usedCols.has(c))
                // Demo mode: show who belongs here when it isn't already them.
                const answer = showAnswer ? solutionAt(r, c) : undefined
                const ghost = answer && answer !== who ? answer : undefined
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => tapCell(r, c)}
                    className={`relative flex aspect-square items-center justify-center leading-none ${blocked ? 'cursor-not-allowed' : ''}`}
                    style={{
                      ...border(r, c),
                      fontSize: `calc((100cqw - 20px) / ${n} * 0.62)`,
                      backgroundColor: tint(room),
                      backgroundImage: blocked ? BLOCKED_BG : obj === 'teppe' ? RUG_BG : undefined,
                    }}
                    aria-label={`${colLabel(c)}${r + 1}, ${data.roomInfo[room].name}${obj ? `, ${OBJECTS[obj].noun}` : ''}${
                      blocked ? ' (opptatt)' : ''
                    }${who ? `, ${person(who).name}` : ''}`}
                  >
                    {obj && objectIcon(obj) && (
                      <span
                        className={`flex ${who || ghost ? 'absolute right-0.5 bottom-0.5 text-[0.42em]' : ''}`}
                      >
                        {objectIcon(obj)}
                      </span>
                    )}
                    {who && !ghost && <span className="relative drop-shadow-md">{person(who).emoji}</span>}
                    {ghost && (
                      <span className="absolute inset-[3px] flex items-center justify-center rounded-full bg-sky-200/80 ring-2 ring-sky-500">
                        {person(ghost).emoji}
                      </span>
                    )}
                    {!who && marks.includes(`${r},${c}`) && <span className="absolute font-bold text-jul-600 opacity-80">✕</span>}
                    {crossed && <span className="absolute inset-0 bg-gran-950/10" />}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <p
          role="status"
          className={`mt-2 text-center text-sm font-semibold text-gull-200 transition-opacity ${blockedMsg ? 'opacity-100' : 'opacity-0'}`}
        >
          {blockedMsg ?? ' '}
        </p>

        {/* legend */}
        <div className="mt-1 space-y-2 rounded-2xl bg-gran-950/35 p-3 text-xs text-sno/85">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-gull-400">Kan stå her:</span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-4 w-4 rounded-sm border border-gran-950/40 bg-sno" />
              tom rute
            </span>
            {objectsOnMap.walkable.map((o) => (
              <span key={o.key} className="flex items-center gap-1">
                {objectIcon(o.key) ? (
                  <span className="text-base leading-none">{objectIcon(o.key)}</span>
                ) : (
                  <span className="inline-block h-4 w-4 rounded-sm border border-gran-950/40 bg-sno" style={{ backgroundImage: RUG_BG }} />
                )}
                {o.key}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-gull-400">Opptatt:</span>
            {objectsOnMap.blocked.map((o) => (
              <span key={o.key} className="flex items-center gap-1">
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-sm bg-sno text-sm leading-none"
                  style={{ backgroundImage: BLOCKED_BG }}
                >
                  {objectIcon(o.key)}
                </span>
                {o.key}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-sno/10 pt-2">
            <span className="font-bold text-gull-400">Rom:</span>
            {roomIds.map((id) => (
              <span key={id} className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded-sm border border-gran-950/40" style={{ background: tint(id) }} />
                {data.roomInfo[id].name[0].toUpperCase() + data.roomInfo[id].name.slice(1)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {showAnswer && (
        <p className="rounded-2xl bg-sky-200 px-4 py-2 text-center text-sm font-semibold text-gran-900">
          🔑 Fasit: blå ringer viser riktig plass. Morderen er {person(data.murderer).emoji} {person(data.murderer).name}.
        </p>
      )}

      {!done && (
        <div className="flex justify-center gap-2">
          {(['place', 'mark'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${mode === m ? 'bg-gull-400 text-gran-950' : 'bg-gran-950/40 text-sno'}`}
            >
              {m === 'place' ? '👤 Plasser' : '✕ Kryss ut'}
            </button>
          ))}
        </div>
      )}

      {/* people + clues */}
      <section className="rounded-2xl bg-sno p-3 text-gran-900">
        <ul className="space-y-1.5">
          {data.people.map((p) => {
            const at = placement[p.id]
            const isSel = selected === p.id && mode === 'place' && !done
            return (
              <li key={p.id} className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('place')
                    setSelected(isSel ? null : p.id)
                  }}
                  disabled={done}
                  className={`flex w-full items-start gap-2 rounded-xl px-2 py-1.5 text-left transition ${
                    isSel ? 'bg-gull-400 ring-2 ring-gull-500' : 'hover:bg-gran-900/5'
                  }`}
                >
                  <span className="text-2xl leading-none">{p.emoji}</span>
                  <span className="flex-1 text-sm">
                    <span className="font-bold">
                      {p.name}
                      {p.victim && <span className="ml-1 rounded bg-gran-900 px-1.5 py-0.5 text-[10px] font-bold text-sno uppercase">offer</span>}
                    </span>
                    <span className={`block ${checkedClues.includes(p.id) ? 'text-gran-900/40 line-through' : 'text-gran-900/80'}`}>
                      {clueText(data, p)}
                    </span>
                  </span>
                  <span className="pt-1 text-xs font-bold text-gran-700">{at ? `${colLabel(at[1])}${at[0] + 1}` : ''}</span>
                </button>
                <input
                  type="checkbox"
                  checked={checkedClues.includes(p.id)}
                  onChange={() =>
                    update((s) => ({
                      checkedClues: s.checkedClues.includes(p.id) ? s.checkedClues.filter((x) => x !== p.id) : [...s.checkedClues, p.id],
                    }))
                  }
                  className="mt-3 h-4 w-4 accent-gran-700"
                  aria-label={`Marker hintet til ${p.name} som brukt`}
                />
              </li>
            )
          })}
        </ul>
      </section>

      {/* verdict */}
      {done ? (
        <section className="rounded-2xl border-2 border-gull-400 bg-gran-950/50 p-4 text-center">
          <p className="text-lg font-bold">
            Saken er løst! {person(data.murderer).emoji} <span className="text-gull-400">{person(data.murderer).name}</span> var morderen.
          </p>
        </section>
      ) : allPlaced && !correct ? (
        <section className="rounded-2xl bg-jul-700/70 p-4 text-center font-semibold">
          Hmm … noe stemmer ikke helt. Se over hintene igjen 🔍
        </section>
      ) : correct ? (
        <section className="rounded-2xl border-2 border-gull-400 bg-gran-950/50 p-4 text-center">
          <p className="font-display text-xl font-semibold text-gull-200">Alle er på plass! Hvem er morderen?</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {data.people
              .filter((p) => !p.victim)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => accuse(p.id)}
                  className={`rounded-full bg-sno px-4 py-2 font-bold text-gran-900 hover:bg-gull-200 ${
                    wrongGuess === p.id ? 'animate-shake bg-jul-500 text-sno' : ''
                  }`}
                >
                  {p.emoji} {p.name}
                </button>
              ))}
          </div>
          {wrongGuess && <p className="mt-2 text-sm text-sno/80">Nei, {person(wrongGuess).name} har alibi! Hvem var alene med offeret?</p>}
        </section>
      ) : null}
    </div>
  )
}
