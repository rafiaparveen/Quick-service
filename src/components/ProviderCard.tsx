import { Link } from 'react-router-dom'
import type { Provider } from '../lib/types'
import Stars from './Stars'

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-20 shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-cyan-200/70 pt-0.5">
        {k}
      </span>
      <span className="font-medium text-slate-800 dark:text-slate-100">{children}</span>
    </div>
  )
}

export default function ProviderCard({ p }: { p: Provider }) {
  const handle = '@' + p.name.toLowerCase().replace(/\s+/g, '')
  return (
    <article className="card neon-border p-4 flex flex-col gap-3 transition hover:-translate-y-1">
      <div className="flex items-center gap-3">
        <img src={p.photo} alt={p.name} className="avatar-ring h-16 w-16" loading="lazy" />
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-tight truncate">{p.name}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">({handle})</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Row k="Service">
          <span className="rounded-md bg-fuchsia-500/15 px-1.5 py-0.5 text-fuchsia-600 dark:text-fuchsia-300 font-semibold">
            {p.category}
          </span>
        </Row>
        <Row k="Rate">Rs {p.pricePerHour}/hr</Row>
        <Row k="Rating">
          <span className="inline-flex items-center gap-1">
            <span className="text-amber-500 font-bold">{p.rating.toFixed(1)}</span>
            <Stars value={p.rating} size={14} />
            <span className="text-slate-500 dark:text-slate-400">({p.reviewCount})</span>
          </span>
        </Row>
        <Row k="Location">{p.location}</Row>
        <Row k="Exp.">{p.experienceYears} years</Row>
        <Row k="Status">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
              p.available
                ? 'bg-emerald-500 text-white glow-green'
                : 'bg-slate-500/30 text-slate-600 dark:text-slate-300'
            }`}
          >
            {p.available ? 'Available' : 'Busy'}
          </span>
        </Row>
      </div>

      <Link to={`/provider/${p.id}`} className="btn-primary w-full mt-auto">
        Book Service
      </Link>
    </article>
  )
}
