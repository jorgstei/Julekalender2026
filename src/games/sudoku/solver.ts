// Pure sudoku helpers. Grids are 81-char strings, row by row, '.' for empty.

export function peers(i: number): number[] {
  const r = Math.floor(i / 9)
  const c = i % 9
  const br = r - (r % 3)
  const bc = c - (c % 3)
  const out = new Set<number>()
  for (let k = 0; k < 9; k++) {
    out.add(r * 9 + k)
    out.add(k * 9 + c)
    out.add((br + Math.floor(k / 3)) * 9 + bc + (k % 3))
  }
  out.delete(i)
  return [...out]
}

const PEERS = Array.from({ length: 81 }, (_, i) => peers(i))

/** Counts solutions, stopping once `limit` is reached. */
export function countSolutions(puzzle: string, limit = 2): number {
  const cells = puzzle.split('').map((ch) => (ch >= '1' && ch <= '9' ? Number(ch) : 0))
  let count = 0
  const solve = (): boolean => {
    // pick the empty cell with fewest candidates
    let best = -1
    let bestCands: number[] = []
    for (let i = 0; i < 81; i++) {
      if (cells[i]) continue
      const used = new Set(PEERS[i].map((p) => cells[p]))
      const cands = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !used.has(n))
      if (cands.length === 0) return false
      if (best === -1 || cands.length < bestCands.length) {
        best = i
        bestCands = cands
      }
    }
    if (best === -1) {
      count++
      return count >= limit
    }
    for (const n of bestCands) {
      cells[best] = n
      if (solve()) return true
    }
    cells[best] = 0
    return false
  }
  solve()
  return count
}

export function isValidSolution(solution: string): boolean {
  if (!/^[1-9]{81}$/.test(solution)) return false
  return solution.split('').every((ch, i) => PEERS[i].every((p) => solution[p] !== ch))
}
