import { describe, expect, it } from 'vitest'
import { isCorrect, normalize, withinOneEdit } from './answers.ts'
import { questions } from '../content/questions.ts'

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

  it('checks the date question', () => {
    expect(isCorrect(questions[1], '2022-08-19')).toBe(true)
    expect(isCorrect(questions[1], '2022-08-20')).toBe(false)
  })

  it('checks the number question strictly', () => {
    for (const a of ['7', ' 7 ', 'Sju', 'syv']) expect(isCorrect(questions[2], a)).toBe(true)
    for (const a of ['8', '1', '77', '']) expect(isCorrect(questions[2], a)).toBe(false)
  })

  it('is generous with names', () => {
    for (const a of ['bestemor', 'Bestemor Dokka', 'bestemor-dokka', 'Inger-Lise', 'inger lise', 'ingerlise', 'Ingerlis', 'Bestmor'])
      expect(isCorrect(questions[3], a)).toBe(true)
    expect(isCorrect(questions[3], 'Mamma')).toBe(false)
  })

  it('accepts anything mentioning a sword', () => {
    for (const a of ['sverd', 'Et SVERD', 'sverdet fra ringenes herre', 'samurai-sverd']) expect(isCorrect(questions[4], a)).toBe(true)
    expect(isCorrect(questions[4], 'en plakat')).toBe(false)
  })

  it('checks numbers with or without units and words', () => {
    for (const a of ['23', '23 år', 'Tjuetre', 'tjue tre år', 'tjuetre år']) expect(isCorrect(questions[6], a)).toBe(true)
    for (const a of ['22', '24', '123', '2 og 3', 'tjuefire']) expect(isCorrect(questions[6], a)).toBe(false)
  })

  it('checks yes/no buttons', () => {
    expect(isCorrect(questions[7], 'Nei')).toBe(true)
    expect(isCorrect(questions[7], 'Ja')).toBe(false)
  })

  it('checks the move-in date', () => {
    expect(isCorrect(questions[8], '2024-05-01')).toBe(true)
    expect(isCorrect(questions[8], '2024-01-05')).toBe(false)
  })

  it('accepts anything mentioning the first party', () => {
    for (const a of ['hos Magnus', 'Christian sin fest', 'kristian', 'Solsiden', 'på solsiden!']) expect(isCorrect(questions[9], a)).toBe(true)
    expect(isCorrect(questions[9], 'hjemme')).toBe(false)
  })

  it('accepts the beer name', () => {
    for (const a of ['Darwin IPA', 'darwin ipa', 'Darwin', 'Darwinipa', 'Darwn IPA']) expect(isCorrect(questions[10], a)).toBe(true)
    expect(isCorrect(questions[10], 'Hansa')).toBe(false)
  })

  it('accepts any of the furniture', () => {
    for (const a of ['Ingen', 'seng', 'kommode', 'teppe', 'TV-benk', 'tv benk', 'tvbenk', 'Komode']) expect(isCorrect(questions[5], a)).toBe(true)
    expect(isCorrect(questions[5], 'sofa')).toBe(false)
  })
})
