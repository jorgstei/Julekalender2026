import { describe, expect, it } from 'vitest'
import { formatTime } from './timer.ts'

describe('formatTime', () => {
  it('shows minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(7_999)).toBe('0:07')
    expect(formatTime(4 * 60_000 + 7_000)).toBe('4:07')
  })

  it('adds hours past an hour', () => {
    expect(formatTime(3_600_000 + 2 * 60_000 + 9_000)).toBe('1:02:09')
  })
})
