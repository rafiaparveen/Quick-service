import type { BookingStatus } from '../lib/types'

const STYLES: Record<BookingStatus, string> = {
  Pending: 'bg-amber-400/20 text-amber-600 dark:text-amber-300 border-amber-400/60 glow-amber animate-pulse',
  Accepted: 'bg-cyan-400/20 text-cyan-700 dark:text-cyan-300 border-cyan-400/60 glow-cyan',
  'In Progress': 'bg-violet-400/20 text-violet-700 dark:text-violet-300 border-violet-400/60 glow-purple',
  Completed: 'bg-emerald-400/20 text-emerald-700 dark:text-emerald-300 border-emerald-400/60 glow-green',
  Rejected: 'bg-rose-400/20 text-rose-700 dark:text-rose-300 border-rose-400/60 glow-rose',
}

export default function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${STYLES[status]}`}
    >
      {status}
    </span>
  )
}
