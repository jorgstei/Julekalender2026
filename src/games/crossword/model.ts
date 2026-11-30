export type Direction = 'across' | 'down'

export interface CrosswordEntry {
  /** The word, uppercase. Æ, Ø and Å are fine. */
  answer: string
  clue: string
  /** Zero-based position of the first letter. */
  row: number
  col: number
  dir: Direction
}

export interface CrosswordData {
  title?: string
  entries: CrosswordEntry[]
}

export interface GridCell {
  letter: string
  number?: number
  across?: number
  down?: number
}

export interface Grid {
  rows: number
  cols: number
  cells: (GridCell | null)[][]
  /** Clue number per entry index. */
  numbers: number[]
}

/** Letters across/down from an entry, as [row, col] positions. */
export function entryCells(e: CrosswordEntry): [number, number][] {
  return [...e.answer].map((_, i) => (e.dir === 'across' ? [e.row, e.col + i] : [e.row + i, e.col]))
}

/** Builds the grid from entries. The grid size and clue numbers are derived automatically. */
export function buildGrid(data: CrosswordData): Grid {
  const rows = Math.max(...data.entries.map((e) => (e.dir === 'down' ? e.row + e.answer.length : e.row + 1)))
  const cols = Math.max(...data.entries.map((e) => (e.dir === 'across' ? e.col + e.answer.length : e.col + 1)))
  const cells: (GridCell | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null))
  data.entries.forEach((e, idx) => {
    entryCells(e).forEach(([r, c], i) => {
      const cell = (cells[r][c] ??= { letter: e.answer[i] })
      cell[e.dir] = idx
    })
  })
  // Number cells that start an entry, reading order.
  const starts = new Map<string, number>()
  let n = 0
  const sorted = data.entries.map((e, i) => ({ e, i })).sort((a, b) => a.e.row - b.e.row || a.e.col - b.e.col)
  const numbers: number[] = []
  for (const { e, i } of sorted) {
    const key = `${e.row},${e.col}`
    if (!starts.has(key)) starts.set(key, ++n)
    numbers[i] = starts.get(key)!
    cells[e.row][e.col]!.number = starts.get(key)
  }
  return { rows, cols, cells, numbers }
}

/** Returns a list of problems with the crossword data (empty = OK). Used by the tests. */
export function validate(data: CrosswordData): string[] {
  const errors: string[] = []
  const letters = new Map<string, string>()
  for (const e of data.entries) {
    if (e.answer !== e.answer.toUpperCase() || !/^[A-ZÆØÅ]+$/.test(e.answer))
      errors.push(`${e.answer}: bruk bare store bokstaver A–Å`)
    if (e.row < 0 || e.col < 0) errors.push(`${e.answer}: negativ posisjon`)
    entryCells(e).forEach(([r, c], i) => {
      const key = `${r},${c}`
      const prev = letters.get(key)
      if (prev && prev !== e.answer[i]) errors.push(`${e.answer}: krysser med «${prev}» i rad ${r}, kolonne ${c}`)
      letters.set(key, e.answer[i])
    })
  }
  if (errors.length) return errors
  // Every horizontal/vertical run of 2+ letters must be one of the entries,
  // otherwise words touch each other and form unintended words.
  const grid = buildGrid(data)
  const known = new Set(data.entries.map((e) => `${e.dir}:${e.row},${e.col}:${e.answer}`))
  const runs = (dir: Direction) => {
    const outer = dir === 'across' ? grid.rows : grid.cols
    const inner = dir === 'across' ? grid.cols : grid.rows
    for (let a = 0; a < outer; a++) {
      let word = ''
      let start = 0
      for (let b = 0; b <= inner; b++) {
        const cell = b < inner ? (dir === 'across' ? grid.cells[a][b] : grid.cells[b][a]) : null
        if (cell) {
          if (!word) start = b
          word += cell.letter
        } else {
          if (word.length > 1) {
            const [r, c] = dir === 'across' ? [a, start] : [start, a]
            if (!known.has(`${dir}:${r},${c}:${word}`)) errors.push(`Utilsiktet ord «${word}» (${dir}) i rad ${r}, kolonne ${c}`)
          }
          word = ''
        }
      }
    }
  }
  runs('across')
  runs('down')
  return errors
}
