import { describe, expect, it } from 'vitest'
import { gridFor, makeEdges, piecePath } from './shape.ts'

describe('jigsaw shape', () => {
  it('picks a grid that keeps pieces roughly square', () => {
    expect(gridFor(20, 1535 / 2048)).toEqual({ rows: 4, cols: 5 })
    expect(gridFor(28, 2048 / 1152)).toEqual({ rows: 7, cols: 4 })
    expect(gridFor(35, 2048 / 1536)).toEqual({ rows: 7, cols: 5 })
    expect(gridFor(16, 1)).toEqual({ rows: 4, cols: 4 })
  })

  it('makes neighbouring edges fit together and borders flat', () => {
    const rows = 5
    const cols = 4
    const edges = makeEdges(rows, cols, 42)
    const at = (r: number, c: number) => edges[r * cols + c]
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const e = at(r, c)
        if (r === 0) expect(e.top).toBe(0)
        if (c === 0) expect(e.left).toBe(0)
        if (r === rows - 1) expect(e.bottom).toBe(0)
        else expect(at(r + 1, c).top).toBe(-e.bottom)
        if (c === cols - 1) expect(e.right).toBe(0)
        else expect(at(r, c + 1).left).toBe(-e.right)
      }
  })

  it('produces a closed path', () => {
    const d = piecePath(100, 100, 26, { top: 1, right: -1, bottom: 0, left: 1 })
    expect(d.startsWith('M')).toBe(true)
    expect(d.endsWith('Z')).toBe(true)
    expect(d).not.toContain('NaN')
  })
})
