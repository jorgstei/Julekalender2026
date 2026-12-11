import type { CrosswordData } from '../../games/crossword/model.ts'

// Harry Potter – før turen til Warner Bros. Studio Tour London.
// Navn merket «norsk navn» er fra de norske oversettelsene.
const crossword: CrosswordData = {
  title: 'Galtvort',
  entries: [
    { answer: 'DRAGE', clue: 'Ildsprutende beist Harry må forbi for å få tak i gullegget', row: 0, col: 0, dir: 'down' },
    { answer: 'PATRONUS', clue: 'Sølvhvit beskytter mot dementorer – Harrys er en hjort', row: 0, col: 8, dir: 'down' },
    { answer: 'HAGRID', clue: '«Du er en trollmann, Harry!»', row: 1, col: 7, dir: 'across' },
    { answer: 'NIMBUS', clue: 'Harrys første kost: ___ 2000', row: 1, col: 3, dir: 'down' },
    { answer: 'ACCIO', clue: 'Formelen som får ting til å fly til deg', row: 2, col: 0, dir: 'across' },
    { answer: 'VOLDEMORT', clue: 'Han-som-ikke-må-nevnes', row: 3, col: 5, dir: 'down' },
    { answer: 'TRYLLESTAV', clue: '«Det er ___en som velger trollmannen», sier Ollivander', row: 4, col: 10, dir: 'down' },
    { answer: 'HUMLESNURR', clue: 'Rektor på Galtvort med langt, hvitt skjegg (norsk navn)', row: 5, col: 2, dir: 'across' },
    { answer: 'GALTVORT', clue: 'Høyere skole for hekseri og trolldom (norsk navn)', row: 6, col: 1, dir: 'down' },
    { answer: 'FØNIKS', clue: 'Fawkes er en ___ – tårene hans kan lege sår', row: 6, col: 12, dir: 'down' },
    { answer: 'LYN', clue: 'Formen på arret i pannen til Harry', row: 8, col: 10, dir: 'across' },
    { answer: 'STUDIO', clue: 'Warner Bros. ___ Tour London – dit skal vi! 🎬', row: 9, col: 0, dir: 'across' },
    { answer: 'DOBBY', clue: 'Husalven som ble fri med en sokk', row: 9, col: 3, dir: 'down' },
    { answer: 'UGLE', clue: 'Leverer posten i trollmannsverdenen', row: 9, col: 7, dir: 'across' },
    { answer: 'KOST', clue: 'Det man flyr på i rumpeldunk', row: 11, col: 7, dir: 'across' },
    { answer: 'HEDVIG', clue: 'Harrys snøhvite ugle (norsk navn)', row: 13, col: 7, dir: 'across' },
  ],
}

export default crossword
