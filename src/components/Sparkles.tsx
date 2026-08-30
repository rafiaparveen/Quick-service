import { useMemo } from 'react'

/** Twinkling glitter particles behind the whole app (pure CSS, pointer-events none). */
export default function Sparkles({ count = 46 }: { count?: number }) {
  const dots = useMemo(() => {
    let seed = 7
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: rnd() * 100,
      top: rnd() * 100,
      size: 1.5 + rnd() * 2.5,
      delay: rnd() * 6,
      dur: 2.5 + rnd() * 4,
      hue: ['#22d3ee', '#e879f9', '#a78bfa', '#fde68a', '#ffffff'][Math.floor(rnd() * 5)],
    }))
  }, [count])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {dots.map((d) => (
        <span
          key={d.id}
          className="sparkle"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            background: d.hue,
            boxShadow: `0 0 ${d.size * 3}px ${d.hue}`,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.dur}s`,
          }}
        />
      ))}
    </div>
  )
}
