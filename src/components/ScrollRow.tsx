import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Horizontal chip row with hidden scrollbar. Works with touch (native), mouse drag, vertical wheel → horizontal,
 * and chevron buttons on wider screens. Children must be non-wrapping (handled by .hscroll).
 */
export default function ScrollRow({
  children,
  className = '',
  ...rest
}: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  const [canL, setCanL] = useState(false)
  const [canR, setCanR] = useState(false)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  const update = () => {
    const el = ref.current
    if (!el) return
    setCanL(el.scrollLeft > 2)
    setCanR(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
  }

  useEffect(() => {
    update()
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    el.addEventListener('scroll', update, { passive: true })
    return () => {
      ro.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])

  const by = (dx: number) => ref.current?.scrollBy({ left: dx, behavior: 'smooth' })

  return (
    <div className="relative group">
      <div
        ref={ref}
        className={`hscroll ${className}`}
        onWheel={(e) => {
          const el = ref.current
          if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
          if (el.scrollWidth > el.clientWidth) {
            el.scrollLeft += e.deltaY
            e.preventDefault()
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || !ref.current) return
          drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || !ref.current) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) > 4) d.moved = true
          ref.current.scrollLeft = d.left - dx
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
        onClickCapture={(e) => {
          // swallow the click that ends a drag so a chip isn't accidentally selected
          if (drag.current?.moved) {
            e.stopPropagation()
            e.preventDefault()
          }
        }}
        {...rest}
      >
        {children}
      </div>
      {canL && (
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => by(-220)}
          className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow dark:bg-ink-3 dark:text-cyan-200 border border-cyan-400/40"
        >
          <ChevronLeft size={16} />
        </button>
      )}
      {canR && (
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => by(220)}
          className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow dark:bg-ink-3 dark:text-cyan-200 border border-cyan-400/40"
        >
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  )
}
