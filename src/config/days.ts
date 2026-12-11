// ─────────────────────────────────────────────────────────────
//  Kalenderens innhold. Én oppføring per luke.
//
//  • jigsaw.image: filnavn i public/jigsaw/ – bytt bildet der
//  • crossword: se src/content/crosswords/
//  • queens: se src/content/queens/ (lag nye med `node scripts/queens.ts 8`)
//  • Luker uten oppføring vises som «kommer snart».
// ─────────────────────────────────────────────────────────────

import type { CrosswordData } from '../games/crossword/model.ts'
import type { MurdokuCase } from '../games/murdoku/model.ts'
import type { QueensPuzzle } from '../games/queens/model.ts'
import { easy, hard, medium, tricky } from '../content/sudoku/puzzles.ts'
import crossword03 from '../content/crosswords/day03.ts'
import crossword07 from '../content/crosswords/day07.ts'
import crossword10 from '../content/crosswords/day10.ts'
import crossword13 from '../content/crosswords/day13.ts'
import julebordet from '../content/murdoku/julebordet.ts'
import hytta from '../content/murdoku/hytta.ts'
import nordpolen from '../content/murdoku/nordpolen.ts'
import queens11 from '../content/queens/day11.ts'
import queens14 from '../content/queens/day14.ts'

interface BaseDay {
  day: number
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
  /** Roughly how many pieces. Rows/columns are picked from the image shape so pieces stay square-ish. */
  pieces: number
}

export interface CrosswordDay extends BaseDay {
  type: 'crossword'
  crossword: CrosswordData
}

export interface MurdokuDay extends BaseDay {
  type: 'murdoku'
  case: MurdokuCase
}

export interface QueensDay extends BaseDay {
  type: 'queens'
  puzzle: QueensPuzzle
}

export type Day = SudokuDay | JigsawDay | CrosswordDay | MurdokuDay | QueensDay

export const days: Day[] = [
  { day: 1, type: 'sudoku', ...easy },
  { day: 2, type: 'jigsaw', image: 'day02.jpg', pieces: 20 },
  { day: 3, type: 'crossword', crossword: crossword03 },
  { day: 4, type: 'murdoku', case: julebordet },
  { day: 5, type: 'sudoku', ...medium },
  { day: 6, type: 'jigsaw', image: 'day06.jpg', pieces: 28 },
  { day: 7, type: 'crossword', crossword: crossword07 },
  { day: 8, type: 'murdoku', case: hytta },
  { day: 9, type: 'jigsaw', image: 'day09.jpg', pieces: 35 },
  { day: 10, type: 'crossword', crossword: crossword10 },
  { day: 11, type: 'queens', puzzle: queens11 },
  { day: 12, type: 'sudoku', ...tricky },
  { day: 13, type: 'crossword', crossword: crossword13 },
  { day: 14, type: 'queens', puzzle: queens14 },
  { day: 15, type: 'murdoku', case: nordpolen },
  { day: 16, type: 'sudoku', ...hard },
]

export const TOTAL_DOORS = 24

export const getDay = (n: number) => days.find((d) => d.day === n)

export const GAME_NAMES: Record<Day['type'], string> = {
  sudoku: 'Sudoku',
  jigsaw: 'Puslespill',
  crossword: 'Kryssord',
  murdoku: 'Murdoku',
  queens: 'Dronninger',
}
