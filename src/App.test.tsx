// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import App from './App.tsx'
import { days } from './config/days.ts'

// Lets React know act() is available in this environment.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

beforeAll(() => {
  // jsdom lacks these.
  globalThis.ResizeObserver ??= class {
    constructor(private cb: ResizeObserverCallback) {}
    observe(el: Element) {
      this.cb([{ contentRect: { width: 400 } } as ResizeObserverEntry], this as unknown as ResizeObserver)
      void el
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

let root: Root | null = null
let container: HTMLDivElement

async function render(path: string) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )
  })
  return container
}

afterEach(() => {
  act(() => root?.unmount())
  container.remove()
  localStorage.clear()
})

const buttons = (label: string) => [...container.querySelectorAll('button')].filter((b) => b.textContent?.includes(label))

describe('app smoke test', () => {
  it('renders the calendar with 24 doors', async () => {
    const el = await render('/')
    expect(el.textContent).toContain('Julekalender')
    expect(el.querySelectorAll('a[href^="/luke/"]').length).toBe(days.length)
  })

  for (const d of days) {
    it(`renders luke ${d.day} (${d.type})`, async () => {
      const el = await render(`/luke/${d.day}`)
      expect(el.querySelector('h1')?.textContent).toBe(`Luke ${d.day}`)
    })
  }

  for (const d of days) {
    it(`shows the answer for luke ${d.day} in demo mode`, async () => {
      const el = await render(`/luke/${d.day}`)
      await act(async () => buttons('Vis fasit')[0].click())
      expect(buttons('Skjul fasit')).toHaveLength(1)
      if (d.type === 'sudoku') {
        const cells = [...el.querySelectorAll('button[aria-label^="Rad"]')].map((b) => b.textContent).join('')
        expect(cells).toBe(d.solution)
      }
      if (d.type === 'murdoku') expect(el.textContent).toContain('Morderen er')
    })
  }

  it('solves a sudoku through the number pad', async () => {
    const d = days.find((x) => x.type === 'sudoku')!
    if (d.type !== 'sudoku') return
    const el = await render(`/luke/${d.day}`)
    const cells = [...el.querySelectorAll('button[aria-label^="Rad"]')] as HTMLButtonElement[]
    expect(cells).toHaveLength(81)
    for (let i = 0; i < 81; i++) {
      if (d.puzzle[i] !== '.') continue
      await act(async () => cells[i].click())
      const pad = [...el.querySelectorAll('button')].find((b) => b.textContent === d.solution[i] && !b.ariaLabel)!
      await act(async () => pad.click())
    }
    expect(el.textContent).toContain(`Luke ${d.day} løst!`)
  })

  it('solves a murdoku by placing people and accusing the murderer', async () => {
    const d = days.find((x) => x.type === 'murdoku')!
    if (d.type !== 'murdoku') return
    const cs = d.case
    const el = await render(`/luke/${d.day}`)
    for (const p of cs.people) {
      const chip = buttons(p.name).find((b) => b.textContent?.includes(p.name) && !b.ariaLabel)!
      await act(async () => chip.click())
      // make sure this person is selected (clicking a selected chip deselects it)
      if (!chip.className.includes('bg-gull-400')) await act(async () => chip.click())
      const [r, c] = cs.solution[p.id]
      const cell = el.querySelector(`button[aria-label^="${String.fromCharCode(65 + c)}${r + 1},"]`) as HTMLButtonElement
      await act(async () => cell.click())
    }
    expect(el.textContent).toContain('Hvem er morderen?')
    const murderer = cs.people.find((p) => p.id === cs.murderer)!
    const accuse = buttons(murderer.name).at(-1)!
    await act(async () => accuse.click())
    expect(el.textContent).toContain(`Luke ${d.day} løst!`)
  })

  it('accepts typing in the crossword', async () => {
    const d = days.find((x) => x.type === 'crossword')!
    if (d.type !== 'crossword') return
    const el = await render(`/luke/${d.day}`)
    const first = d.crossword.entries[0]
    await act(async () => buttons(first.clue)[0].click())
    const input = el.querySelector('input[aria-label="Skriv bokstav"]') as HTMLInputElement
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    for (const ch of first.answer) {
      await act(async () => {
        setter.call(input, ' ' + ch.toLowerCase())
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
    }
    const text = [...el.querySelectorAll('button.aspect-square')].map((b) => b.textContent).join('')
    for (const ch of first.answer) expect(text).toContain(ch)
  })
})
