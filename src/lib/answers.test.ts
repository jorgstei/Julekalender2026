import { describe, expect, it } from 'vitest'
import { isCorrect, normalize, withinOneEdit, type Question } from './answers.ts'
import { decrypt, encrypt } from './secret.ts'
import { questions, withAnswer } from '../content/questions.ts'
import { encryptedAnswers } from '../content/answers.encrypted.ts'

// Made-up questions: the real answers are encrypted and shouldn't appear in the repo.
const date: Question = { type: 'date', question: '', answer: '2020-03-14' }
const number: Question = { type: 'number', question: '', answer: 7, words: ['sju', 'syv'] }
const age: Question = { type: 'number', question: '', answer: 31, words: ['trettien'] }
const names: Question = { type: 'text', question: '', answers: ['Bestefar', 'Hans-Petter'] }
const furniture: Question = { type: 'text', question: '', answers: ['Sofa', 'TV-benk'] }
const contains: Question = { type: 'contains', question: '', words: ['ski', 'Holmenkollen'] }
const choice: Question = { type: 'choice', question: '', options: ['Ja', 'Nei'], answer: 'Ja' }

describe('answers', () => {
  it('normalizes case, spaces and hyphens', () => {
    expect(normalize(' Inger-Lise ')).toBe('ingerlise')
    expect(normalize('Inger Lise')).toBe('ingerlise')
    expect(normalize('TV-BENK')).toBe('tvbenk')
  })

  it('allows exactly one edit', () => {
    expect(withinOneEdit('bestemor', 'bestemor')).toBe(true)
    expect(withinOneEdit('bestemor', 'bestmor')).toBe(true)
    expect(withinOneEdit('bestemor', 'bestemorr')).toBe(true)
    expect(withinOneEdit('bestemor', 'bastemor')).toBe(true)
    expect(withinOneEdit('bestemor', 'bastmor')).toBe(false)
  })

  it('checks dates exactly', () => {
    expect(isCorrect(date, '2020-03-14')).toBe(true)
    expect(isCorrect(date, '2020-03-15')).toBe(false)
  })

  it('checks small numbers strictly', () => {
    for (const a of ['7', ' 7 ', 'Sju', 'syv']) expect(isCorrect(number, a)).toBe(true)
    for (const a of ['8', '1', '77', '']) expect(isCorrect(number, a)).toBe(false)
  })

  it('checks numbers with or without units and words', () => {
    for (const a of ['31', '31 år', 'Trettien', 'tretti en år', 'trettien år']) expect(isCorrect(age, a)).toBe(true)
    for (const a of ['30', '32', '131', '3 og 1', 'trettito']) expect(isCorrect(age, a)).toBe(false)
  })

  it('is generous with names', () => {
    for (const a of ['bestefar', 'Bestfar', 'Hans-Petter', 'hans petter', 'hanspetter', 'Hans Peter']) expect(isCorrect(names, a)).toBe(true)
    expect(isCorrect(names, 'Mamma')).toBe(false)
  })

  it('accepts any of several answers', () => {
    for (const a of ['sofa', 'TV-benk', 'tv benk', 'tvbenk', 'Tvbnk']) expect(isCorrect(furniture, a)).toBe(true)
    expect(isCorrect(furniture, 'stol')).toBe(false)
  })

  it('accepts anything containing a word', () => {
    for (const a of ['ski', 'På SKI', 'i Holmenkollen!', 'holmen-kollen']) expect(isCorrect(contains, a)).toBe(true)
    expect(isCorrect(contains, 'hjemme')).toBe(false)
  })

  it('checks yes/no buttons', () => {
    expect(isCorrect(choice, 'Ja')).toBe(true)
    expect(isCorrect(choice, 'Nei')).toBe(false)
  })
})

describe('encrypted answers', () => {
  it('round-trips, including æøå', () => {
    const text = JSON.stringify({ answers: ['Blåbærsyltetøy', 'Ærlig talt'] })
    expect(decrypt(encrypt(text, 3), 3)).toBe(text)
    expect(encrypt(text, 3)).not.toBe(encrypt(text, 4))
  })

  it('has exactly one answer per question', () => {
    expect(Object.keys(encryptedAnswers).sort()).toEqual(Object.keys(questions).sort())
  })

  for (const day of Object.keys(questions).map(Number)) {
    it(`decrypts a valid answer for luke ${day}`, () => {
      const q = withAnswer(day)
      const strings = (xs: unknown) => Array.isArray(xs) && xs.length > 0 && xs.every((x) => typeof x === 'string')
      switch (q.type) {
        case 'date':
          expect(q.answer).toMatch(/^\d{4}-\d{2}-\d{2}$/)
          break
        case 'choice':
          expect(q.options).toContain(q.answer)
          break
        case 'text':
          expect(strings(q.answers)).toBe(true)
          break
        case 'contains':
          expect(strings(q.words)).toBe(true)
          break
        case 'number':
          expect(Number.isInteger(q.answer)).toBe(true)
          break
      }
    })
  }
})
