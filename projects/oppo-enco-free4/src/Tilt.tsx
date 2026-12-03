import { useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
export default function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  return <article ref={ref} className={`tilt ${className}`} onPointerMove={e => {
    if (e.pointerType !== 'mouse' || !ref.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = ref.current.getBoundingClientRect()
    gsap.to(ref.current, { rotateX: -(e.clientY - r.top - r.height / 2) / r.height * 7, rotateY: (e.clientX - r.left - r.width / 2) / r.width * 7, duration: .5, transformPerspective: 1100 })
  }} onPointerLeave={() => gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: .7 })}>{children}</article>
}
