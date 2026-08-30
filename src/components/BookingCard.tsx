import { Calendar, Clock, MapPin } from 'lucide-react'
import type { Booking } from '../lib/types'
import StatusBadge from './StatusBadge'
import type { ReactNode } from 'react'
import { formatDatePK, formatTime12 } from '../lib/datetime'

export default function BookingCard({
  b,
  who,
  children,
}: {
  b: Booking
  who: 'customer' | 'provider'
  children?: ReactNode
}) {
  return (
    <article className="card neon-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-300">{b.id}</div>
          <h3 className="font-semibold">
            {b.service} · {who === 'customer' ? b.providerName : b.customerName}
          </h3>
        </div>
        <StatusBadge status={b.status} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <Calendar size={14} /> {formatDatePK(b.date, { year: true })}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={14} /> {formatTime12(b.time)} PKT
        </span>
        <span className="flex items-center gap-1">
          <MapPin size={14} /> {b.location}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{b.description}</p>
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </article>
  )
}
