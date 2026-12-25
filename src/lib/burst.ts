import { getMood } from '@/lib/hooks/useMood'

// Confetti explosion above the page. The canvas removes itself when it is done.
export function burst(x: number, y: number, moodType: string, count = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = innerWidth * ratio
  canvas.height = innerHeight * ratio
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60'
  canvas.setAttribute('aria-hidden', 'true')
  ctx.scale(ratio, ratio)
  document.body.append(canvas)

  const { color, accent } = getMood(moodType)
  const colors = [color, accent, '#ffffff', '#14261f']
  const power = count > 50 ? 900 : 480
  const bits = Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const speed = power * (0.3 + Math.random() * 0.7)
    return {
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - power * 0.35,
      size: 5 + Math.random() * 8,
      spin: Math.random() * 14 - 7,
      round: i % 3 === 0,
      color: colors[i % colors.length],
    }
  })

  const duration = 1.8
  const start = performance.now()
  let last = start
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    const age = (now - start) / 1000
    last = now
    if (age > duration) return canvas.remove()
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    for (const b of bits) {
      b.vx *= 1 - 1.8 * dt
      b.vy = b.vy * (1 - 1.8 * dt) + 1100 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      ctx.save()
      ctx.globalAlpha = Math.min(1, (duration - age) * 2)
      ctx.fillStyle = b.color
      ctx.translate(b.x, b.y)
      ctx.rotate(age * b.spin)
      if (b.round) {
        ctx.beginPath()
        ctx.arc(0, 0, b.size / 2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2)
      }
      ctx.restore()
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
