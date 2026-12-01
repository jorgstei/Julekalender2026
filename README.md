# Julekalender 2026 🎄

A puzzle advent calendar: every door opens a small puzzle (sudoku, jigsaw, crossword or Murdoku).
Built with Vite + React + TypeScript + Tailwind. It is a static site with no backend, hosted on GitHub Pages.

## Getting started

```sh
npm install
npm run dev        # http://localhost:5173/  (all doors open in dev)
npm test           # checks that every puzzle is valid and solvable
npm run build      # production build in dist/
```

## Editing the content

Everything is configured in **`src/config/days.ts`**, one entry per day. Days without an entry show as "kommer snart".

### Door questions
`src/content/questions.ts` has a question per day that must be answered before the puzzle shows. Two wrong answers lock the door for 5 minutes. Answers ignore case, spaces and hyphens, and allow one typo (for answers of 4+ characters). Types: `date` (day/month/year dropdowns), `text` (list of accepted answers), `contains` (answer must include a word), `number` (the number, optionally with "år", or a written-out word) and `choice` (buttons, e.g. Ja/Nei). Days without a question open directly. In preview mode there's a "Hopp over" button.

The answers are kept encrypted so they can't be read on GitHub or in the page source (it's obfuscation, since the key is in the code too):
- The questions themselves are in `src/content/questions.ts`. The answers are in **`src/content/answers.local.json`**, which is gitignored and only exists on your machine.
- After changing answers, run `npm run answers:encrypt`. It writes `src/content/answers.encrypted.ts`, which is the file you commit.
- On a new machine, `npm run answers:decrypt` recreates `answers.local.json` from the encrypted file.
- Fields per type: `date` → `{ "answer": "2024-05-01" }`, `text` → `{ "answers": [...] }`, `contains` → `{ "words": [...] }`, `number` → `{ "answer": 23, "words": ["tjuetre"] }`, `choice` → `{ "answer": "Nei" }` (the options stay in `questions.ts`). `npm test` checks that every question has a valid answer.

### Jigsaw images
1. Put your image in `public/jigsaw/` (jpg/png/webp, any shape; ~1500–2000 px on the long side is plenty).
2. Update `image: 'day02.jpg'` in `days.ts`, or just overwrite the existing file with the same name.
3. Change `pieces` to make it easier or harder. Rows and columns are picked automatically from the image's shape, so the pieces stay roughly square.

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

1. The site uses the custom domain in `public/CNAME` and is served from `/` (`base` in `vite.config.ts`). Without a custom domain, set `base` to `/<repo-name>/`.
2. `git remote add origin … && git push -u origin main`
3. On GitHub, go to **Settings → Pages → Source: GitHub Actions**.
4. Every push to `main` runs the tests, builds and deploys to https://guros-julekalender.no/. Do not use "Deploy from a branch" – that publishes the unbuilt source and gives a blank page.

Note: the lock is client-side only, so someone who digs into the source code can find the answers. Don't send the link to anyone who would cheat 😉
