import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { store } from '../lib/store'
import { CATEGORIES, type Provider } from '../lib/types'
import ProviderCard from '../components/ProviderCard'

export default function Home() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string>('All')

  useEffect(() => {
    store.getProviders().then((p) => {
      setProviders(p)
      setLoading(false)
    })
  }, [])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return providers.filter(
      (p) =>
        (cat === 'All' || p.category === cat) &&
        (!s || p.name.toLowerCase().includes(s) || p.location.toLowerCase().includes(s) || p.category.toLowerCase().includes(s)),
    )
  }, [providers, q, cat])

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:py-8">
      <section className="glass p-5 sm:p-8 mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-300">Home / Services</p>
        <h1 className="mt-1 text-2xl sm:text-4xl font-bold">
          Find <span className="neon-text">trusted local</span> service experts
        </h1>
        <p className="mt-2 max-w-xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Electricians, plumbers, cleaners and more — browse verified providers, book in seconds and track every
          request from one dashboard.
        </p>

        <div className="mt-5 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start min-w-0">
          <div className="min-w-0">
            <p className="label">Search service</p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500" size={18} />
              <input
                className="input !pl-10 !py-3 !rounded-full"
                placeholder="Locate service…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search providers"
              />
            </div>
          </div>
          <div className="min-w-0 max-w-full">
            <p className="label">Filter chips</p>
            <div className="chips-scroll flex flex-wrap gap-2 max-w-full" role="tablist" aria-label="Filter by category">
              {[...CATEGORIES, 'All'].map((c) => (
                <button
                  key={c}
                  role="tab"
                  aria-selected={cat === c}
                  onClick={() => setCat(c)}
                  className={`chip ${cat === c ? 'chip-active' : ''}`}
                >
                  {c === 'All' ? 'Show All' : c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <p className="text-slate-500">Loading providers…</p>
      ) : filtered.length === 0 ? (
        <p className="glass p-10 text-center text-slate-500">No providers match your search.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProviderCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  )
}
