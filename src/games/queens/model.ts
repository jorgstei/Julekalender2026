// Dronninger: an N×N grid split into N coloured regions. Place one queen in every row, column
// and region so that no two queens touch – not even diagonally.

export interface QueensPuzzle {
  /** One string per row; each character names the region of that cell (A, B, C …). */
  regions: string[]
  /** The queen's column in each row. Checked by `npm test` to be the only solution. */
  solution: number[]
}

/** Cell states as stored in the player's progress: '.' empty, 'x' marked, 'q' queen. */
export type Mark = '.' | 'x' | 'q'

export const size = (p: QueensPuzzle) => p.regions.length

export function regionGrid(regions: string[]): number[] {
  const ids = [...new Set(regions.join(''))].sort()
  return regions.join('').split('').map((ch) => ids.indexOf(ch))
}

const touching = (a: number, b: number, n: number) =>
  Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1 && Math.abs((a % n) - (b % n)) <= 1

/** Indices of queens that break a rule (same row, column or region, or touching). */
export function conflicts(marks: string, regions: number[], n: number): Set<number> {
  const queens = [...marks].flatMap((m, i) => (m === 'q' ? [i] : []))
  const out = new Set<number>()
  for (let i = 0; i < queens.length; i++) {
    for (let j = i + 1; j < queens.length; j++) {
      const a = queens[i]
      const b = queens[j]
      if (
        Math.floor(a / n) === Math.floor(b / n) ||
        a % n === b % n ||
        regions[a] === regions[b] ||
        touching(a, b, n)
      ) {
        out.add(a)
        out.add(b)
      }
    }
  }
  return out
}

export function isSolved(marks: string, regions: number[], n: number): boolean {
  return [...marks].filter((m) => m === 'q').length === n && conflicts(marks, regions, n).size === 0
}

/** All solutions (as queen column per row), stopping after `limit`. */
export function solve(regions: string[], limit = 2): number[][] {
  const n = regions.length
  const reg = regionGrid(regions)
  const out: number[][] = []
  const cols: number[] = []
  const usedCol = new Array<boolean>(n).fill(false)
  const usedReg = new Array<boolean>(n).fill(false)
  const go = (r: number) => {
    if (out.length >= limit) return
    if (r === n) {
      out.push([...cols])
      return
    }
    for (let c = 0; c < n; c++) {
      const g = reg[r * n + c]
      if (usedCol[c] || usedReg[g] || (r > 0 && Math.abs(cols[r - 1] - c) <= 1)) continue
      usedCol[c] = usedReg[g] = true
      cols.push(c)
      go(r + 1)
      cols.pop()
      usedCol[c] = usedReg[g] = false
    }
  }
  go(0)
  return out
}

/**
 * Solves like a person would, without guessing: places forced queens, crosses out cells around
 * queens, confines regions to rows/columns, and crosses out any cell whose queen would leave some
 * row, column or region with no room. Returns true if that is enough to finish the puzzle.
 */
export function solvableByLogic(regions: string[]): boolean {
  const n = regions.length
  const reg = regionGrid(regions)
  const open = new Array<boolean>(n * n).fill(true)
  const queen = new Array<boolean>(n * n).fill(false)
  const groups: number[][] = []
  for (let i = 0; i < n; i++) {
    groups.push(Array.from({ length: n }, (_, c) => i * n + c)) // rows
    groups.push(Array.from({ length: n }, (_, r) => r * n + i)) // columns
    groups.push(reg.flatMap((g, k) => (g === i ? [k] : []))) // regions
  }
  const attacks = (a: number, b: number) =>
    a !== b &&
    (Math.floor(a / n) === Math.floor(b / n) || a % n === b % n || reg[a] === reg[b] || touching(a, b, n))

  const place = (k: number) => {
    queen[k] = true
    for (let j = 0; j < n * n; j++) if (attacks(k, j)) open[j] = false
  }

  let progress = true
  while (progress) {
    progress = false
    // 1. A row, column or region with a single open cell must hold its queen there.
    for (const g of groups) {
      if (g.some((k) => queen[k])) continue
      const cand = g.filter((k) => open[k])
      if (cand.length === 0) return false
      if (cand.length === 1) {
        place(cand[0])
        progress = true
      }
    }
    if (progress) continue
    // 2. Any k regions squeezed into k rows (or columns) claim those rows (or columns).
    for (const axis of [(k: number) => Math.floor(k / n), (k: number) => k % n]) {
      for (let mask = 1; mask < 1 << n; mask++) {
        const lines = [...Array(n).keys()].filter((i) => mask & (1 << i))
        if (lines.length >= n) continue
        const inside = (k: number) => lines.includes(axis(k))
        const regs = [...Array(n).keys()].filter((g) => {
          const cells = reg.flatMap((x, k) => (x === g && open[k] && !queen[k] ? [k] : []))
          return cells.length > 0 && cells.every(inside)
        })
        if (regs.length !== lines.length) continue
        for (let k = 0; k < n * n; k++) {
          if (open[k] && !queen[k] && inside(k) && !regs.includes(reg[k])) {
            open[k] = false
            progress = true
          }
        }
      }
    }
    if (progress) continue
    // 3. A queen here would leave some row, column or region without room.
    for (let k = 0; k < n * n; k++) {
      if (!open[k] || queen[k]) continue
      const blocked = groups.some(
        (g) => !g.some((j) => queen[j]) && !g.includes(k) && g.every((j) => !open[j] || attacks(k, j)),
      )
      if (blocked) {
        open[k] = false
        progress = true
      }
    }
  }
  return queen.filter(Boolean).length === n
}
