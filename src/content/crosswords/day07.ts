import type { CrosswordData } from '../../games/crossword/model.ts'

// PLASSHOLDER – bytt gjerne ut med egne ord og hint!
const crossword: CrosswordData = {
  title: 'Nissens verksted',
  entries: [
    { answer: 'ADVENT', clue: 'De fire søndagene før jul', row: 0, col: 1, dir: 'down' },
    { answer: 'KRANS', clue: 'Henger på døra – eller har fire lys', row: 2, col: 7, dir: 'down' },
    { answer: 'REINSDYR', clue: 'Trekker sleden til julenissen', row: 3, col: 0, dir: 'across' },
    { answer: 'SLEDE', clue: 'Nissens fremkomstmiddel', row: 3, col: 4, dir: 'down' },
    { answer: 'TREET', clue: 'Står pyntet i stua (bestemt form)', row: 5, col: 1, dir: 'across' },
    { answer: 'MANDEL', clue: 'Den heldige finner den i risengrynsgrøten', row: 7, col: 0, dir: 'across' },
  ],
}

export default crossword
