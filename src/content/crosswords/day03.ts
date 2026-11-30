import type { CrosswordData } from '../../games/crossword/model.ts'

// PLASSHOLDER – bytt gjerne ut med egne ord og hint!
// row/col er posisjonen til første bokstav (0 = øverst/venstre).
// Kjør `npm test` for å sjekke at ordene krysser riktig.
const crossword: CrosswordData = {
  title: 'Julestemning',
  entries: [
    { answer: 'NISSE', clue: 'Kommer med gaver på julaften', row: 0, col: 1, dir: 'down' },
    { answer: 'GAVE', clue: 'Ligger under treet', row: 1, col: 9, dir: 'down' },
    { answer: 'SNØ', clue: 'Hvitt og kaldt, faller fra himmelen', row: 2, col: 1, dir: 'across' },
    { answer: 'GRAN', clue: 'Det vanligste juletreet', row: 3, col: 5, dir: 'down' },
    { answer: 'PEPPERKAKE', clue: 'Krydret småkake, gjerne formet som et hjerte', row: 4, col: 0, dir: 'across' },
    { answer: 'STJERNE', clue: 'Pynter toppen av juletreet', row: 6, col: 0, dir: 'across' },
    { answer: 'RIBBE', clue: 'Julemiddag med sprø svor', row: 6, col: 4, dir: 'down' },
  ],
}

export default crossword
