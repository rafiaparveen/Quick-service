import { Clock, ThumbsUp, Wrench, CheckCircle2, XCircle } from 'lucide-react'
import type { BookingStatus } from '../lib/types'

const STEPS: { s: BookingStatus; icon: React.ComponentType<{ size?: number }>; color: string; glow: string }[] = [
  { s: 'Pending', icon: Clock, color: 'bg-amber-400 text-slate-900', glow: 'glow-amber' },
  { s: 'Accepted', icon: ThumbsUp, color: 'bg-cyan-400 text-slate-900', glow: 'glow-cyan' },
  { s: 'In Progress', icon: Wrench, color: 'bg-violet-400 text-slate-900', glow: 'glow-purple' },
  { s: 'Completed', icon: CheckCircle2, color: 'bg-emerald-400 text-slate-900', glow: 'glow-green' },
]

export default function StatusTimeline({ status }: { status: BookingStatus }) {
  if (status === 'Rejected') {
    return (
      <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-rose-500">
        <XCircle size={16} /> This request was declined by the provider.
      </p>
    )
  }
  const idx = STEPS.findIndex((x) => x.s === status)
  return (
    <ol className="mt-4 flex items-start">
      {STEPS.map((step, i) => {
        const done = i <= idx
        const Icon = step.icon
        return (
          <li key={step.s} className="flex flex-1 items-center min-w-0">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  done ? `${step.color} ${step.glow}` : 'bg-slate-300 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                <Icon size={15} />
              </span>
              <span
                className={`text-[10px] sm:text-xs font-semibold whitespace-nowrap ${
                  done ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400'
                }`}
              >
                {step.s}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={`mx-1 mb-5 h-0.5 flex-1 rounded ${
                  i < idx ? 'bg-gradient-to-r from-cyan-400 to-fuchsia-400' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
