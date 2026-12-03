import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { days } from './days.ts'
import { countSolutions, isValidSolution } from '../games/sudoku/solver.ts'
import { validate } from '../games/crossword/model.ts'
import { findMurderer, isWalkable, personSatisfied, solve } from '../games/murdoku/model.ts'
import * as queens from '../games/queens/model.ts'

describe('days', () => {
  it('has unique day numbers between 1 and 24', () => {
    const nums = days.map((d) => d.day)
    expect(new Set(nums).size).toBe(nums.length)
    for (const n of nums) expect(n >= 1 && n <= 24).toBe(true)
  })

  for (const d of days) {
    describe(`luke ${d.day} (${d.type})`, () => {
      if (d.type === 'sudoku') {
        it('has a valid, unique solution matching the givens', () => {
          expect(d.puzzle).toMatch(/^[1-9.]{81}$/)
          expect(isValidSolution(d.solution)).toBe(true)
          for (let i = 0; i < 81; i++) if (d.puzzle[i] !== '.') expect(d.puzzle[i]).toBe(d.solution[i])
          expect(countSolutions(d.puzzle)).toBe(1)
        })
      }

      if (d.type === 'crossword') {
        it('has consistent crossings', () => {
          expect(validate(d.crossword)).toEqual([])
        })
      }

      if (d.type === 'jigsaw') {
        it('has an image in public/jigsaw/', () => {
          expect(existsSync(new URL(`../../public/jigsaw/${d.image}`, import.meta.url))).toBe(true)
        })
      }

      if (d.type === 'queens') {
        const { regions, solution } = d.puzzle
        const n = regions.length
        it('has n rows of n cells in n connected regions', () => {
          for (const row of regions) expect(row).toHaveLength(n)
          const ids = [...new Set(regions.join(''))]
          expect(ids).toHaveLength(n)
          for (const ch of ids) {
            const cells = [...regions.join('')].flatMap((x, k) => (x === ch ? [k] : []))
            const seen = new Set([cells[0]])
            const stack = [cells[0]]
            while (stack.length) {
              const k = stack.pop()!
              for (const j of [k - n, k + n, k % n ? k - 1 : -1, (k + 1) % n ? k + 1 : -1])
                if (cells.includes(j) && !seen.has(j)) seen.add(j), stack.push(j)
            }
            expect(seen.size).toBe(cells.length)
          }
        })
        it('has exactly one solution, reachable without guessing', () => {
          expect(queens.solve(regions, 2)).toEqual([solution])
          expect(queens.solvableByLogic(regions)).toBe(true)
        })
      }

      if (d.type === 'murdoku') {
        const cs = d.case
        it('has a well-formed grid', () => {
          const n = cs.rooms.length
          expect(cs.people.length).toBe(n)
          expect(cs.objects.length).toBe(n)
          for (const row of [...cs.rooms, ...cs.objects]) expect(row.length).toBe(n)
          for (const row of cs.rooms) for (const ch of row) expect(cs.roomInfo[ch]).toBeDefined()
          expect(cs.people.filter((p) => p.victim)).toHaveLength(1)
        })
        it('stated solution follows all rules', () => {
          for (const p of cs.people) expect(isWalkable(cs, ...cs.solution[p.id])).toBe(true)
          expect(new Set(Object.values(cs.solution).map(([r]) => r)).size).toBe(cs.people.length)
          expect(new Set(Object.values(cs.solution).map(([, c]) => c)).size).toBe(cs.people.length)
          for (const p of cs.people) expect(personSatisfied(cs, p, cs.solution)).toBe(true)
          expect(findMurderer(cs, cs.solution)).toBe(cs.murderer)
        })
        it('has exactly one solution', () => {
          const sols = solve(cs, 2)
          expect(sols).toHaveLength(1)
          expect(sols[0]).toEqual(cs.solution)
        })
      }
    })
  }
})
