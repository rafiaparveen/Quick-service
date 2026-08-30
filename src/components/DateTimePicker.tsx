import { dayParts, formatTime12, slotIsPast, todayPK, TIME_SLOTS, upcomingDaysPK } from '../lib/datetime'
import ScrollRow from "./ScrollRow"

const chip = (active: boolean, disabled = false) =>
  `shrink-0 rounded-xl border text-center transition font-display font-semibold select-none ${
    disabled
      ? 'opacity-35 cursor-not-allowed border-slate-300/40 dark:border-white/10'
      : active
        ? 'border-transparent text-white bg-gradient-to-br from-cyan-500 to-fuchsia-500 shadow-[0_0_16px_rgba(34,211,238,.45)]'
        : 'border-cyan-400/40 bg-white/60 text-slate-700 hover:bg-white dark:bg-white/5 dark:text-cyan-100 dark:hover:bg-white/10'
  }`

export function DateStrip({ value, onChange, days = 14 }: { value: string; onChange: (v: string) => void; days?: number }) {
  const list = upcomingDaysPK(days)
  const today = todayPK()
  return (
    <ScrollRow role="radiogroup" aria-label="Date" className="-mx-1 px-1">
      {list.map((d, i) => {
        const p = dayParts(d)
        const active = value === d
        return (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${p.weekday} ${p.day} ${p.month}`}
            onClick={() => onChange(d)}
            className={`${chip(active)} w-[4.2rem] py-2`}
          >
            <div className="text-[10px] uppercase tracking-wide opacity-80">{d === today ? 'Today' : i === 1 ? 'Tmrw' : p.weekday}</div>
            <div className="text-xl leading-tight">{p.day}</div>
            <div className="text-[10px] uppercase tracking-wide opacity-80">{p.month}</div>
          </button>
        )
      })}
    </ScrollRow>
  )
}

export function TimeSlots({ date, value, onChange }: { date: string; value: string; onChange: (v: string) => void }) {
  return (
    <ScrollRow role="radiogroup" aria-label="Time" className="-mx-1 px-1">
      {TIME_SLOTS.map((t) => {
        const disabled = !!date && slotIsPast(date, t)
        const active = value === t
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={formatTime12(t)}
            disabled={disabled}
            onClick={() => onChange(t)}
            className={`${chip(active, disabled)} px-3 py-2 text-sm`}
          >
            {formatTime12(t)}
          </button>
        )
      })}
    </ScrollRow>
  )
}
