import type { CrosswordData } from '../../games/crossword/model.ts'

// PLASSHOLDER – bytt gjerne ut med egne ord og hint!
const crossword: CrosswordData = {
  title: 'Julematen',
  entries: [
    { answer: 'PINNEKJØTT', clue: 'Julemiddag på Vestlandet, dampet over bjørkepinner', row: 0, col: 0, dir: 'across' },
    { answer: 'PAKKE', clue: 'Innpakket gave', row: 0, col: 0, dir: 'down' },
    { answer: 'JULEKORT', clue: 'Sendes i posten til slekt og venner', row: 0, col: 6, dir: 'down' },
    { answer: 'LUTEFISK', clue: 'Tørrfisk lagt i lut', row: 3, col: 3, dir: 'across' },
    { answer: 'MARSIPAN', clue: 'Søt mandelmasse, gjerne formet som en gris', row: 6, col: 4, dir: 'across' },
    { answer: 'NÅL', clue: 'Juletreet drysser dem utover gulvet (entall)', row: 6, col: 11, dir: 'down' },
  ],
}

export default crossword
