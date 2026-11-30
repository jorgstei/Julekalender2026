// ─────────────────────────────────────────────────────────────
//  Kalenderens innhold. Én oppføring per luke.
//
//  • message: hilsen som vises når luken er løst (valgfri)
//  • jigsaw.image: filnavn i public/jigsaw/ – bytt bildet der
//  • crossword: se src/content/crosswords/
//  • Luker uten oppføring vises som «kommer snart».
// ─────────────────────────────────────────────────────────────

import type { CrosswordData } from '../games/crossword/model.ts'
import type { MurdokuCase } from '../games/murdoku/model.ts'
import { easy, medium } from '../content/sudoku/puzzles.ts'
import crossword03 from '../content/crosswords/day03.ts'
import crossword07 from '../content/crosswords/day07.ts'
import crossword10 from '../content/crosswords/day10.ts'
import julebordet from '../content/murdoku/julebordet.ts'
import hytta from '../content/murdoku/hytta.ts'

interface BaseDay {
  day: number
  message?: string
}

export interface SudokuDay extends BaseDay {
  type: 'sudoku'
  puzzle: string
  solution: string
}

export interface JigsawDay extends BaseDay {
  type: 'jigsaw'
  /** Filename inside public/jigsaw/. */
  image: string
  rows: number
  cols: number
}

export interface CrosswordDay extends BaseDay {
  type: 'crossword'
  crossword: CrosswordData
}

export interface MurdokuDay extends BaseDay {
  type: 'murdoku'
  case: MurdokuCase
}

export type Day = SudokuDay | JigsawDay | CrosswordDay | MurdokuDay

export const days: Day[] = [
  { day: 1, type: 'sudoku', ...easy, message: 'God første desember! ❤️ Her er en myk start på kalenderen.' },
  { day: 2, type: 'jigsaw', image: 'day02.svg', rows: 3, cols: 3 },
  { day: 3, type: 'crossword', crossword: crossword03 },
  { day: 4, type: 'murdoku', case: julebordet },
  { day: 5, type: 'sudoku', ...medium },
  { day: 6, type: 'jigsaw', image: 'day06.svg', rows: 4, cols: 4 },
  { day: 7, type: 'crossword', crossword: crossword07 },
  { day: 8, type: 'murdoku', case: hytta },
  { day: 9, type: 'jigsaw', image: 'day09.svg', rows: 5, cols: 5 },
  { day: 10, type: 'crossword', crossword: crossword10 },
]

export const TOTAL_DOORS = 24

export const getDay = (n: number) => days.find((d) => d.day === n)

export const GAME_NAMES: Record<Day['type'], string> = {
  sudoku: 'Sudoku',
  jigsaw: 'Puslespill',
  crossword: 'Kryssord',
  murdoku: 'Murdoku',
}
