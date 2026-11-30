import type { Question } from '../lib/answers.ts'

// Spørsmål som må besvares før en luke åpnes. Luker uten spørsmål åpnes direkte.
// To feil svar gir fem minutters utestengelse.
export const questions: Record<number, Question> = {
  1: { type: 'date', question: 'Hvilken dag møttes vi for første gang?', answer: '2022-08-19' },
  2: { type: 'number', question: 'Hvor mange hull har Jørgen i låret?', answer: 7, words: ['sju', 'syv'] },
  3: {
    type: 'text',
    question: 'Hvem i din familie møtte jeg først?',
    answers: ['Bestemor', 'Bestemor Dokka', 'Inger-Lise'],
  },
  4: { type: 'contains', question: 'Hva har Jørgen lyst til å henge over pulten på soverommet?', words: ['sverd'] },
  5: {
    type: 'text',
    question: 'Hva er et møbel vi faktisk har vært enige om at er fint ved første forsøk?',
    answers: ['Ingen', 'Seng', 'Kommode', 'Teppe', 'TV-benk'],
  },
  6: { type: 'number', question: 'Hvor gammel var jeg da vi møttes? (sorry 💀)', answer: 23, words: ['tjuetre'] },
  7: { type: 'choice', question: "Var det plass til gaming-pc'n i Frysjaveien?", options: ['Ja', 'Nei'], answer: 'Nei' },
  8: { type: 'date', question: 'Hvilken dag flyttet vi inn i Frysjaveien?', answer: '2024-05-01' },
  9: {
    type: 'contains',
    question: 'Hvor var den første festen du var med på?',
    words: ['Magnus', 'Christian', 'Kristian', 'Solsiden'],
  },
  10: { type: 'text', question: 'Hva heter ølen som Jørgen oppdaget på Pstereo?', answers: ['Darwin IPA', 'Darwin'] },
}
