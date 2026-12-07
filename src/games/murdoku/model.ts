// Murdoku: place every person so each row and each column holds exactly one person.
// The murderer is the only person who ends up alone in a room with the victim.
//
// Cases are authored as compact string grids (see src/content/murdoku/) and every
// clue is a structured predicate, so the solver can prove each case has one answer.

export type ObjectKey = 'stol' | 'benk' | 'sofa' | 'seng' | 'teppe' | 'bord' | 'plante' | 'juletre' | 'hylle' | 'peis' | 'gave'

export interface ObjectInfo {
  emoji: string
  /** Can a person stand on this cell? */
  walkable: boolean
  /** Text for "is on it", e.g. "satt på en stol". */
  on: string
  /** Indefinite noun, e.g. "en stol" (used for "ved siden av en stol"). */
  noun: string
}

// Single-character codes used in the `objects` grid of a case.
export const OBJECT_CODES: Record<string, ObjectKey> = {
  c: 'stol',
  k: 'benk',
  s: 'sofa',
  b: 'seng',
  r: 'teppe',
  t: 'bord',
  p: 'plante',
  j: 'juletre',
  h: 'hylle',
  f: 'peis',
  g: 'gave',
}

export const OBJECTS: Record<ObjectKey, ObjectInfo> = {
  stol: { emoji: '🪑', walkable: true, on: 'satt på en stol', noun: 'en stol' },
  benk: { emoji: '🪵', walkable: true, on: 'satt på en benk', noun: 'en benk' },
  sofa: { emoji: '🛋️', walkable: true, on: 'satt i sofaen', noun: 'sofaen' },
  seng: { emoji: '🛏️', walkable: true, on: 'lå i en seng', noun: 'en seng' },
  teppe: { emoji: '', walkable: true, on: 'sto på et teppe', noun: 'et teppe' },
  // No table emoji exists; Murdoku.tsx draws it as an SVG instead.
  bord: { emoji: '', walkable: false, on: '', noun: 'et bord' },
  plante: { emoji: '🪴', walkable: false, on: '', noun: 'en plante' },
  juletre: { emoji: '🎄', walkable: false, on: '', noun: 'juletreet' },
  hylle: { emoji: '📚', walkable: false, on: '', noun: 'en bokhylle' },
  peis: { emoji: '🔥', walkable: false, on: '', noun: 'peisen' },
  gave: { emoji: '🎁', walkable: false, on: '', noun: 'en gave' },
}

export interface RoomInfo {
  /** Definite form, e.g. "kjøkkenet". */
  name: string
  /** Preposition used with the room: "på kjøkkenet", "i stua". */
  prep: 'i' | 'på'
}

export type Clue =
  | { kind: 'on'; object: ObjectKey }
  | { kind: 'nextTo'; object: ObjectKey }
  | { kind: 'inRoom'; room: string }
  | { kind: 'notInRoom'; room: string }
  | { kind: 'row'; index: number }
  | { kind: 'col'; index: number }
  | { kind: 'alone' }
  | { kind: 'sameRoomAs'; person: string }
  | { kind: 'notSameRoomAs'; person: string }

export interface Person {
  id: string
  name: string
  emoji: string
  victim?: boolean
  /** All parts must hold. */
  clues: Clue[]
  /** Optional hand-written clue text, replaces the generated one. */
  text?: string
}

export interface MurdokuCase {
  title: string
  intro: string
  /** N strings of N chars: room id per cell. */
  rooms: string[]
  roomInfo: Record<string, RoomInfo>
  /** N strings of N chars: object code per cell ('.' = nothing). */
  objects: string[]
  people: Person[]
  /** Person id → [row, col]. */
  solution: Record<string, [number, number]>
  murderer: string
}

export type Cell = [number, number]
export type Placement = Record<string, Cell>

export const colLabel = (c: number) => String.fromCharCode(65 + c)

export function objectAt(cs: MurdokuCase, r: number, c: number): ObjectKey | undefined {
  return OBJECT_CODES[cs.objects[r][c]]
}

export function isWalkable(cs: MurdokuCase, r: number, c: number): boolean {
  const obj = objectAt(cs, r, c)
  return !obj || OBJECTS[obj].walkable
}

function nextTo(cs: MurdokuCase, r: number, c: number, object: ObjectKey): boolean {
  const n = cs.rooms.length
  return [
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ].some(([rr, cc]) => rr >= 0 && cc >= 0 && rr < n && cc < n && objectAt(cs, rr, cc) === object)
}

const roomOf = (cs: MurdokuCase, [r, c]: Cell) => cs.rooms[r][c]

/** Clues that depend only on the person's own cell. */
function cellClue(cs: MurdokuCase, clue: Clue, [r, c]: Cell): boolean | undefined {
  switch (clue.kind) {
    case 'on':
      return objectAt(cs, r, c) === clue.object
    case 'nextTo':
      return nextTo(cs, r, c, clue.object)
    case 'inRoom':
      return cs.rooms[r][c] === clue.room
    case 'notInRoom':
      return cs.rooms[r][c] !== clue.room
    case 'row':
      return r === clue.index
    case 'col':
      return c === clue.index
    default:
      return undefined
  }
}

function globalClue(cs: MurdokuCase, clue: Clue, personId: string, pl: Placement): boolean {
  const room = roomOf(cs, pl[personId])
  switch (clue.kind) {
    case 'alone':
      return Object.entries(pl).every(([id, cell]) => id === personId || roomOf(cs, cell) !== room)
    case 'sameRoomAs':
      return roomOf(cs, pl[clue.person]) === room
    case 'notSameRoomAs':
      return roomOf(cs, pl[clue.person]) !== room
    default:
      return cellClue(cs, clue, pl[personId]) ?? true
  }
}

export function personSatisfied(cs: MurdokuCase, person: Person, pl: Placement): boolean {
  return person.clues.every((cl) => globalClue(cs, cl, person.id, pl))
}

/** The person alone in a room with the victim, if exactly one such person exists. */
export function findMurderer(cs: MurdokuCase, pl: Placement): string | undefined {
  const victim = cs.people.find((p) => p.victim)
  if (!victim || !pl[victim.id]) return undefined
  const room = roomOf(cs, pl[victim.id])
  const others = cs.people.filter((p) => !p.victim && pl[p.id] && roomOf(cs, pl[p.id]) === room)
  return others.length === 1 ? others[0].id : undefined
}

/** Finds up to `limit` placements that satisfy every rule and clue. */
export function solve(cs: MurdokuCase, limit = 2): Placement[] {
  const n = cs.rooms.length
  const results: Placement[] = []
  const candidates = cs.people.map((p) => {
    const out: Cell[] = []
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        if (!isWalkable(cs, r, c)) continue
        if (p.clues.every((cl) => cellClue(cs, cl, [r, c]) ?? true)) out.push([r, c])
      }
    return out
  })
  // Most constrained people first.
  const order = cs.people.map((_, i) => i).sort((a, b) => candidates[a].length - candidates[b].length)
  const usedR = new Set<number>()
  const usedC = new Set<number>()
  const pl: Placement = {}
  const rec = (k: number) => {
    if (results.length >= limit) return
    if (k === order.length) {
      if (cs.people.every((p) => personSatisfied(cs, p, pl))) results.push({ ...pl })
      return
    }
    const idx = order[k]
    for (const [r, c] of candidates[idx]) {
      if (usedR.has(r) || usedC.has(c)) continue
      usedR.add(r)
      usedC.add(c)
      pl[cs.people[idx].id] = [r, c]
      rec(k + 1)
      delete pl[cs.people[idx].id]
      usedR.delete(r)
      usedC.delete(c)
    }
  }
  rec(0)
  return results
}

function roomPhrase(cs: MurdokuCase, id: string) {
  const info = cs.roomInfo[id]
  return `${info.prep} ${info.name}`
}

function cluePhrase(cs: MurdokuCase, clue: Clue): string {
  const name = (id: string) => cs.people.find((p) => p.id === id)?.name ?? id
  switch (clue.kind) {
    case 'on':
      return OBJECTS[clue.object].on
    case 'nextTo':
      return `var rett ved siden av ${OBJECTS[clue.object].noun}`
    case 'inRoom':
      return `var ${roomPhrase(cs, clue.room)}`
    case 'notInRoom':
      return `var ikke ${roomPhrase(cs, clue.room)}`
    case 'row':
      return `var i rad ${clue.index + 1}`
    case 'col':
      return `var i kolonne ${colLabel(clue.index)}`
    case 'alone':
      return 'var alene i rommet'
    case 'sameRoomAs':
      return `var i samme rom som ${name(clue.person)}`
    case 'notSameRoomAs':
      return `var ikke i samme rom som ${name(clue.person)}`
  }
}

export function clueText(cs: MurdokuCase, person: Person): string {
  if (person.text) return person.text
  // "var ved siden av X og var i stua" → "var ved siden av X og i stua"
  const parts = person.clues
    .map((cl) => cluePhrase(cs, cl))
    .map((p, i, all) => (i > 0 && p.startsWith('var ') && all[i - 1].startsWith('var ') ? p.slice(4) : p))
  const joined = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} og ${parts.at(-1)}` : parts[0]
  return `${person.name} ${joined}.`
}
