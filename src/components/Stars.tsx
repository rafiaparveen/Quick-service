import { Star } from 'lucide-react'

interface Props {
  value: number
  onChange?: (v: number) => void
  size?: number
}

export default function Stars({ value, onChange, size = 16 }: Props) {
  return (
    <div className="inline-flex items-center gap-0.5" role={onChange ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value)
        const cls = filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className="p-0.5 hover:scale-110 transition"
          >
            <Star size={size + 6} className={cls} />
          </button>
        ) : (
          <Star key={n} size={size} className={cls} />
        )
      })}
    </div>
  )
}
