/** Dependency-free glitter/confetti burst. Creates a temporary full-screen canvas and removes it when done. */
export function burstConfetti(opts: { count?: number; duration?: number } = {}) {
  if (typeof document === 'undefined') return
  const count = opts.count ?? 160
  const duration = opts.duration ?? 1800
  const colors = ['#22d3ee', '#e879f9', '#a78bfa', '#fde68a', '#34d399', '#ffffff']

  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999'
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = innerWidth * dpr
  canvas.height = innerHeight * dpr
  ctx.scale(dpr, dpr)

  const cx = innerWidth / 2
  const cy = innerHeight * 0.4
  const parts = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2
    const speed = 4 + Math.random() * 9
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      size: 2 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      star: Math.random() < 0.35,
    }
  })

  const start = performance.now()
  function star(x: number, y: number, r: number) {
    ctx!.beginPath()
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r / 2
      const a = (i * Math.PI) / 5
      ctx!.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad)
    }
    ctx!.closePath()
    ctx!.fill()
  }
  function frame(now: number) {
    const t = (now - start) / duration
    ctx!.clearRect(0, 0, innerWidth, innerHeight)
    for (const p of parts) {
      p.vy += 0.18
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      ctx!.globalAlpha = Math.max(0, 1 - t) * (0.6 + 0.4 * Math.sin(now / 80 + p.size))
      ctx!.fillStyle = p.color
      ctx!.shadowBlur = 8
      ctx!.shadowColor = p.color
      ctx!.save()
      ctx!.translate(p.x, p.y)
      ctx!.rotate(p.rot)
      if (p.star) star(0, 0, p.size)
      else ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
      ctx!.restore()
    }
    if (t < 1) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
