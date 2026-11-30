import { useMemo } from 'react'
import type { CSSProperties } from 'react'

export default function Snow({ count = 28 }: { count?: number }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        size: 8 + ((i * 7) % 12),
        duration: 9 + ((i * 13) % 12),
        delay: -((i * 3.7) % 20),
        drift: `${((i * 17) % 60) - 30}px`,
        opacity: 0.35 + ((i * 11) % 50) / 100,
      })),
    [count],
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="absolute -top-8 animate-fall text-white select-none"
          style={
            {
              left: f.left,
              fontSize: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': f.drift,
            } as CSSProperties
          }
        >
          ❄
        </span>
      ))}
    </div>
  )
}
