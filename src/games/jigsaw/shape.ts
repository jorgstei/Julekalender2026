// Jigsaw geometry: grid size from the image shape, and the classic tab/blank piece outlines.

/** Picks rows × cols close to `pieces` so each piece is roughly square. `aspect` = height / width. */
export function gridFor(pieces: number, aspect: number): { rows: number; cols: number } {
  const cols = Math.max(2, Math.round(Math.sqrt(pieces / aspect)))
  const rows = Math.max(2, Math.round(pieces / cols))
  return { rows, cols }
}

export function seededRandom(seed: number) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
}

/** +1 = tab sticks out of the piece, -1 = blank (hole), 0 = flat border edge. */
export interface Edges {
  top: number
  right: number
  bottom: number
  left: number
}

/** Random but deterministic tab directions for every piece, matching between neighbours. */
export function makeEdges(rows: number, cols: number, seed: number): Edges[] {
  const rnd = seededRandom(seed)
  const flip = () => (rnd() < 0.5 ? 1 : -1)
  // horizontal[r][c]: edge below piece (r,c); vertical[r][c]: edge right of piece (r,c)
  const horizontal = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, flip))
  const vertical = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, flip))
  const out: Edges[] = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push({
        top: r === 0 ? 0 : -horizontal[r - 1][c],
        right: c === cols - 1 ? 0 : vertical[r][c],
        bottom: r === rows - 1 ? 0 : horizontal[r][c],
        left: c === 0 ? 0 : -vertical[r][c - 1],
      })
  return out
}

/** How far a tab sticks out, relative to the smaller side of a piece. */
export const TAB_SIZE = 0.24

// One tab along an edge from t=0 to t=1; h is the outward offset (relative to piece size).
const TAB: [number, number][][] = [
  [[0.38, 0], [0.43, 0.04], [0.4, 0.1]],
  [[0.36, 0.18], [0.42, 0.24], [0.5, 0.24]],
  [[0.58, 0.24], [0.64, 0.18], [0.6, 0.1]],
  [[0.57, 0.04], [0.62, 0], [0.66, 0]],
]

const f = (n: number) => n.toFixed(2)

/**
 * SVG path for one piece. The piece body is the rectangle (m, m) – (m+w, m+h);
 * `m` is the margin left around it for tabs.
 */
export function piecePath(w: number, h: number, m: number, edges: Edges): string {
  const size = Math.min(w, h)
  const corners: [number, number][] = [
    [m, m],
    [m + w, m],
    [m + w, m + h],
    [m, m + h],
  ]
  const signs = [edges.top, edges.right, edges.bottom, edges.left]
  let d = `M${f(m)},${f(m)}`
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = corners[i]
    const [x1, y1] = corners[(i + 1) % 4]
    const s = signs[i]
    if (s === 0) {
      d += `L${f(x1)},${f(y1)}`
      continue
    }
    const dx = x1 - x0
    const dy = y1 - y0
    const len = Math.hypot(dx, dy)
    // Outward normal for clockwise traversal in screen coordinates.
    const nx = dy / len
    const ny = -dx / len
    const pt = ([t, o]: [number, number]) => {
      const x = x0 + dx * t + nx * o * size * s
      const y = y0 + dy * t + ny * o * size * s
      return `${f(x)},${f(y)}`
    }
    d += `L${pt([0.34, 0])}`
    for (const seg of TAB) d += `C${seg.map(pt).join(' ')}`
    d += `L${f(x1)},${f(y1)}`
  }
  return d + 'Z'
}
