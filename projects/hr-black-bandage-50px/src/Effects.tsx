import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import gsap from 'gsap'


export function Tilt({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  return <div ref={ref} className={`tilt ${className}`} style={style} onPointerMove={e => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(e.currentTarget, { rotateY: x * 7, rotateX: y * -7, transformPerspective: 1000, duration: 0.45, ease: 'power2.out' })
  }} onPointerLeave={e => gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power3.out' })}>{children}</div>
}

export function SkinCanvas({ level }: { level: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const target = useRef(level)
  useEffect(() => { target.current = level }, [level])
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let frame = 0, t = 0, active = true, amount = target.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const resize = () => { const r = canvas.getBoundingClientRect(); canvas.width = r.width * Math.min(devicePixelRatio, 2); canvas.height = r.height * Math.min(devicePixelRatio, 2) }
    const ro = new ResizeObserver(resize); ro.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting }); observer.observe(canvas)
    const draw = () => {
      frame = requestAnimationFrame(draw)
      if (!active) return
      t += reduced ? 0 : 0.007
      amount += (target.current - amount) * 0.06
      const w = canvas.width, h = canvas.height
      ctx.clearRect(0, 0, w, h)
      for (let row = 0; row < 3; row++) {
        const base = h * (0.28 + row * 0.23)
        ctx.beginPath()
        for (let x = 0; x <= w; x += 4) {
          const y = base + Math.sin(x / w * Math.PI * 5 + row * 0.7 + t) * h * 0.024
          if (!x) ctx.moveTo(x, y); else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = row === 0 ? '#d6bd8c' : `rgba(214,189,140,${0.24 + amount * 0.045})`; ctx.lineWidth = row === 0 ? 2 : 1; ctx.stroke()
        if (row > 0) {
          for (let j = 0; j < 15; j++) {
            const x = w * j / 14, next = x + w / 14
            ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(next, base + h * 0.12); ctx.lineTo(x, base + h * 0.12)
            ctx.strokeStyle = `rgba(214,189,140,${0.08 + amount * 0.025})`; ctx.lineWidth = 0.8; ctx.stroke()
          }
        }
      }
      // Particles show formulation distribution only; no measured penetration model.
      for (let i = 0; i < 54; i++) {
        if (i > 16 + amount * 17) continue
        const x = ((i * 0.618 + Math.sin(t + i) * 0.009) % 1) * w
        const y = h * (0.12 + ((i * 0.271 + t * 0.035) % 0.13))
        ctx.beginPath(); ctx.arc(x, y, 1.5 + i % 3, 0, Math.PI * 2); ctx.fillStyle = `rgba(220,196,151,${0.3 + i % 4 * 0.12})`; ctx.fill()
      }
    }
    resize(); draw()
    return () => { cancelAnimationFrame(frame); ro.disconnect(); observer.disconnect() }
  }, [])
  return <canvas ref={ref} className="skin-canvas" aria-label="配方概念分布示意，不表示真实渗透深度" />
}

export function Dust() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current!, ctx = canvas.getContext('2d')!
    let id = 0, t = 0, visible = true
    const observer = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); observer.observe(canvas)
    const resize = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight }
    const ro = new ResizeObserver(resize); ro.observe(canvas)
    const render = () => {
      id = requestAnimationFrame(render); if (!visible) return; t += 0.0015
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < 30; i++) { const x = (Math.sin(i * 8.41) * 0.5 + 0.5) * canvas.width; const y = ((i * 0.279 + t * (0.2 + i % 3 * 0.1)) % 1) * canvas.height; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 20, y, i % 3 === 0 ? 1.2 : 0.5, 0, 7); ctx.fillStyle = `rgba(218,199,161,${0.12 + i % 4 * 0.07})`; ctx.fill() }
    }; resize(); render()
    return () => { cancelAnimationFrame(id); ro.disconnect(); observer.disconnect() }
  }, [])
  return <canvas ref={ref} className="dust" aria-hidden="true" />
}

