# Julekalender 2026 🎄

A puzzle advent calendar: every door opens a small puzzle (sudoku, jigsaw, crossword or Murdoku).
Built with Vite + React + TypeScript + Tailwind. It is a static site with no backend, hosted on GitHub Pages.

## Getting started

```sh
npm install
npm run dev        # http://localhost:5173/Julekalender2026/  (all doors open in dev)
npm test           # checks that every puzzle is valid and solvable
npm run build      # production build in dist/
```

## Editing the content

Everything is configured in **`src/config/days.ts`**, one entry per day. Days without an entry show as "kommer snart".

### Personal message
Add `message: '...'` to a day. It's shown in the popup when that day is solved.

### Jigsaw images
1. Put your image in `public/jigsaw/` (jpg/png/webp, roughly square works best, ~1000 px is plenty).
2. Update `image: 'day02.jpg'` in `days.ts`. Or just give the file the same name as the placeholder (and change the extension in `days.ts`).
3. Change `rows`/`cols` to make it easier or harder.

### Crosswords
Edit `src/content/crosswords/dayNN.ts`. Each word is:

```ts
{ answer: 'JULENISSE', clue: 'Kommer med gaver', row: 0, col: 0, dir: 'across' } // or 'down'
```

`row`/`col` is the position of the first letter (0 = top/left). The grid size and clue numbers are worked out automatically.
Run `npm test`. It reports words that don't cross correctly or that touch each other and form unintended words.

Tip: sketch the grid on graph paper first, then write down the coordinates.

### Sudoku
`src/content/sudoku/puzzles.ts`: 81 characters, row by row, `.` for empty cells, plus the solution. `npm test` checks that there is exactly one solution.

### Murdoku
`src/content/murdoku/*.ts`. The map is a set of string grids (rooms and objects). The clues are structured, so `npm test` can prove that each case has exactly one solution and one murderer.

## Testing locked doors

On the live site, door N opens on December N (Norwegian time). To test:

- `?preview=1`: all doors open (for the rest of the browser session)
- `?date=2026-12-05`: pretend today is that date
- `?preview=0`: back to normal

In preview mode (and in `npm run dev`) each puzzle also has a **🔑 Vis fasit** button that overlays the correct answer in blue. It doesn't change progress and doesn't count as solving the puzzle.

Progress is stored in the browser's localStorage. "↺ Start på nytt" resets a single puzzle.

## Deploy (GitHub Pages)

1. Create a repo named **`Julekalender2026`** on GitHub (for a different name, change `base` in `vite.config.ts`).
2. `git remote add origin … && git push -u origin main`
3. On GitHub, go to **Settings → Pages → Source: GitHub Actions**.
4. Every push to `main` runs the tests, builds and deploys. The site ends up at `https://<username>.github.io/Julekalender2026/`.

Note: the lock is client-side only, so someone who digs into the source code can find the answers. Don't send the link to anyone who would cheat 😉
