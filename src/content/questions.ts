import type { DoorQuestion, Question } from '../lib/answers.ts'
import { decrypt } from '../lib/secret.ts'
import { encryptedAnswers } from './answers.encrypted.ts'

// Spørsmål som må besvares før en luke åpnes. Luker uten spørsmål åpnes direkte.
// To feil svar gir fem minutters utestengelse.
// The answers live encrypted in answers.encrypted.ts. Edit answers.local.json and run
// `npm run answers:encrypt` (see README).
export const questions: Record<number, DoorQuestion> = {
  1: { type: 'date', question: 'Hvilken dag møttes vi for første gang?' },
  2: { type: 'number', question: 'Hvor mange hull har Jørgen i låret?' },
  3: { type: 'text', question: 'Hvem i din familie møtte jeg først?' },
  4: { type: 'contains', question: 'Hva har Jørgen lyst til å henge over pulten på soverommet?' },
  5: { type: 'text', question: 'Hva er et møbel vi faktisk har vært enige om at er fint ved første forsøk?' },
  6: { type: 'number', question: 'Hvor gammel var jeg da vi møttes? (sorry 💀)' },
  7: { type: 'choice', question: "Var det plass til gaming-pc'n i Frysjaveien?", options: ['Ja', 'Nei'] },
  8: { type: 'date', question: 'Hvilken dag flyttet vi inn i Frysjaveien?' },
  9: { type: 'contains', question: 'Hvor var den første festen du var med på?' },
  10: { type: 'text', question: 'Hva heter ølen som Jørgen oppdaget på Pstereo?' },
  11: { type: 'text', question: 'Hvor skal vi i dag?' },
}

/** The day's question together with its decrypted answer. */
export function withAnswer(day: number): Question {
  return { ...questions[day], ...JSON.parse(decrypt(encryptedAnswers[day], day)) }
}
