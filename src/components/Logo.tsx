export default function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const s = size === 'lg' ? 'text-4xl' : 'text-xl'
  const icon = size === 'lg' ? 40 : 26
  return (
    <span className={`inline-flex items-center gap-2 font-display font-bold ${s}`}>
      <svg width={icon} height={icon} viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id="qs-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#e879f9" />
          </linearGradient>
        </defs>
        <polygon
          points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"
          fill="none"
          stroke="url(#qs-g)"
          strokeWidth="2.5"
          style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,.7))' }}
        />
        <polygon points="20,11 27,15 27,25 20,29 13,25 13,15" fill="url(#qs-g)" opacity="0.85" />
      </svg>
      <span className="neon-text">QuickServe</span>
    </span>
  )
}
