import { accent } from './themes'

/** Shower of chips over the page for a big win (5x and up). Draws on its own canvas and removes it when done. */
export function burst(mult) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  document.getElementById('burst')?.remove()
  const c = document.createElement('canvas')
  c.id = 'burst'
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:95;pointer-events:none'
  document.body.append(c)
  const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight
  c.width = W * dpr; c.height = H * dpr
  const x = c.getContext('2d'); x.scale(dpr, dpr)
  const n = Math.min(150, 40 + Math.round(Math.log2(mult) * 16))
  const colors = [accent(), accent(), '#ffffff', '#22C55E', '#EF4444']
  const chips = Array.from({ length: n }, (_, i) => {
    const left = i % 2 === 0, a = (left ? -1.05 : -2.09) + (Math.random() - 0.5) * 0.7, v = H * (0.9 + Math.random() * 0.75)
    return { x: left ? -10 : W + 10, y: H * 0.86, vx: Math.cos(a) * v * 0.62, vy: Math.sin(a) * v, r: 6 + Math.random() * 7, t: Math.random() * 6, w: 4 + Math.random() * 8, c: colors[i % colors.length] }
  })
  const t0 = performance.now(); let last = t0
  const step = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000), age = (now - t0) / 1000; last = now
    x.clearRect(0, 0, W, H); x.globalAlpha = Math.max(0, Math.min(1, (2.6 - age) / 0.6))
    for (const p of chips) {
      p.vy += H * 1.25 * dt; p.vx *= 1 - 0.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t += p.w * dt
      x.save(); x.translate(p.x, p.y); x.rotate(p.t * 0.3); x.scale(1, Math.max(0.12, Math.abs(Math.cos(p.t))))
      x.fillStyle = p.c; x.beginPath(); x.arc(0, 0, p.r, 0, 7); x.fill()
      x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = p.r * 0.3; x.setLineDash([p.r * 0.5, p.r * 0.55]); x.beginPath(); x.arc(0, 0, p.r * 0.8, 0, 7); x.stroke()
      x.restore()
    }
    if (age < 2.6 && c.isConnected) requestAnimationFrame(step)
    else c.remove()
  }
  requestAnimationFrame(step)
}
