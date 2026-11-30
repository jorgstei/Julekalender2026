import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { usePersistentState } from '../../lib/progress.ts'
import type { GameProps } from '../types.ts'
import { gridFor, makeEdges, piecePath, seededRandom, TAB_SIZE } from './shape.ts'

interface Props extends GameProps {
  /** Filename in public/jigsaw/. */
  image: string
  /** Roughly how many pieces; the exact grid is picked from the image shape. */
  pieces: number
}

interface Piece {
  id: number
  /** Top-left of the piece body relative to the board's top-left, in board widths. */
  x: number
  y: number
  placed: boolean
}

const MAX_WIDTH = 560
const MAX_BOARD_HEIGHT = 0.58 // of the viewport height, so board + tray fit on a phone
const GAP = 12

export default function Jigsaw({ day, image, pieces: pieceCount, solved, onSolved, showAnswer }: Props) {
  const src = `${import.meta.env.BASE_URL}jigsaw/${image}`
  const containerRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const [areaW, setAreaW] = useState(0)
  const [viewH, setViewH] = useState(() => window.innerHeight)
  const [aspect, setAspect] = useState<number | null>(null) // height / width
  const [pieces, setPieces] = usePersistentState<Piece[] | null>(`day:${day}`, null)
  const [hint, setHint] = useState(false)
  const [dragging, setDragging] = useState<number | null>(null)
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => setAspect(img.naturalHeight / img.naturalWidth || 1)
    img.onerror = () => setAspect(1)
    img.src = src
  }, [src])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setAreaW(Math.min(entry.contentRect.width, MAX_WIDTH)))
    ro.observe(el)
    const onResize = () => setViewH(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Layout in px. The board shrinks to fit tall images on short screens; the tray spans the full width.
  const a = aspect ?? 1
  const { rows, cols } = gridFor(pieceCount, a)
  const bw = Math.min(areaW, (viewH * MAX_BOARD_HEIGHT) / a)
  const bh = bw * a
  const bx = (areaW - bw) / 2
  const pw = bw / cols
  const ph = bh / rows
  const margin = Math.min(pw, ph) * TAB_SIZE + 2
  const trayTop = bh + GAP
  const trayH = Math.max(ph * 2.6, bh * 0.45)
  const totalH = trayTop + trayH

  const edges = useMemo(() => makeEdges(rows, cols, day * 7919), [rows, cols, day])
  const paths = useMemo(() => edges.map((e) => piecePath(pw, ph, margin, e)), [edges, pw, ph, margin])

  // Scatter the pieces in the tray the first time (or if the grid changed).
  useEffect(() => {
    if (aspect === null || bw <= 0) return
    if (pieces && pieces.length === rows * cols) return
    const rnd = seededRandom(day * 104729)
    const ids = Array.from({ length: rows * cols }, (_, i) => i)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    setPieces(
      ids.map((id) => ({
        id,
        x: (-bx + margin + rnd() * (areaW - pw - 2 * margin)) / bw,
        y: (trayTop + margin / 2 + rnd() * (trayH - ph - margin)) / bw,
        placed: false,
      })),
    )
  }, [aspect, pieces, rows, cols, day, bw, bx, areaW, pw, ph, margin, trayTop, trayH, setPieces])

  const allPlaced = !!pieces && pieces.length === rows * cols && pieces.every((p) => p.placed)
  useEffect(() => {
    if (allPlaced) onSolved()
  }, [allPlaced, onSolved])

  /** Pointer position relative to the board's top-left, in px. */
  const pointer = (e: { clientX: number; clientY: number }) => {
    const rect = areaRef.current!.getBoundingClientRect()
    return { px: e.clientX - rect.left - bx, py: e.clientY - rect.top }
  }

  const onPointerDown = (e: ReactPointerEvent<SVGPathElement>, piece: Piece) => {
    if (piece.placed || solved) return
    // Stops Firefox from starting a native image drag or text selection.
    e.preventDefault()
    const { px, py } = pointer(e)
    drag.current = { id: piece.id, dx: px - piece.x * bw, dy: py - piece.y * bw }
    setDragging(piece.id)
    // Move to the end of the array so it stacks on top (the DOM order itself never changes).
    setPieces((ps) => (ps ? [...ps.filter((p) => p.id !== piece.id), piece] : ps))
  }

  // While dragging, follow the pointer on the whole window so a fast move can't "lose" the piece.
  useEffect(() => {
    if (dragging === null) return
    const onMove = (e: PointerEvent) => {
      if (!drag.current) return
      e.preventDefault()
      const { px, py } = pointer(e)
      const { id, dx, dy } = drag.current
      const x = Math.min(Math.max(px - dx, -bx), areaW - bx - pw) / bw
      const y = Math.min(Math.max(py - dy, 0), totalH - ph) / bw
      setPieces((ps) => ps?.map((p) => (p.id === id ? { ...p, x, y } : p)) ?? ps)
    }
    const onUp = () => {
      if (!drag.current) return
      const { id } = drag.current
      drag.current = null
      setDragging(null)
      setPieces(
        (ps) =>
          ps?.map((p) => {
            if (p.id !== id) return p
            const tx = (id % cols) * pw
            const ty = Math.floor(id / cols) * ph
            const close = Math.hypot(p.x * bw - tx, p.y * bw - ty) < Math.min(pw, ph) * 0.3
            return close ? { ...p, x: tx / bw, y: ty / bw, placed: true } : p
          }) ?? ps,
      )
    }
    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [dragging, bx, bw, areaW, pw, ph, totalH, cols, setPieces])

  const ready = areaW > 0 && aspect !== null && !!pieces && pieces.length === rows * cols
  // iOS Safari can still start scrolling on a touched piece despite touch-action, so cancel
  // touches that begin on a loose piece. Needs a native non-passive listener; React's is passive.
  useEffect(() => {
    const area = areaRef.current
    if (!ready || !area) return
    const onTouchStart = (e: TouchEvent) => {
      if ((e.target as Element).closest?.('[data-piece]')) e.preventDefault()
    }
    area.addEventListener('touchstart', onTouchStart, { passive: false })
    return () => area.removeEventListener('touchstart', onTouchStart)
  }, [ready])

  const placedCount = pieces?.filter((p) => p.placed).length ?? 0
  // DOM order stays fixed (sorted by id) so a dragged element is never re-inserted, which would
  // break the drag in Firefox. Stacking comes from z-index: placed pieces under loose ones,
  // loose ones in the order they were last picked up.
  const byId = pieces ? [...pieces].sort((a, b) => a.id - b.id) : []
  const stack = new Map(pieces?.map((p, i) => [p.id, (p.placed ? 0 : 1000) + i]))

  return (
    <div ref={containerRef} className="mx-auto w-full" style={{ maxWidth: MAX_WIDTH }}>
      {ready && (
        <>
          <div className="mb-3 flex items-center justify-between text-sm text-sno/70">
            <span>
              {placedCount} / {rows * cols} brikker
            </span>
            {!allPlaced && (
              <button
                type="button"
                onClick={() => setHint((h) => !h)}
                className={`rounded-full px-3 py-1 font-semibold ${hint ? 'bg-gull-400 text-gran-950' : 'bg-gran-950/40 text-sno'}`}
              >
                👁 Hint
              </button>
            )}
          </div>

          <div ref={areaRef} className="relative select-none" style={{ width: areaW, height: allPlaced ? bh : totalH }}>
            {/* board */}
            <div
              className={`absolute top-0 rounded-sm ${allPlaced ? 'shadow-2xl' : 'bg-gran-950/40 outline-2 outline-dashed outline-gull-400/40'}`}
              style={{
                left: bx,
                width: bw,
                height: bh,
                backgroundImage: allPlaced || hint ? `url("${src}")` : undefined,
                backgroundSize: '100% 100%',
              }}
            >
              {hint && !allPlaced && <div className="absolute inset-0 bg-gran-950/80" />}
            </div>

            {/* tray */}
            {!allPlaced && <div className="absolute inset-x-0 rounded-md bg-gran-950/25" style={{ top: trayTop, height: trayH }} />}

            {!allPlaced &&
              byId.map((p) => {
                const r = Math.floor(p.id / cols)
                const c = p.id % cols
                const clipId = `jig-${day}-${p.id}`
                return (
                  <svg
                    key={p.id}
                    width={pw + 2 * margin}
                    height={ph + 2 * margin}
                    className={`pointer-events-none absolute overflow-visible ${p.placed ? '' : 'touch-none'}`}
                    style={{
                      zIndex: stack.get(p.id),
                      left: bx + p.x * bw - margin,
                      top: p.y * bw - margin,
                      filter: p.placed
                        ? undefined
                        : dragging === p.id
                          ? 'drop-shadow(0 6px 8px rgb(0 0 0 / 0.55))'
                          : 'drop-shadow(0 2px 3px rgb(0 0 0 / 0.45))',
                      transition: dragging === p.id ? 'none' : 'left 0.15s, top 0.15s',
                    }}
                  >
                    <defs>
                      <clipPath id={clipId}>
                        <path d={paths[p.id]} />
                      </clipPath>
                    </defs>
                    <image
                      href={src}
                      x={margin - c * pw}
                      y={margin - r * ph}
                      width={bw}
                      height={bh}
                      preserveAspectRatio="none"
                      clipPath={`url(#${clipId})`}
                    />
                    {/* outline doubles as the drag handle */}
                    <path
                      d={paths[p.id]}
                      fill="transparent"
                      stroke={p.placed ? 'rgb(255 255 255 / 0.15)' : 'rgb(255 255 255 / 0.55)'}
                      strokeWidth={1}
                      pointerEvents={p.placed ? 'none' : 'all'}
                      className={p.placed ? '' : 'cursor-grab active:cursor-grabbing'}
                      data-piece
                      onPointerDown={(e) => onPointerDown(e, p)}
                    />
                  </svg>
                )
              })}

            {/* demo mode: the finished picture on top of the board */}
            {showAnswer && !allPlaced && (
              <div
                className="pointer-events-none absolute top-0 rounded-sm ring-4 ring-sky-400"
                style={{ zIndex: 2000, left: bx, width: bw, height: bh, backgroundImage: `url("${src}")`, backgroundSize: '100% 100%' }}
              />
            )}
          </div>

          {!allPlaced && (
            <p className="mt-3 text-center text-sm text-sno/60">Dra brikkene på plass. De smekker fast når de er nær riktig sted.</p>
          )}
        </>
      )}
    </div>
  )
}
