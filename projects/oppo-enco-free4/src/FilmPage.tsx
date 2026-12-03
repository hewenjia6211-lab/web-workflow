import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ArrowDown, ArrowRight, Check, X, Menu, Minus, Plus, AudioLines, VolumeX, Headphones, Bluetooth, ShieldCheck, Languages } from 'lucide-react'
import 'lenis/dist/lenis.css'
import SoundCanvas, { modes } from './SoundCanvas'
import Tilt from './Tilt'
import { variants, phrases, comparisons, media, shop } from './data'

gsap.registerPlugin(ScrollTrigger)
// 本地 MP4 未提供时不发出缺失资源请求。开发模式下添加影片后刷新即能识别；部署需重新构建。
const films = import.meta.glob('/public/media/*.mp4', { eager: true, query: '?url', import: 'default' })
const heroFilm = films['/public/media/hero-film.mp4'] as string | undefined

export default function FilmPage() {
  const [mode, setMode] = useState(1), [db, setDb] = useState(31)
  const [sound, setSound] = useState(false), [menuOpen, setMenuOpen] = useState(false)
  const [selected, setSelected] = useState(0), [drawer, setDrawer] = useState(false), [quantity, setQuantity] = useState(1)
  const [lang, setLang] = useState<'en' | 'ja' | 'ko'>('en'), [phrase, setPhrase] = useState(0)
  const [translation, setTranslation] = useState(''), [typing, setTyping] = useState(false), [translationRun, setTranslationRun] = useState(0)
  const [receipt, setReceipt] = useState<{ id: string; name: string; variant: number; quantity: number } | null>(null)
  const [busy, setBusy] = useState(false), [toast, setToast] = useState(''), [act, setAct] = useState(0)
  const root = useRef<HTMLDivElement>(null), hero = useRef<HTMLElement>(null), film = useRef<HTMLVideoElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const soundRef = useRef<{ context: AudioContext; gain: GainNode; filter: BiquadFilterNode } | null>(null)
  const variant = variants[selected]

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = new Lenis({ duration: 1.2, smoothWheel: !reduced })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const ctx = gsap.context(() => {
      gsap.from('.hero-title .reveal-line', { yPercent: 115, duration: 1.15, stagger: .13, ease: 'power4.out', delay: .15, clearProps: 'transform' })
      gsap.from('.hero-intro, .hero-bottom', { opacity: 0, y: 18, duration: 1, delay: .7, clearProps: 'all' })
      if (!reduced) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: hero.current, start: 'top top', end: '+=2600', pin: true, scrub: .8, onUpdate: self => {
          setAct(Math.min(3, Math.floor(self.progress * 4)))
          const v = film.current
          if (v && v.readyState >= 2 && Number.isFinite(v.duration)) v.currentTime = self.progress * Math.max(0, v.duration - .08)
        } } })
        tl.to('.hero-art', { scale: 1.28, xPercent: -5, rotation: -5, ease: 'none' }, 0)
          .to('.hero-title', { y: -75, opacity: 0, ease: 'none', duration: .2 }, .05)
          .fromTo('.act-copy', { opacity: 0, y: 35 }, { opacity: 1, y: 0, duration: .2 }, .18)
        gsap.from('.acoustic-picture', { clipPath: 'inset(16% 14% 16% 14% round 80px)', scrollTrigger: { trigger: '.acoustic', start: 'top 80%', end: 'top 10%', scrub: .8 } })
        gsap.to('.light-chapter', { backgroundColor: '#f5f6f8', color: '#111317', scrollTrigger: { trigger: '.light-chapter', start: 'top 95%', end: 'top 35%', scrub: .6 } })
        gsap.utils.toArray<HTMLElement>('.reveal').forEach(el => gsap.from(el, { y: 45, opacity: 0, duration: .85, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 91%', once: true } }))
      }
    }, root)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh); document.fonts.ready.then(refresh)
    return () => { ctx.revert(); lenis.destroy(); gsap.ticker.remove(tick); window.removeEventListener('load', refresh) }
  }, [])
  useEffect(() => {
    const meter = { value: db }
    const tween = gsap.to(meter, { value: modes[mode].db, duration: .65, ease: 'power3.out', onUpdate: () => setDb(Math.round(meter.value)) })
    if (soundRef.current) {
      const { context, gain, filter } = soundRef.current
      gain.gain.setTargetAtTime(mode === 0 ? .035 : mode === 1 ? .002 : .012, context.currentTime, .18)
      filter.frequency.setTargetAtTime(mode === 2 ? 1200 : 320, context.currentTime, .18)
    }
    return () => { tween.kill() }
  }, [mode])
  useEffect(() => {
    const sentence = phrases[phrase][lang]
    setTranslation(''); setTyping(true)
    let i = 0
    const timer = window.setInterval(() => { i++; setTranslation(sentence.slice(0, i)); if (i >= sentence.length) { clearInterval(timer); setTyping(false) } }, 29)
    return () => clearInterval(timer)
  }, [lang, phrase, translationRun])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    if (drawer || menuOpen) lenisRef.current?.stop(); else lenisRef.current?.start()
    document.body.style.overflow = drawer || menuOpen ? 'hidden' : ''
    const previous = document.activeElement as HTMLElement
    const timer = window.setTimeout(() => document.querySelector<HTMLElement>(drawer ? '.drawer [data-autofocus]' : '.mobile-nav button')?.focus(), 150)
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setDrawer(false); setMenuOpen(false) }
      if (event.key !== 'Tab' || (!drawer && !menuOpen)) return
      const nodes = Array.from(document.querySelectorAll<HTMLElement>(drawer ? '.drawer button:not(:disabled), .drawer input, .drawer select, .drawer textarea, .drawer a[href]' : '.mobile-nav button, .menu-toggle'))
      const first = nodes[0], last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { clearTimeout(timer); document.removeEventListener('keydown', key); document.body.style.overflow = ''; if (drawer || menuOpen) previous?.focus() }
  }, [drawer, menuOpen])
  useEffect(() => () => { void soundRef.current?.context.close() }, [])

  async function toggleSound() {
    try {
      if (soundRef.current) {
        if (sound) { await soundRef.current.context.suspend(); setSound(false) }
        else { await soundRef.current.context.resume(); setSound(true) }
        return
      }
      const context = new AudioContext(), gain = context.createGain(), filter = context.createBiquadFilter()
      filter.type = 'lowpass'; filter.frequency.value = mode === 2 ? 1200 : 320
      gain.gain.value = mode === 0 ? .035 : mode === 1 ? .002 : .012
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate), samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      const source = context.createBufferSource(); source.buffer = buffer; source.loop = true
      source.connect(filter); filter.connect(gain); gain.connect(context.destination); source.start()
      await context.resume(); soundRef.current = { context, gain, filter }; setSound(true)
      setToast('声音演示已开启 · 建议保持较低设备音量')
    } catch { setToast('浏览器未允许声音，请检查浏览器声音权限') }
  }
  function go(id: string) {
    setMenuOpen(false); lenisRef.current?.start()
    lenisRef.current?.scrollTo(id, { offset: -80, duration: 1.3 })
  }
  function openDrawer() { setReceipt(null); setDrawer(true) }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!event.currentTarget.reportValidity()) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    await new Promise(resolve => window.setTimeout(resolve, 550))
    setReceipt({ id: `EF4-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, name: String(data.get('name')).trim(), variant: selected, quantity })
    setBusy(false)
  }
  async function copyReceipt() {
    if (!receipt) return
    try {
      await navigator.clipboard.writeText(`OPPO Enco Free4 本地演示凭证\n${receipt.id}\n${variants[receipt.variant].name} / ${variants[receipt.variant].edition}\n数量 ${receipt.quantity} / 参考合计 ¥${variants[receipt.variant].price * receipt.quantity}\n未下单、未付款、未发送收件信息。`)
      setToast('演示凭证已复制')
    } catch { setToast('复制未完成，请手动选择凭证编号复制') }
  }
  const links = [['静界降噪', '#quiet'], ['丹拿声学', '#acoustic'], ['AI 同传', '#translate'], ['配色参数', '#colors']]
  return <div ref={root}>
    <a className="skip-link" href="#quiet">跳到产品内容</a>
    <header className="nav">
      <a className="brand" href="#" aria-label="OPPO Enco Free4 首页"><span className="oppo">oppo</span><span className="brand-divider"/><span>Enco Free4</span></a>
      <nav className="desktop-nav" aria-label="主导航">{links.map(([name,id]) => <button key={id} onClick={() => go(id)}>{name}</button>)}</nav>
      <div className="nav-actions"><button className={`sound-toggle ${sound ? 'sound-on' : ''}`} aria-label={sound ? '关闭声音' : '开启声音'} aria-pressed={sound} onClick={toggleSound}>{sound ? <AudioLines size={18}/> : <VolumeX size={18}/>}<span>{sound ? '声音已开启' : '声音关闭'}</span></button><button className="button small white" onClick={openDrawer}>立即预定 <ArrowUpRight size={14}/></button><button className="menu-toggle" aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>
    <AnimatePresence>{menuOpen && <motion.nav className="mobile-nav" aria-label="移动端导航" initial={{ opacity:0, y:-15 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-15 }}>{links.map(([name,id]) => <button key={id} onClick={() => go(id)}>{name}<ArrowUpRight/></button>)}<button onClick={() => { setMenuOpen(false); openDrawer() }}>选择我的 Free4<ArrowRight/></button></motion.nav>}</AnimatePresence>
    <main>
      <section ref={hero} className="hero" aria-label="Enco Free4 滚动产品影片">
        <div className="hero-grid"/>
        <div className="hero-intro"><span className="small-caps">OPPO ENCO FREE4</span><span className="hero-edition">第 4 代真无线降噪耳机 <span className="tiny-dot"/> 丹拿联合调音版</span></div>
        <div className="hero-title"><h1><span className="line-mask"><span className="reveal-line">世界很大。</span></span><span className="line-mask"><span className="reveal-line">静听<span className="serif">，</span>自己。</span></span></h1><p>把喧嚣留在外面，<br/>让每一处细节，回到耳边。</p><button className="text-link" onClick={() => go('#quiet')}>进入静界 <ArrowUpRight size={18}/></button></div>
        <div className="hero-art"><SoundCanvas mode={1} ring/>{heroFilm ? <video ref={film} className="hero-photo" src={heroFilm} muted playsInline preload="auto" aria-label="耳机产品滚动影片"/> : <img className="hero-photo" src={media('earbuds-dark.jpg')} alt="黑色真无线耳机与充电盒摄影，非 Free4 官方外观图" fetchPriority="high"/>}<div className="photo-label">WIRELESS SOUND STUDY <span>实拍氛围示意 / 非产品外观图</span></div></div>
        <div className="act-copy"><span className="mono">0{act + 1} / 04</span><AnimatePresence mode="wait"><motion.div key={act} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-12 }} transition={{ duration:.3 }}><h2>{['55dB 静界','丹拿双声','45h 无界','¥399 越级'][act]}</h2><p>{['喧嚣退场，细节登场。','11mm + 6mm，同轴双动圈。','关闭降噪，最长综合续航。','标准版参考价，让好声音更近。'][act]}</p></motion.div></AnimatePresence></div>
        <div className="hero-bottom"><div className="scroll-cue"><span className="scroll-line"/><span>向下滚动<br/><small>SCROLL TO FEEL</small></span><ArrowDown size={15}/></div><div className="hero-specs"><div><strong>55<span>dB</span></strong><small>至高主动降噪深度¹</small></div><div><strong>45<span>h</span></strong><small>最长综合续航²</small></div><div><strong>4.7<span>g</span></strong><small>单耳轻盈佩戴³</small></div></div><div className="hero-progress">{[0,1,2,3].map(i => <i className={act === i ? 'active' : ''} key={i}/>)}</div></div>
      </section>
      <section id="quiet" className="quiet section-pad">
        <div className="section-heading reveal"><div><span className="eyebrow">LESS NOISE. MORE YOU.</span><h2>按下世界的<br/><span className="muted">静音键。</span></h2></div><div className="heading-aside"><p>从地铁里的低频轰鸣，<br/>到办公室的纷杂交谈。<br/>把注意力，还给值得聆听的事。</p><a className="text-link" href={shop} target="_blank" rel="noreferrer">查看官方降噪说明 <ArrowUpRight size={16}/></a></div></div>
        <div className="sound-lab reveal"><div className="lab-top"><span><i className="status-dot"/> 声学体验实验室</span><span className="mono">INTERACTIVE SOUND LAB</span></div><div className="lab-display"><div className="db-value"><span className="mono">{db}</span><small>dB</small><p>{modes[mode].caption} · 场景模拟</p></div><SoundCanvas mode={mode}/><div className="frequency"><span>20 Hz</span><span>1 kHz</span><span>5.5 kHz</span><span>20 kHz</span></div></div><div className="lab-controls" role="group" aria-label="降噪模式">{modes.map((m,i) => <button key={m.name} className={i === mode ? 'selected' : ''} aria-pressed={i === mode} onClick={() => setMode(i)}><span className="control-dot"/><strong>{m.name}</strong><small>{i === 1 ? '55dB 深度降噪' : m.caption}</small>{i === mode && <Check size={16}/>}</button>)}</div><div className="lab-note"><span>戴上耳机，点击导航声音开关体验听感反差。</span><span>86 → 31dB 为设计模拟，非环境实测，亦非全频恒定衰减。</span></div></div>
        <div className="lab-footer"><p><strong>5500<span>Hz</span></strong>超宽降噪频宽</p><p><strong>800<span>次 / 秒</span></strong>实时环境噪声检测</p><p><ShieldCheck size={25}/><span>德国莱茵 TÜV<br/>高性能降噪认证</span></p></div>
      </section>
      <section id="acoustic" className="acoustic section-pad">
        <div className="acoustic-picture"><img src={media('earbuds-detail.jpg')} alt="无线耳机微距氛围摄影，非官方产品实拍" loading="lazy"/><div className="acoustic-overlay"><span className="eyebrow">ENGINEERED FOR EVERY NOTE.</span><h2>双声入耳。<br/>层次入心。</h2><div className="dynaudio">DYNAUDIO <span>丹拿联合调音 · 仅星瀚银版</span></div></div><span className="image-caption">真实耳机摄影 · 声学氛围示意</span></div>
        <div className="bento">
          <Tilt className="drivers"><div className="card-top"><span>同轴双动圈</span><Headphones size={19}/></div><h3>低音有力。<br/>高音，有分寸。</h3><div className="driver-schematic" aria-label="同轴双单元结构示意"><div className="driver-disc back"/><div className="driver-disc front"/><small>声学结构示意</small></div><div className="driver-spec"><strong>11<small>mm</small><span>低音单元</span></strong><span>+</span><strong>6<small>mm</small><span>高音单元</span></strong></div><p>独立双 DAC 精准分频驱动，<br/>把低频的力度与高频的细腻，分别照顾。</p></Tilt>
          <Tilt className="codec"><div className="card-top"><span>高解析无线音频</span><Bluetooth size={19}/></div><div className="codec-visual"><span>Hi—Res</span><small>AUDIO WIRELESS</small></div><h3>好声音，<br/>不被线缆定义。</h3><p>LHDC 5.0 · 15Hz–40kHz 频响<br/>高清音频需兼容手机、音源及设置支持。</p></Tilt>
          <Tilt className="life"><img src={media('listening-life.jpg')} alt="沉浸式听音生活方式摄影" loading="lazy"/><div className="life-content"><span className="eyebrow">FROM FIRST LIGHT TO LAST NOTE.</span><h3>从早出门，<br/>到夜未央。</h3><div className="life-specs"><span><b>45</b>小时²</span><span><b>4.7</b>克³</span><span><b>IP55</b>防护⁴</span></div></div></Tilt>
        </div>
      </section>
      <section id="translate" className="translation section-pad"><div className="translation-copy reveal"><span className="eyebrow">CLOSER, IN EVERY LANGUAGE.</span><h2>对话无界。<br/><span className="muted">懂你所言。</span></h2><p>让旅途的问候、会议的灵感，<br/>少一点语言的距离。<br/>AI 面对面翻译，让沟通更从容。</p><div className="translation-detail"><Languages size={24}/><span>AI 实时翻译⁵<br/><small>需适配手机及软件版本支持</small></span></div></div><div className="translator reveal"><div className="translator-header"><span><Languages size={17}/>面对面翻译体验</span><span className="demo-label">预置句库演示</span></div><div className="language-tabs" role="group" aria-label="翻译目标语言">{([['en','English'],['ja','日本語'],['ko','한국어']] as const).map(([code,label]) => <button key={code} aria-pressed={lang === code} className={lang === code ? 'selected' : ''} onClick={() => setLang(code)}>中文 <span>↔</span> {label}</button>)}</div><div className="dialogue"><span className="lang-label">你说 · 中文</span><p>{phrases[phrase].zh}</p><div className="dialogue-rule"/><span className="lang-label">{typing ? '正在呈现译文' : '译文已呈现'} · {lang.toUpperCase()}</span><p className="translated" aria-live="polite" aria-busy={typing}>{translation}<span className={typing ? 'typing-cursor' : 'hidden-cursor'}>|</span></p></div><div className="phrase-buttons">{['旅行问路','商务会面','日常点单'].map((name,i) => <button key={name} className={phrase === i ? 'selected' : ''} onClick={() => { setPhrase(i); setTranslationRun(v => v + 1) }}>{name}<ArrowUpRight size={13}/></button>)}</div><p className="translator-note">点击场景试译。此体验使用人工校对的固定句库，不录音、不调用在线翻译。</p></div></section>
      <div className="light-chapter">
        <section id="colors" className="colors section-pad"><div className="section-heading reveal"><div><span className="eyebrow">YOUR SOUND. YOUR SHADE.</span><h2>好声音。<br/><span className="muted">也好看。</span></h2></div><p className="heading-aside">金属的锋芒，水光的清透，<br/>或一抹恰好的留白。<br/>找到与你同频的那一款。</p></div><div className="showroom"><div className="showroom-art" style={{ '--swatch':variant.color } as CSSProperties}><span className="showroom-watermark">Free4</span><AnimatePresence mode="wait"><motion.img key={selected} src={media('earbuds-light.jpg')} alt={`${variant.name}配色氛围示意，非官方色卡与产品外观图`} style={{ filter:variant.filter }} initial={{ opacity:0, x:15 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-15 }} transition={{ duration:.35 }}/></AnimatePresence><span className="showroom-caption">摄影氛围色预览 · 外观与色差以官方实物为准</span></div><div className="color-config"><span className="mono muted">{variant.label}</span><AnimatePresence mode="wait"><motion.div key={selected} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}><h3>{variant.name}</h3><p>{variant.edition}</p></motion.div></AnimatePresence><div className="swatches" role="group" aria-label="选择耳机配色">{variants.map((v,i) => <button key={v.name} aria-label={`选择${v.name}`} aria-pressed={i === selected} className={i === selected ? 'active' : ''} style={{ '--swatch':v.color } as CSSProperties} onClick={() => setSelected(i)}><span/>{i === selected && <Check size={15}/>}</button>)}</div><div className="edition-info"><Check size={15}/>{selected === 0 ? '北欧丹拿联合调音专属版本' : '11mm + 6mm 同轴双动圈'}</div><div className="price"><span>¥</span><strong>{variant.price}</strong><small>参考价</small></div><button className="button dark" onClick={openDrawer}>选择这一款 <ArrowUpRight size={17}/></button><span className="price-note">价格及销售状态以官方商城为准</span></div></div></section>
        <section className="comparison section-pad"><div className="comparison-title reveal"><h2>选你所爱。<br/><span className="muted">每一款，都认真。</span></h2><a href={shop} target="_blank" rel="noreferrer" className="text-link">前往官方了解 <ArrowUpRight size={17}/></a></div><div className="table-wrap"><table><caption className="sr-only">Enco Free4 与 Enco Air4 Pro 核心参数对比</caption><thead><tr><th scope="col">听见差异</th><th scope="col">Enco Free4 <span>本次主角</span></th><th scope="col">Enco Air4 Pro</th></tr></thead><tbody>{comparisons.map(([label,a,b]) => <tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>)}</tbody></table></div><p className="comparison-note">Air4 Pro 于 2024 年上市，Free4 于 2025 年上市，均为系列第四代，非同期发布。参考价格不代表实时成交价。</p></section>
      </div>
      <section className="closing section-pad"><div className="closing-ring"/><span className="eyebrow">MAKE ROOM FOR WHAT MOVES YOU.</span><h2>你与好声音。<br/><span className="muted">只差一次入耳。</span></h2><button className="button white" onClick={openDrawer}>探索我的 Enco Free4 <ArrowUpRight size={18}/></button><span className="closing-model">OPPO Enco Free4</span></section>
    </main>
    <footer className="footer section-pad"><div className="footer-top"><a href="#" className="brand"><span className="oppo">oppo</span><span className="brand-divider"/>Enco Free4</a><button className="text-link" onClick={() => lenisRef.current?.scrollTo(0)}>回到顶部 <ArrowUpRight size={16}/></button></div><div className="footnotes"><p>¹ 55dB 为实验室特定频段最大降噪深度，非全频段降噪量；实际效果受佩戴、耳形及环境影响。声学实验台为视觉与合成音效演示，不是产品测量或真实降噪处理。</p><p>² Free4 最长 11 小时单耳 / 45 小时综合续航：AAC、降噪关闭、50% 音量；降噪开启为约 6 / 24 小时。Air4 Pro 最长续航亦为降噪关闭等实验室条件，实际结果因设置而异。</p><p>³ 单耳重量为标称近似值，实际因配置和测量方法略有差异。⁴ IP55 适用于耳机本体，不含充电盒；防护能力可能随使用下降，不宜游泳或淋浴佩戴。</p><p>⁵ AI 翻译、通话摘要、LHDC 与双设备体验需兼容设备、系统及软件支持；功能开放范围以官方说明为准。本页翻译为固定句库演示。</p><p>独立原创交互设计概念，非 OPPO 官方销售网站。摄影来自 Unsplash，仅为听音生活方式与耳机氛围示意，不是 Free4 产品外观图。所有版本为参考价；本页不处理付款，不创建真实订单，不上传个人信息。</p></div><div className="footer-bottom"><span>DESIGNED FOR THE ART OF LISTENING.</span><div><a href={shop} target="_blank" rel="noreferrer">Free4 参数来源 ↗</a><a href="https://www.oppo.com/tw/accessories/enco-air4-pro/" target="_blank" rel="noreferrer">Air4 Pro 参数来源 ↗</a><a href={`${import.meta.env.BASE_URL}media/SOURCES.md`} target="_blank" rel="noreferrer">素材与许可 ↗</a></div><span>© 2026 · INTERACTIVE CONCEPT</span></div></footer>
      <AnimatePresence>{drawer && <motion.div className="drawer-overlay" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={() => setDrawer(false)}><motion.aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" data-lenis-prevent initial={{ x:'100%' }} animate={{ x:0 }} exit={{ x:'100%' }} transition={{ type:'spring', damping:32, stiffness:280 }} onClick={e => e.stopPropagation()}><div className="drawer-head"><span className="mono">YOUR ENCO FREE4</span><button data-autofocus aria-label="关闭选购抽屉" onClick={() => setDrawer(false)}><X size={23}/></button></div>{receipt ? <div className="receipt"><div className="receipt-icon"><Check size={30}/></div><span className="eyebrow">A MOMENT, RESERVED FOR YOU.</span><h2 id="drawer-title">静候好声音。</h2><p>{receipt.name}，你的本地体验凭证已生成。</p><div className="receipt-ticket"><span className="mono">ENCO FREE4 · CONCEPT RECEIPT</span><h3>预定电子凭证</h3><p className="mono order-id">{receipt.id}</p><div className="ticket-rule"/><dl><div><dt>配色版本</dt><dd>{variants[receipt.variant].name} · {variants[receipt.variant].edition}</dd></div><div><dt>数量</dt><dd>{receipt.quantity} 件</dd></div><div><dt>参考合计</dt><dd>¥{variants[receipt.variant].price * receipt.quantity}</dd></div><div><dt>状态</dt><dd>本地演示 · 未向商家提交</dd></div></dl></div><p className="receipt-note">这是本地演示回执，未下单、未扣款，收件信息未发送至任何服务器。正式购买请前往官方商城。</p><button className="button white" onClick={copyReceipt}>复制体验凭证 <Check size={16}/></button><a className="button outline" href={shop} target="_blank" rel="noreferrer">前往官方商城 <ArrowUpRight size={17}/></a></div> : <><h2 id="drawer-title">属于你的<br/>静听时刻。</h2><p className="drawer-sub">选择配色，生成一份专属本地体验凭证。</p><form onSubmit={submit}><label className="field-label" htmlFor="edition">配色与版本</label><select id="edition" value={selected} onChange={e => setSelected(Number(e.target.value))}>{variants.map((v,i) => <option key={v.name} value={i}>{v.name} · {v.edition} · ¥{v.price}</option>)}</select><div className="quantity-row"><span>数量</span><div><button type="button" aria-label="减少数量" disabled={quantity <= 1} onClick={() => setQuantity(q => q - 1)}><Minus size={16}/></button><output aria-live="polite">{quantity}</output><button type="button" aria-label="增加数量" disabled={quantity >= 9} onClick={() => setQuantity(q => q + 1)}><Plus size={16}/></button></div></div><label className="field-label" htmlFor="customer-name">收件人姓名</label><input id="customer-name" name="name" autoComplete="name" required minLength={2} maxLength={30} pattern=".*\S.*" placeholder="请输入您的姓名"/><label className="field-label" htmlFor="customer-phone">联系电话</label><input id="customer-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required pattern="1[3-9][0-9]{9}" title="请输入 11 位中国大陆手机号" placeholder="请输入 11 位手机号"/><label className="field-label" htmlFor="customer-address">收件地址</label><textarea id="customer-address" name="address" autoComplete="street-address" required minLength={8} maxLength={180} placeholder="省 / 市 / 区与详细地址（仅用于本地演示）" rows={2}/><label className="consent"><input type="checkbox" required/>我已了解：此页面仅生成本地演示凭证，不会真实下单或提交个人信息。</label><div className="drawer-total"><span>参考合计 <small>不含运费，不产生扣款</small></span><strong>¥{variant.price * quantity}</strong></div><button className="button white submit-button" type="submit" disabled={busy}>{busy ? <><span className="spinner"/>正在生成体验凭证</> : <>生成预定体验凭证 <ArrowRight size={17}/></>}</button></form></>}</motion.aside></motion.div>}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className="toast" role="status" initial={{ opacity:0, y:-15 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}><Check size={17}/>{toast}</motion.div>}</AnimatePresence>
  </div>
}
