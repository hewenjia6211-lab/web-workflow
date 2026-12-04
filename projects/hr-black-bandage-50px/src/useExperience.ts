import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export function useCinema(ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = new Lenis({ duration: 1.25, smoothWheel: !reduced })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero .reveal-line > span', { yPercent: 110 }, { yPercent: 0, duration: reduced ? 0 : 1.15, ease: 'power4.out', stagger: 0.13, delay: 0.15 })
      if (!reduced) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=2800', pin: true, scrub: 0.85, invalidateOnRefresh: true } })
        tl.to('.hero-image', { scale: 1.22, yPercent: -4, ease: 'none', duration: 4 }, 0)
          .to('.hero-opening', { opacity: 0, y: -55, duration: 0.45 }, 0.15)
          .to('.hero-side', { opacity: 0, duration: 0.3 }, 0.15)
          .to('.hero-shade', { opacity: 0.85, duration: 2 }, 0.3)
        gsap.utils.toArray<HTMLElement>('.hero-scene').forEach((scene, index) => {
          tl.fromTo(scene, { autoAlpha: 0, y: 42, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.38 }, index + 0.5)
          if (index < 3) tl.to(scene, { autoAlpha: 0, y: -35, duration: 0.3 }, index + 1.15)
        })
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.fromTo(el, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 93%', once: true } })
        })
        gsap.fromTo('.ritual-film', { clipPath: 'inset(8% 10% 8% 10% round 4px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.ritual-film', start: 'top 90%', end: 'center center', scrub: 0.8 } })
      }
      gsap.utils.toArray<HTMLElement>('.paper').forEach(el => {
        if (!reduced) gsap.fromTo(el, { backgroundColor: '#dcd5c8' }, { backgroundColor: '#f6f3ec', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.8 } })
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 45%', onToggle: self => document.documentElement.dataset.tone = self.isActive ? 'paper' : 'dark' })
      })
    })
    const refresh = () => ScrollTrigger.refresh()
    document.fonts.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => { ctx.revert(); lenis.destroy(); gsap.ticker.remove(tick); window.removeEventListener('load', refresh); delete document.documentElement.dataset.tone }
  }, [ready])
}

export function useSound() {
  const audio = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null)
  const toggle = async (on: boolean) => {
    if (!audio.current && on) {
      const ctx = new AudioContext(); const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination)
      ;[110, 164.81, 220].forEach((freq, i) => { const osc = ctx.createOscillator(); const level = ctx.createGain(); level.gain.value = 0.18 / (i + 1); osc.type = 'sine'; osc.frequency.value = freq; osc.connect(level); level.connect(gain); osc.start() })
      audio.current = { ctx, gain }
    }
    if (audio.current) { const { ctx, gain } = audio.current; await ctx.resume(); gain.gain.setTargetAtTime(on ? 0.038 : 0, ctx.currentTime, 0.3) }
  }
  useEffect(() => () => { void audio.current?.ctx.close() }, [])
  return toggle
}
