import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export const modes = [
  { name: '关闭降噪', caption: '地铁轰鸣', db: 86, amplitude: 1 },
  { name: '深度降噪', caption: '一键入静', db: 31, amplitude: .012 },
  { name: '通透模式', caption: '清晰人声', db: 58, amplitude: .25 },
]

// Canvas 与滚动共享 GSAP ticker；不创建第二个 requestAnimationFrame 循环。
export default function SoundCanvas({ mode, ring = false }: { mode: number; ring?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const target = useRef(modes[mode].amplitude)
  useEffect(() => { target.current = modes[mode].amplitude }, [mode])
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')!
    let w = 0, h = 0, amp = target.current, visible = true
    const resize = new ResizeObserver(([e]) => {
      w = e.contentRect.width; h = e.contentRect.height
      const dpr = Math.min(devicePixelRatio, 2)
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    })
    resize.observe(canvas)
    const observer = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    observer.observe(canvas)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = (time: number) => {
      if (!visible || !w) return
      const t = reduced ? 0 : time
      amp += (target.current - amp) * .09
      ctx.clearRect(0, 0, w, h)
      if (ring) {
        const radius = Math.min(w * .35, h * .38)
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath()
          for (let i = 0; i <= 400; i++) {
            const a = i / 400 * Math.PI * 2, r = radius + Math.sin(a * 6 + t * .55 + layer) * 4 + layer * 13
            const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r * .82
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
          }
          ctx.strokeStyle = `rgba(143,182,209,${.23 - layer * .05})`; ctx.lineWidth = .65; ctx.stroke()
        }
        for (let i = 0; i < 64; i++) {
          const a = i * Math.PI * 2 / 64 + t * .025
          ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * (radius + 37), h / 2 + Math.sin(a) * (radius + 37) * .82, i % 8 === 0 ? 1.5 : .6, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(184,207,224,.4)'; ctx.fill()
        }
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1
        for (let x = 0; x < w; x += 56) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
        for (let layer = 0; layer < 5; layer++) {
          ctx.beginPath()
          for (let x = 0; x <= w; x += 2) {
            const envelope = Math.sin(x / w * Math.PI) ** 1.2
            const wave = Math.sin(x * .018 + t * 2 + layer * .65) * .55 + Math.sin(x * .053 - t * 3) * .25 + Math.sin(x * .11 + t) * .2
            const y = h / 2 + wave * h * .32 * amp * envelope
            x ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
          }
          ctx.strokeStyle = layer === 0 ? '#b5d1e6' : `rgba(122,171,208,${.26 - layer * .04})`
          ctx.lineWidth = layer === 0 ? 1.7 : .9; ctx.stroke()
        }
      }
    }
    gsap.ticker.add(draw)
    return () => { gsap.ticker.remove(draw); resize.disconnect(); observer.disconnect() }
  }, [ring])
  return <canvas ref={ref} className={ring ? 'ring-canvas' : 'wave-canvas'} aria-label={ring ? '环形声场视觉' : '降噪声波模拟图'}/>
}
