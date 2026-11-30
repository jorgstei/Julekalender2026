import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { usePersistentState } from '../../lib/progress.ts'
import type { GameProps } from '../types.ts'

interface Props extends GameProps {
  /** Filename in public/jigsaw/. */
  image: string
  rows: number
  cols: number
}

interface Piece {
  id: number
  /** Position as a fraction of the board width (so it survives resizing). */
  x: number
  y: number
  placed: boolean
}

const MAX_WIDTH = 520
const GAP = 0.04 // space between board and tray, fraction of width

function seededRandom(seed: number) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
}

export default function Jigsaw({ day, image, rows, cols, solved, onSolved, showAnswer }: Props) {
  const src = `${import.meta.env.BASE_URL}jigsaw/${image}`
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [aspect, setAspect] = useState<number | null>(null) // height / width
  const [pieces, setPieces] = usePersistentState<Piece[] | null>(`day:${day}`, null)
  const [hint, setHint] = useState(false)
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)

  // Board/piece geometry in fractions of the width.
  const boardH = aspect ?? 1
  const pw = 1 / cols
  const ph = boardH / rows
  const trayTop = boardH + GAP
  const trayH = Math.max(boardH * 0.8, ph * 2.4)
  const totalH = trayTop + trayH

  useEffect(() => {
    const img = new Image()
    img.onload = () => setAspect(img.naturalHeight / img.naturalWidth || 1)
    img.onerror = () => setAspect(1)
    img.src = src
  }, [src])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.min(entry.contentRect.width, MAX_WIDTH)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Scatter the pieces in the tray the first time (or if the grid size changed).
  useEffect(() => {
    if (aspect === null) return
    if (pieces && pieces.length === rows * cols) return
    const rnd = seededRandom(day * 7919)
    const ids = Array.from({ length: rows * cols }, (_, i) => i)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    setPieces(
      ids.map((id) => ({
        id,
        x: rnd() * (1 - pw),
        y: trayTop + rnd() * (trayH - ph),
        placed: false,
      })),
    )
  }, [aspect, pieces, rows, cols, day, pw, ph, trayTop, trayH, setPieces])

  const allPlaced = !!pieces && pieces.length > 0 && pieces.every((p) => p.placed)
  useEffect(() => {
    if (allPlaced) onSolved()
  }, [allPlaced, onSolved])

  const toFraction = (e: ReactPointerEvent) => {
    const rect = containerRef.current!.querySelector('[data-area]')!.getBoundingClientRect()
    return { fx: (e.clientX - rect.left) / width, fy: (e.clientY - rect.top) / width }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>, piece: Piece) => {
    if (piece.placed || solved) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const { fx, fy } = toFraction(e)
    drag.current = { id: piece.id, dx: fx - piece.x, dy: fy - piece.y }
    // Move to the end of the array so it renders on top.
    setPieces((ps) => (ps ? [...ps.filter((p) => p.id !== piece.id), piece] : ps))
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!drag.current) return
    const { fx, fy } = toFraction(e)
    const { id, dx, dy } = drag.current
    const x = Math.min(Math.max(fx - dx, 0), 1 - pw)
    const y = Math.min(Math.max(fy - dy, 0), totalH - ph)
    setPieces((ps) => ps?.map((p) => (p.id === id ? { ...p, x, y } : p)) ?? ps)
  }

  const onPointerUp = () => {
    if (!drag.current) return
    const { id } = drag.current
    drag.current = null
    setPieces(
      (ps) =>
        ps?.map((p) => {
          if (p.id !== id) return p
          const tx = (id % cols) * pw
          const ty = Math.floor(id / cols) * ph
          const close = Math.hypot(p.x - tx, p.y - ty) < Math.min(pw, ph) * 0.35
          return close ? { ...p, x: tx, y: ty, placed: true } : p
        }) ?? ps,
    )
  }

  const px = (f: number) => f * width
  const placedCount = pieces?.filter((p) => p.placed).length ?? 0

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-[520px]">
      {width > 0 && aspect !== null && pieces && (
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
          <div data-area className="relative select-none" style={{ width, height: px(allPlaced ? boardH : totalH) }}>
            {/* board */}
            <div
              className={`absolute inset-x-0 top-0 rounded-md ${allPlaced ? 'shadow-2xl' : 'bg-gran-950/40 outline-2 outline-dashed outline-gull-400/40'}`}
              style={{
                height: px(boardH),
                backgroundImage: hint && !allPlaced ? `url("${src}")` : undefined,
                backgroundSize: '100% 100%',
              }}
            >
              {hint && !allPlaced && <div className="absolute inset-0 rounded-md bg-gran-950/80" />}
            </div>
            {/* tray */}
            {!allPlaced && (
              <div
                className="absolute inset-x-0 rounded-md bg-gran-950/25"
                style={{ top: px(trayTop), height: px(trayH) }}
              />
            )}
            {pieces.map((p) => {
              const r = Math.floor(p.id / cols)
              const c = p.id % cols
              return (
                <div
                  key={p.id}
                  onPointerDown={(e) => onPointerDown(e, p)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  className={`absolute touch-none ${
                    p.placed ? '' : 'cursor-grab rounded-[3px] shadow-lg ring-1 ring-black/30 active:cursor-grabbing'
                  }`}
                  style={{
                    left: px(p.x),
                    top: px(p.y),
                    width: px(pw),
                    height: px(ph),
                    backgroundImage: `url("${src}")`,
                    backgroundSize: `${px(1)}px ${px(boardH)}px`,
                    backgroundPosition: `${-px(c * pw)}px ${-px(r * ph)}px`,
                    transition: drag.current?.id === p.id ? 'none' : 'left 0.15s, top 0.15s',
                  }}
                />
              )
            })}
            {/* demo mode: the finished picture on top of the board */}
            {showAnswer && !allPlaced && (
              <div
                className="pointer-events-none absolute inset-x-0 top-0 rounded-md ring-4 ring-sky-400"
                style={{ height: px(boardH), backgroundImage: `url("${src}")`, backgroundSize: '100% 100%' }}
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
