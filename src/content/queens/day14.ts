import type { QueensPuzzle } from '../../games/queens/model.ts'

// Laget med `node scripts/queens.ts 9 14`. Én bokstav per region.
const puzzle: QueensPuzzle = {
  regions: [
    'CCCBBAAEE',
    'CDDBAAEEE',
    'CFDDDEEEE',
    'CFDDFFFEE',
    'FFFFFIEEI',
    'FGGFFIEII',
    'GGFFHIIII',
    'GFFHHHIII',
    'GFFHHIIII',
  ],
  solution: [6, 3, 0, 2, 7, 4, 1, 5, 8],
}

export default puzzle
