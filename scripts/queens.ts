// Generates Dronninger puzzles with exactly one solution that can be found without guessing.
//
//   node scripts/queens.ts 8          → one 8×8 puzzle
//   node scripts/queens.ts 9 1234     → a 9×9 puzzle from seed 1234 (same seed, same puzzle)
//
// Paste the printed object into a file in src/content/queens/.

import { solvableByLogic, solve } from '../src/games/queens/model.ts'

const n = Number(process.argv[2] ?? 8)
let seed = Number(process.argv[3] ?? Date.now() % 1e9)
const startSeed = seed
const rnd = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
const pick = <T>(xs: T[]) => xs[Math.floor(rnd() * xs.length)]

/** A random queen layout: one per row and column, none touching. */
function queens(): number[] | null {
  const cols: number[] = []
  const go = (r: number): boolean => {
    if (r === n) return true
    const options = [...Array(n).keys()].filter((c) => !cols.includes(c) && (r === 0 || Math.abs(cols[r - 1] - c) > 1))
    options.sort(() => rnd() - 0.5)
    for (const c of options) {
      cols.push(c)
      if (go(r + 1)) return true
      cols.pop()
    }
    return false
  }
  return go(0) ? cols : null
}

/** Grows one region from each queen until the grid is full. */
function regions(cols: number[]): string[] {
  const grid = new Array<number>(n * n).fill(-1)
  cols.forEach((c, r) => (grid[r * n + c] = r))
  const free = () => grid.some((g) => g === -1)
  while (free()) {
    const k = pick([...grid.keys()].filter((k) => grid[k] !== -1))
    const r = Math.floor(k / n)
    const c = k % n
    const nbrs = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ].filter(([y, x]) => y >= 0 && y < n && x >= 0 && x < n && grid[y * n + x] === -1)
    if (nbrs.length === 0) continue
    const [y, x] = pick(nbrs)
    grid[y * n + x] = grid[k]
  }
  const letters = 'ABCDEFGHIJ'
  return Array.from({ length: n }, (_, r) =>
    grid
      .slice(r * n, r * n + n)
      .map((g) => letters[g])
      .join(''),
  )
}

const LIMIT = 40
// Tiny regions make the puzzle trivial; huge ones make it look lopsided.
const MIN_REGION = 3
const count = (regs: string[]) => solve(regs, LIMIT).length

/** Is region `ch` still in one piece (orthogonally) in `regs`? */
function connected(regs: string[], ch: string): boolean {
  const cells = [...regs.join('')].flatMap((x, k) => (x === ch ? [k] : []))
  if (cells.length === 0) return false
  const seen = new Set([cells[0]])
  const stack = [cells[0]]
  while (stack.length) {
    const k = stack.pop()!
    const r = Math.floor(k / n)
    const c = k % n
    for (const [y, x] of [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ]) {
      const j = y * n + x
      if (y >= 0 && y < n && x >= 0 && x < n && regs[y][x] === ch && !seen.has(j)) {
        seen.add(j)
        stack.push(j)
      }
    }
  }
  return seen.size === cells.length
}

/** Moves border cells between regions (never a queen's cell) until only one solution is left. */
function climb(cols: number[], regs: string[]): string[] | null {
  let score = count(regs)
  for (let step = 0; step < 3000 && score > 1; step++) {
    const r = Math.floor(rnd() * n)
    const c = Math.floor(rnd() * n)
    if (cols[r] === c) continue
    const [y, x] = pick([
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ])
    if (y < 0 || y >= n || x < 0 || x >= n || regs[y][x] === regs[r][c]) continue
    const old = regs[r][c]
    const next = [...regs]
    next[r] = next[r].slice(0, c) + regs[y][x] + next[r].slice(c + 1)
    if ([...next.join('')].filter((ch) => ch === old).length < MIN_REGION || !connected(next, old)) continue
    const s = count(next)
    if (s >= 1 && s <= score) {
      regs = next
      score = s
    }
  }
  return score === 1 ? regs : null
}

for (let attempt = 1; ; attempt++) {
  const cols = queens()
  if (!cols) continue
  const regs = climb(cols, regions(cols))
  if (!regs) continue
  const sizes = [...new Set(regs.join(''))].map((ch) => [...regs.join('')].filter((x) => x === ch).length)
  if (Math.min(...sizes) < MIN_REGION || Math.max(...sizes) > 2.2 * n) continue
  if (!solvableByLogic(regs)) continue
  const sols = solve(regs, 2)
  console.log(`// seed ${startSeed}, attempt ${attempt}`)
  console.log(JSON.stringify({ regions: regs, solution: sols[0] }, null, 2))
  break
}
