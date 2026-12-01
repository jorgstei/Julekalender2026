// Generous answer checking for the door questions.

export type Question =
  /** Answered with day/month/year dropdowns. `answer` is YYYY-MM-DD. */
  | { question: string; type: 'date'; answer: string }
  /** Any of `answers` is accepted (case, spaces and hyphens ignored, one typo allowed). */
  | { question: string; type: 'text'; answers: string[] }
  /** Accepted if the answer contains any of `words`. */
  | { question: string; type: 'contains'; words: string[] }
  /** The number itself ("23", "23 år") or one of `words` ("tjuetre"). */
  | { question: string; type: 'number'; answer: number; words?: string[] }
  /** One button per option; `answer` is the right one. */
  | { question: string; type: 'choice'; options: string[]; answer: string }

/** What the page shows before answering; the answer fields are stored encrypted. */
export type DoorQuestion =
  | { question: string; type: 'date' | 'text' | 'contains' | 'number' }
  | { question: string; type: 'choice'; options: string[] }

/** Lowercase and drop hyphens and whitespace: "Inger-Lise" → "ingerlise". */
export function normalize(s: string): string {
  return s.toLocaleLowerCase('nb').replace(/[\s\-‐–—]+/g, '')
}

/** True if a and b differ by at most one insertion, deletion or substitution. */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  let j = 0
  let edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
      continue
    }
    if (++edits > 1) return false
    if (a.length > b.length) i++
    else if (b.length > a.length) j++
    else {
      i++
      j++
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1
}

// Short answers would accept almost anything with a typo allowance.
const MIN_FUZZY_LENGTH = 4

const fuzzyEquals = (given: string, answer: string) => {
  const want = normalize(answer)
  return given === want || (want.length >= MIN_FUZZY_LENGTH && withinOneEdit(given, want))
}

export function isCorrect(q: Question, input: string): boolean {
  const given = normalize(input)
  if (!given) return false
  switch (q.type) {
    case 'date':
    case 'choice':
      return input === q.answer
    case 'text':
      return q.answers.some((ans) => fuzzyEquals(given, ans))
    case 'contains':
      return q.words.some((w) => given.includes(normalize(w)))
    case 'number': {
      const digits = given.match(/\d+/g)
      if (digits) return digits.length === 1 && Number(digits[0]) === q.answer
      const withoutUnit = given.replace(/år$/, '')
      return (q.words ?? []).some((w) => fuzzyEquals(withoutUnit, w))
    }
  }
}
