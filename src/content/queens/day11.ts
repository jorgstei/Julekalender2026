import type { QueensPuzzle } from '../../games/queens/model.ts'

// Laget med `node scripts/queens.ts 8 11`. Én bokstav per region.
const puzzle: QueensPuzzle = {
  regions: [
    'AAACBBBB',
    'CCCCBBBB',
    'CCDCCBBB',
    'CCDCEEBB',
    'CCDDEEEB',
    'HFFDDDEB',
    'HFDDDGEE',
    'HHHHGGGE',
  ],
  solution: [0, 7, 4, 2, 6, 1, 5, 3],
}

export default puzzle
