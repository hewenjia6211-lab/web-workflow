import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, Expand, Menu, Minus, Plus, ShoppingBag, Sparkles, Trash2, Volume2, VolumeX, X } from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { concerns, ingredients, media, money, products, sourceUrl, steps } from './data'
import type { BagItem, Product } from './data'
import { Dust, SkinCanvas, Tilt } from './Effects'
import { useCinema, useSound } from './useExperience'

const nav = [['50PX 科研', '#science'], ['浓度对决', '#laboratory'], ['护理日志', '#journal'], ['绷带质地', '#texture'], ['早白晚黑', '#ritual'], ['护理搭配', '#routine']]
const Arrow = () => <ArrowUpRight size={17} strokeWidth={1.3} />
const uuid = () => `HR-${new Date().getFullYear()}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7, '0')}`
const currentYear = new Date().getFullYear()
const suppliedFilms = import.meta.glob('/public/media/hero-luxury.mp4', { eager: true, query: '?url', import: 'default' })

function SectionLabel({ children, number }: { children: ReactNode; number: string }) {
  return <div className="section-label"><span>{children}</span><span className="mono">{number} / 07</span></div>
}

function Modal({ children, close, title, wide = false }: { children: ReactNode; close: () => void; title: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
      if (event.key === 'Tab') {
        const elements = ref.current?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex="0"]')
        if (!elements?.length) return
        const first = elements[0], last = elements[elements.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', handler)
    ref.current?.querySelector<HTMLElement>('button')?.focus()
    return () => { document.body.style.overflow = original; document.removeEventListener('keydown', handler); previous?.focus() }
  }, [close])
  return <motion.div className="modal-backdrop" data-lenis-prevent onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <motion.div ref={ref} className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()} initial={{ y: 35, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.32 }}>
      <div className="modal-heading"><span className="mono">HELENA RUBINSTEIN / ATELIER</span><button className="icon-button" aria-label="关闭弹窗" onClick={close}><X size={22} /></button></div>
      {children}
    </motion.div>
  </motion.div>
}

function Hero({ shop }: { shop: () => void }) {
  const [video] = useState(() => Object.keys(suppliedFilms).length > 0)
  const videoRef = useRef<HTMLVideoElement>(null)
  // Optional glob adds no request or 404 when the photographic version has no supplied film.
  useEffect(() => {
    if (!video || !videoRef.current) return
    const el = videoRef.current
    let st: ScrollTrigger | undefined
    const sync = () => {
      if (!Number.isFinite(el.duration)) return
      st = ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: '+=2800', scrub: 0.85, onUpdate: self => { el.currentTime = self.progress * el.duration } })
    }
    el.addEventListener('loadedmetadata', sync)
    if (el.readyState >= 1) sync()
    return () => { st?.kill(); el.removeEventListener('loadedmetadata', sync) }
  }, [video])
  return <section className="hero" id="science" aria-label="黑绷带 50PX 电影叙事">
    <div className="hero-image" aria-hidden="true">{video ? <video ref={videoRef} src={media('hero-luxury.mp4')} muted playsInline preload="auto" /> : <img src={media('jar.jpg')} alt="" fetchPriority="high" />}<div className="hero-image-overlay" /></div>
    <div className="hero-shade" /><Dust />
    <div className="hero-topline"><span>REPLASTY AGE RECOVERY</span><span>THE NIGHT COLLECTION — 50PX</span></div>
    <div className="hero-opening">
      <div className="hero-kicker"><span className="small-rule" /> 夜色，是肌肤的留白。</div>
      <h1><span className="reveal-line"><span>The art of</span></span><span className="reveal-line"><span><i>recovery.</i></span></span></h1>
      <div className="hero-bottom-copy"><h2>把时间，<br />还给自己。</h2><p>黑绷带晚霜 [50PX]<br />以修护的灵感，书写夜间护理的新篇。</p><button className="light-button" onClick={shop}>开启修护仪式 <Arrow /></button></div>
    </div>
    <div className="hero-side"><span className="vertical-text">THE BEAUTY OF TAKING YOUR TIME</span><span className="hero-seal"><span>HR</span><small>REPLASTY<br />50PX</small></span></div>
    <div className="hero-scene"><span className="scene-no mono">CHAPTER I</span><h2><em>50%</em> 玻色因</h2><p>高浓度原料溶液，开启配方新一章。</p><small>50% 指玻色因原料溶液添加量，非纯活性成分含量。</small></div>
    <div className="hero-scene"><span className="scene-no mono">CHAPTER II</span><h2>瑞士共研</h2><p>LACLINIC MONTREUX<br />从专业修护理念，走向日常护理。</p></div>
    <div className="hero-scene"><span className="scene-no mono">CHAPTER III</span><h2>绵密入夜</h2><p>温热、轻按、包裹。<br />让每一次涂抹，成为慢下来的理由。</p></div>
    <div className="hero-scene"><span className="scene-no mono">CHAPTER IV</span><h2>从容新生</h2><p>紧致 +22% · 弹性 +37% · 轮廓 +11%</p><small>官方公布的 47 位亚洲志愿者、2 个月临床评分结果；个体体验可能不同。</small><a href="#journal" className="text-link">阅读研究条件 <ArrowRight size={16} /></a></div>
    <div className="hero-footer"><a href="#laboratory" className="scroll-prompt"><span>SCROLL TO DISCOVER</span><ArrowDown size={14} /></a><span>摄影造型 · 非品牌实物 / 独立交互概念</span><span className="mono">01 — 08</span></div>
  </section>
}

function Laboratory() {
  const [level, setLevel] = useState(2)
  const [ingredient, setIngredient] = useState<number | null>(null)
  const levels = [{ name: '浓度阅读', number: '5–10', unit: '%', note: '用于理解标签的示意区间，不代表市售产品平均水平。' }, { name: '经典黑绷带', number: '30', unit: '%', note: '经典配方的玻色因原料溶液添加量表述。' }, { name: '全新 50PX', number: '50', unit: '%', note: '全新配方的玻色因原料溶液添加量，非纯活性含量。' }]
  return <section className="lab-section section-pad" id="laboratory">
    <SectionLabel number="01">THE SCIENCE OF CARE</SectionLabel>
    <div className="section-heading" data-reveal><h2>浓度之上，<br /><span className="muted-title">更见配方。</span></h2><div><p>阅读浓度，也理解浓度。<br />从一项原料，到完整配方的平衡。</p><a href={sourceUrl} target="_blank" rel="noreferrer" className="text-link">查阅品牌研究资料 <Arrow /></a></div></div>
    <div className="segmented lab-tabs" role="group" aria-label="配方浓度对比">{levels.map((l, i) => <button key={l.name} aria-pressed={level === i} onClick={() => setLevel(i)}><span className="mono">0{i + 1}</span>{l.name}<ArrowRight size={15} /></button>)}</div>
    <div className="lab-grid">
      <div className="skin-stage"><div className="stage-heading"><span>配方可视化</span><span className="mono">FORMULATION STUDY</span></div><SkinCanvas level={level} /><div className="skin-labels"><span>表层 · 护理薄膜</span><span>肌肤屏障概念层</span><span>支撑结构概念层</span></div><span className="canvas-caption">示意动画 / 不表示测得的渗透深度或胶原变化</span></div>
      <div className="lab-readout"><div className="eyebrow">PRO-XYLANE™ SOLUTION</div><AnimatePresence mode="wait"><motion.div key={level} className="concentration" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}><span>{levels[level].number}</span><small>{levels[level].unit}</small></motion.div></AnimatePresence><p className="readout-note">{levels[level].note}</p><div className="readout-lines"><div><span>纯活性含量</span><b>不作等量换算</b></div><div><span>实测渗透深度</span><b>未公布，不虚拟量化</b></div><div><span>保湿与使用肤感</span><b>取决于完整配方</b></div></div><p className="microcopy">浓度不是单一的效果排行榜；不同配方之间无法仅按一个百分比判断实际体验。</p></div>
    </div>
    <div className="ingredient-bar"><span>读懂成分</span><div>{ingredients.map((item, i) => <button key={item.name} onClick={() => setIngredient(i)}>{item.name}<Plus size={13} /></button>)}</div><span className="mono">INGREDIENT NOTES</span></div>
    <AnimatePresence>{ingredient !== null && <Modal close={() => setIngredient(null)} title="成分阅读笔记"><div className="ingredient-note"><span className="eyebrow">FORMULATION GLOSSARY</span><h2>{ingredients[ingredient].name}</h2><span className="english-name">{ingredients[ingredient].english}</span><div className="note-rule" /><p>{ingredients[ingredient].text}</p><small>{ingredients[ingredient].note}</small><a href={sourceUrl} target="_blank" rel="noreferrer" className="text-link">核对官方配方信息 <Arrow /></a></div></Modal>}</AnimatePresence>
  </section>
}

function Journal() {
  const [concern, setConcern] = useState(1)
  const [split, setSplit] = useState(50)
  const [day, setDay] = useState(0)
  return <section className="paper journal-section section-pad" id="journal">
    <SectionLabel number="02">A DIARY, NOT A PROMISE</SectionLabel>
    <div className="section-heading" data-reveal><h2>认真护理，<br /><i>慢慢看见。</i></h2><div><span className="serif-display">28</span><p>天，给自己一份护理日志。<br />真实的改变，值得被认真记录。</p></div></div>
    <div className="choice-tabs" role="group" aria-label="肌肤关注场景">{concerns.map((c, i) => <button aria-pressed={concern === i} key={c.name} onClick={() => { setConcern(i); setDay(0) }}>{c.name}<ArrowUpRight size={14} /></button>)}</div>
    <div className="journal-grid">
      <div><div className="compare-stage" style={{ '--split': `${split}%` } as React.CSSProperties}>
        <img src={media('face.jpg')} alt="自然光下的日常护理造型摄影" loading="lazy" />
        <div className="compare-before"><img src={media('face.jpg')} alt="同一张照片的光线风格演示" loading="lazy" /></div>
        <span className="compare-label label-left">LIGHT / A</span><span className="compare-label label-right">LIGHT / B</span><div className="compare-handle"><ChevronLeft size={13} /><ChevronRight size={13} /></div>
        <input type="range" min="5" max="95" value={split} onChange={e => setSplit(Number(e.target.value))} aria-label="拖动影像对比帘" />
        <span className="compare-instruction">拖动，探索同一画面的光线变化</span>
      </div><p className="microcopy">影像交互示意：同一原图的光线风格变化，非临床前后对照，不展示产品功效。</p></div>
      <div className="journal-copy"><span className="eyebrow">YOUR PERSONAL OBSERVATION</span><h3>{concerns[concern].title}</h3><p>{concerns[concern].copy}</p><div className="timeline">{['第 1 夜', '第 7 天', '第 28 天'].map((label, i) => <button key={label} onClick={() => setDay(i)} aria-pressed={day === i}><span className="timeline-dot" /><span>{label}</span></button>)}</div><div className="journal-tip"><span className="mono">NOTE 0{day + 1}</span><p>{concerns[concern].timeline[day]}</p></div><div className="clinical"><div className="clinical-heading">官方研究参考 <span>2 个月 · 47 位亚洲志愿者</span></div>{[['紧致度', 22], ['弹性', 37], ['轮廓', 11]].map(([label, n]) => <div className="clinical-row" key={label}><span>{label}</span><div className="clinical-track"><i style={{ width: `${Number(n) * 2}%` }} /></div><b className="mono">+{n}%</b></div>)}<a className="microcopy source-link" href={sourceUrl} target="_blank" rel="noreferrer">数据引自品牌产品页面；不代表 28 天结果或个体保证。查看原始条件 ↗</a></div></div>
    </div>
  </section>
}

function Texture() {
  const [step, setStep] = useState(0)
  const [lens, setLens] = useState({ x: 50, y: 50, on: false })
  const [zoom, setZoom] = useState(false)
  return <section className="paper texture-section section-pad" id="texture">
    <SectionLabel number="03">A TEXTURE TO TAKE YOUR TIME WITH</SectionLabel>
    <div className="section-heading" data-reveal><h2>绵密，<br /><i>不止于触感。</i></h2><p>在掌心温热，在肌肤轻落。<br />把涂抹变成一段安静的仪式。</p></div>
    <div className="texture-grid"><div>
      <div className="texture-image" onPointerMove={e => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setLens({ x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100, on: true }) }} onPointerLeave={() => setLens(l => ({ ...l, on: false }))}>
        <img src={media('macro.jpg')} alt="护肤质地造型摄影的微距细节" loading="lazy" />
        {lens.on && <div className="zoom-lens" style={{ left: `${lens.x}%`, top: `${lens.y}%`, backgroundImage: `url(${media('macro.jpg')})`, backgroundPosition: `${lens.x}% ${lens.y}%` }}><span>2.5×</span></div>}
        <span className="image-caption">TEXTURE STUDY / STYLING PHOTOGRAPHY</span><button className="expand-image" onClick={() => setZoom(true)} aria-label="放大质地摄影"><Expand size={19} /></button>
      </div><p className="microcopy">造型摄影为质地美学参考，非黑绷带产品膏体实拍。电脑悬停放大；手机点击右下角查看。</p>
    </div><div className="ritual-guide"><div className="guide-intro"><span className="eyebrow">THE THREE-STEP RITUAL</span><span className="serif-display">0{step + 1}</span></div><div className="step-selector">{steps.map((s, i) => <button key={s.title} aria-pressed={step === i} onClick={() => setStep(i)}><span className="mono">0{i + 1}</span>{s.title}</button>)}</div><div className={`face-diagram step-${step}`} aria-hidden="true"><svg viewBox="0 0 200 220" fill="none"><path d="M57 65C56 18 144 18 143 65L138 127Q131 173 100 185Q69 173 62 127Z" stroke="currentColor" strokeWidth="1" /><path d="M73 88Q83 82 91 88M109 88Q119 82 129 88M100 93L96 117Q101 120 106 117M87 137Q101 145 115 137" stroke="currentColor" strokeWidth=".7" /><path className="face-flow flow-forehead" d="M74 66Q100 48 126 66M78 58Q100 43 122 58" /><path className="face-flow flow-cheeks" d="M88 109L69 97M112 109L131 97M85 119L68 109M115 119L132 109" /><path className="face-flow flow-jaw" d="M91 163Q71 149 68 131M109 163Q129 149 132 131" /></svg><span className="mono">{steps[step].label}</span></div><AnimatePresence mode="wait"><motion.div key={step} className="step-description" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><h3>{steps[step].title}<small>{steps[step].time}</small></h3><p>{steps[step].text}</p></motion.div></AnimatePresence><div className="guide-control"><span className="microcopy">轻柔涂抹，避免拉扯肌肤</span><button className="round-button" aria-label="下一步护理手法" onClick={() => setStep((step + 1) % 3)}><ArrowRight size={20} /></button></div></div></div>
    <AnimatePresence>{zoom && <Modal close={() => setZoom(false)} title="质地摄影大图" wide><img className="full-image" src={media('macro.jpg')} alt="放大的护肤质地造型摄影" /><p className="microcopy">独立质地美学摄影，非品牌产品实拍。</p></Modal>}</AnimatePresence>
  </section>
}

function Ritual({ add }: { add: (p: Product) => void }) {
  const [night, setNight] = useState(true)
  const [archive, setArchive] = useState(false)
  return <section className={`ritual-section section-pad ${night ? 'night' : 'day'}`} id="ritual">
    <SectionLabel number="04">THE RHYTHM OF BEAUTY</SectionLabel>
    <div className="section-heading" data-reveal><h2>晨昏之间，<br /><i>自有章法。</i></h2><div className="day-switch" role="group" aria-label="日夜护理模式"><button aria-pressed={!night} onClick={() => setNight(false)}>白昼抵御<span>DAY</span></button><button aria-pressed={night} onClick={() => setNight(true)}>深夜修护<span>NIGHT</span></button></div></div>
    <div className="ritual-film"><img src={media('face.jpg')} alt="在安静室内进行日常护肤的女性，护理生活方式摄影" loading="lazy" /><div className="ritual-film-shade" /><div className="ritual-film-copy"><span>{night ? 'AFTER THE WORLD FALLS ASLEEP' : 'BEFORE THE WORLD AWAKENS'}</span><h3>{night ? '夜色轻落。' : '与光同醒。'}</h3><p>{night ? '卸下白日的纷扰，让肌肤与自己重新相遇。' : '以舒适的护理，开启轻盈的一天。'}</p></div><span className="film-caption">LIFESTYLE EDITORIAL / 非产品使用实测</span></div>
    <div className="routine-path">{['温和洁面', '绿宝瓶 PRO 精华', '黑绷带眼霜', night ? '黑绷带 [50PX] 晚霜' : '白绷带日霜'].map((s, i) => <div key={i}><span className="mono">0{i + 1}</span><span>{s}</span>{i < 3 && <ArrowRight size={15} />}</div>)}</div>
    <p className="microcopy">搭配仅供日常护理参考；白天另需按需防晒。实际适用性以产品说明与个人耐受为准。</p>
    <div className="family-grid">
      <Tilt className="family-card family-refill"><img src={media('macro.jpg')} alt="简约护肤质地的造型摄影" loading="lazy" /><div className="family-card-copy"><span className="eyebrow">A SECOND CHAPTER</span><h3>循环之美。</h3><p>替换内芯的护理构想，<br />让喜爱的容器继续相伴。</p><button className="text-link" onClick={() => add(products[2])}>将替换芯加入礼袋 <Plus size={16} /></button></div><span className="card-index mono">50 ML / REFILL</span></Tilt>
      {[products[night ? 5 : 4], products[6]].map((p, i) => <Tilt className="family-card small-family" key={p.id}><img src={media(i === 0 ? 'serum-study.jpg' : 'macro.jpg')} alt="独立护肤造型摄影，非所列商品实拍" loading="lazy" /><div className="family-card-copy"><span className="eyebrow">{i === 0 ? 'THE FIRST LAYER' : 'A DELICATE TOUCH'}</span><h3>{p.name}</h3><p className="mono">{p.size} · {money(p.price)}</p><button className="text-link" onClick={() => add(p)}>加入礼袋 <Plus size={16} /></button></div></Tilt>)}
      <Tilt className="family-card archive-card"><img src={media('mountain.jpg')} alt="山脉风景摄影，作为科研灵感的编辑配图" loading="lazy" /><div className="family-card-copy"><span className="eyebrow">A SWISS CONNECTION</span><h3>灵感有源。</h3><p>认识 LACLINIC MONTREUX<br />与 REPLASTY 的共研故事。</p><button className="text-link" onClick={() => setArchive(true)}>打开灵感档案 <Arrow /></button></div></Tilt>
    </div>
    <p className="microcopy">商品价格为方案演示参考价；照片为独立造型摄影，不代表所列品牌实物。赠礼与环保效果不作官方承诺。</p>
    <AnimatePresence>{archive && <Modal close={() => setArchive(false)} title="瑞士共研灵感档案"><div className="ingredient-note"><span className="eyebrow">REPLASTY / ORIGIN NOTES</span><h2>科学与护理，<br />在此交汇。</h2><p>品牌将 REPLASTY 系列的护理理念与瑞士 LACLINIC MONTREUX 的专业经验联系起来，探索专业修护灵感在日常配方中的表达。</p><p>护肤品不等同于医疗项目，不用于替代术后治疗；山脉摄影为编辑配图，并非诊所实景。</p><a href={sourceUrl} target="_blank" rel="noreferrer" className="text-link">阅读品牌原始介绍 <Arrow /></a></div></Modal>}</AnimatePresence>
  </section>
}

function Routine({ addSet }: { addSet: (p: Product[]) => void }) {
  const [stage, setStage] = useState(0)
  const [answers, setAnswers] = useState([0, 0, 1])
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const questions = [{ title: '此刻，你的肌肤状态？', options: ['偏干，需要滋润', '混干，希望平衡', '敏弱，容易泛红', '熟龄，关注细纹'] }, { title: '最想认真照顾的，是？', options: ['熬夜后的疲惫感', '换季时的敏弱感', '干燥与细纹', '项目后的日常护理'] }, { title: '为自己，选一种节奏。', options: ['单品入门', '正装夜间护理', '早白晚黑完整搭配'] }]
  const selected = answers[2] === 0 ? [products[0]] : answers[2] === 1 ? [products[1]] : [products[1], products[4], products[5], products[6]]
  const total = selected.reduce((s, p) => s + p.price, 0)
  return <section className="paper routine-section section-pad" id="routine"><SectionLabel number="05">YOUR OWN RITUAL</SectionLabel><div className="routine-layout"><div className="routine-intro" data-reveal><h2>适合自己，<br /><i>才是奢侈。</i></h2><p>三步，整理属于你的护理搭配。<br />从肌肤感受出发，而非追赶答案。</p><div className="routine-stamp"><span>PERSONAL<br />CARE NOTES</span><i>Made for you</i></div><p className="microcopy">基于选项规则的互动演示，非 AI 诊断或医疗处方。<br />不收集照片，不上传肌肤信息。</p></div><div className="routine-console">
      {!done ? <><div className="quiz-progress">{questions.map((_, i) => <span key={i} className={i <= stage ? 'active' : ''}><i />0{i + 1}</span>)}</div><AnimatePresence mode="wait"><motion.div key={stage} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} className="quiz-question"><span className="eyebrow">A MOMENT FOR YOURSELF</span><h3>{questions[stage].title}</h3><div className="quiz-options">{questions[stage].options.map((option, i) => <button key={option} aria-pressed={answers[stage] === i} onClick={() => setAnswers(a => a.map((v, j) => j === stage ? i : v))}><span>{option}</span><span className="radio-circle">{answers[stage] === i && <span />}</span></button>)}</div></motion.div></AnimatePresence><div className="quiz-actions"><button className="text-link" disabled={stage === 0 || loading} onClick={() => setStage(stage - 1)}><ChevronLeft size={15} />上一步</button><button className="dark-button" disabled={loading} onClick={() => { if (stage < 2) setStage(stage + 1); else { setLoading(true); timer.current = setTimeout(() => { setLoading(false); setDone(true) }, 850) } }}>{loading ? <><span className="spinner" />整理护理搭配</> : <>{stage < 2 ? '继续探索' : '生成我的护理笔记'}<ArrowRight size={17} /></>}</button></div></> : <motion.div className="care-result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}><div className="care-result-title"><span className="mono">PERSONAL CARE / CONCEPT</span><Sparkles size={17} /></div><h3>你的护理笔记</h3><p>{questions[0].options[answers[0]]} · {questions[1].options[answers[1]]}</p><div className="care-products">{selected.map(p => <div key={p.id}><span>{p.name}<small>{p.size}</small></span><b className="mono">{money(p.price)}</b></div>)}</div><div className="care-note"><b>建议的日常节奏</b><p>{answers[2] === 2 ? '早间：温和洁面 → 精华 → 眼部护理 → 日霜，按需另行防晒。晚间：清洁后按耐受搭配精华、眼霜及晚霜。' : '晚间温和清洁后，取适量霜体于掌心温热，再轻压涂抹。首次使用先在局部试用。'}</p><p>{answers[0] === 2 || answers[1] === 3 ? '你选择了敏弱或项目后护理：先向专业人员确认是否适用，再添加新产品。' : '每日用量以包装说明和个人肤感为准；可用 28 天记录使用感受，不预设功效周期。'}</p></div><div className="care-total"><span>搭配演示参考合计</span><b className="mono">{money(total)}</b></div><button className="dark-button full-button" onClick={() => addSet(selected)}>整套加入奢宠礼袋 <ShoppingBag size={16} /></button><button className="text-link reset-quiz" onClick={() => { setDone(false); setStage(0) }}>重新整理 <ArrowRight size={14} /></button></motion.div>}
    </div></div></section>
}

function Boutique({ add }: { add: (p: Product, inscription: string) => void }) {
  const [size, setSize] = useState(1)
  const [engraving, setEngraving] = useState('')
  const p = products[size]
  return <section className="boutique-section section-pad" id="boutique"><SectionLabel number="06">THE PRIVATE ATELIER</SectionLabel><div className="section-heading" data-reveal><h2>一份心意，<br /><i>独属于你。</i></h2><p>为寻常的夜晚，留一份郑重。<br />选择规格，写下此刻想说的话。</p></div><div className="boutique-grid"><div className="engraving-stage"><img src={media('jar.jpg')} alt="护肤瓶罐的艺术造型摄影，非品牌产品实拍" loading="lazy" /><div className="engraving-shade" /><div className="atelier-mark"><span>HR</span><small>THE PERSONAL ATELIER</small></div><div className="engraving-plate"><span>YOUR PERSONAL INSCRIPTION</span><AnimatePresence mode="wait"><motion.p key={engraving} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }}>{engraving || 'A moment, just for you.'}</motion.p></AnimatePresence><i>REPLASTY · {p.size.toUpperCase()}</i></div><span className="image-caption">刻字铭牌概念预览 / 不代表品牌提供此服务</span></div><div className="boutique-options"><span className="eyebrow">REPLASTY AGE RECOVERY · 50PX</span><h3>活颜修护黑绷带晚霜</h3><p>把安静，留给夜晚。</p><div className="size-label"><span>选择规格</span><span className="mono">01 — 04</span></div><div className="size-options">{products.slice(0, 4).map((item, i) => <button key={item.id} aria-pressed={size === i} onClick={() => setSize(i)}><span><b>{item.size}</b><small>{item.note}</small></span><span className="mono">{money(item.price)}</span></button>)}</div><div className="engraving-input"><label htmlFor="engraving">专属刻字 <span>可选 · 最多 18 字</span></label><input id="engraving" placeholder="写给自己，或珍视的人" value={engraving} maxLength={18} onChange={e => setEngraving(e.target.value)} autoComplete="off" /><div className="engraving-presets">{['FOR YOU · 2026', 'FOREVER RADIANT', '致敬时间'].map(text => <button key={text} onClick={() => setEngraving(text)}>{text}</button>)}</div></div><div className="product-price"><div><span className="mono">{money(p.price)}</span><small>演示参考价 · 每 ml 约 {money(p.price / p.volume)}</small></div><span>{p.size}</span></div><button className="champagne-button full-button" onClick={() => add(p, engraving)}>加入奢宠礼袋 <Plus size={18} /></button><p className="microcopy">规格、价格、刻字与满赠均为本设计方案展示；实际商品与服务以品牌官方渠道为准。</p></div></div></section>
}

function App() {
  const [bag, setBag] = useState<BagItem[]>([])
  const [drawer, setDrawer] = useState(false)
  const [menu, setMenu] = useState(false)
  const [sound, setSound] = useState(false)
  const [toast, setToast] = useState('')
  const [info, setInfo] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [pending, setPending] = useState(false)
  const [receipt, setReceipt] = useState<{ id: string; name: string; total: number; items: BagItem[]; gift: boolean } | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const soundToggle = useSound()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const checkoutTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useCinema(true)
  const notify = (text: string) => { clearTimeout(timer.current); setToast(text); timer.current = setTimeout(() => setToast(''), 3200) }
  useEffect(() => { const scroll = () => setScrolled(window.scrollY > 40); addEventListener('scroll', scroll, { passive: true }); return () => { removeEventListener('scroll', scroll); clearTimeout(timer.current); clearTimeout(checkoutTimer.current) } }, [])
  useEffect(() => {
    if (!drawer && !menu) return
    const initial = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDrawer(false); setCheckout(false); setMenu(false) } }
    addEventListener('keydown', escape)
    return () => { document.body.style.overflow = initial; removeEventListener('keydown', escape) }
  }, [drawer, menu])
  const add = (p: Product, engraving = '') => {
    setBag(items => { const index = items.findIndex(i => i.product.id === p.id && i.engraving === engraving); return index < 0 ? [...items, { product: p, engraving, qty: 1 }] : items.map((i, j) => index === j ? { ...i, qty: i.qty + 1 } : i) })
    notify(`${p.name} 已加入礼袋`)
  }
  const addSet = (ps: Product[]) => {
    setBag(items => { const result = items.map(i => ({ ...i })); ps.forEach(p => { const found = result.find(i => i.product.id === p.id && !i.engraving); if (found) found.qty++; else result.push({ product: p, qty: 1, engraving: '' }) }); return result })
    setDrawer(true); notify('护理搭配已完整加入礼袋')
  }
  const count = bag.reduce((s, i) => s + i.qty, 0)
  const total = bag.reduce((s, i) => s + i.qty * i.product.price, 0)
  const changeQty = (idx: number, delta: number) => setBag(items => items.flatMap((i, j) => j !== idx ? [i] : i.qty + delta <= 0 ? [] : [{ ...i, qty: i.qty + delta }]))
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const fd = new FormData(form)
    const nameField = form.elements.namedItem('name') as HTMLInputElement
    const addressField = form.elements.namedItem('address') as HTMLTextAreaElement
    nameField.setCustomValidity(String(fd.get('name')).trim().length < 2 ? '请输入至少两个非空白字符的称呼' : '')
    addressField.setCustomValidity(String(fd.get('address')).trim().length < 8 ? '请填写至少八个字符的详细地址' : '')
    if (!form.reportValidity()) return
    setPending(true)
    checkoutTimer.current = setTimeout(() => { setReceipt({ id: uuid(), name: String(fd.get('name')).trim(), total, items: bag.map(i => ({ ...i })), gift: total >= 3500 }); setPending(false); setCheckout(false); setDrawer(false); setBag([]); notify('本地演示礼函已生成；没有付款或向商家提交订单') }, 650)
  }
  return <>
    <a href="#laboratory" className="skip-link">跳转到主要内容</a>
    <header className={`masthead ${scrolled ? 'scrolled' : ''}`}><a href="#science" className="brand" aria-label="返回黑绷带首屏"><span>HELENA RUBINSTEIN</span><small>赫 莲 娜<span>INDEPENDENT CONCEPT</span></small></a><nav className="desktop-nav" aria-label="主导航">{nav.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav><div className="nav-actions"><button className={`sound-button ${sound ? 'playing' : ''}`} onClick={async () => { try { await soundToggle(!sound); setSound(!sound) } catch { notify('当前浏览器未能启动音频，请保持静音浏览') } }} aria-label={sound ? '关闭氛围声' : '开启氛围声'} aria-pressed={sound}>{sound ? <Volume2 size={17} /> : <VolumeX size={17} />}</button><button className="bag-button" onClick={() => setDrawer(true)} aria-label={`奢宠礼袋，${count} 件商品`}><ShoppingBag size={17} /><span className="bag-text">奢宠礼袋</span><span className="bag-count mono">{count}</span></button><button className="mobile-menu-button" onClick={() => setMenu(true)} aria-label="打开导航菜单"><Menu size={22} /></button></div></header>
    <main><Hero shop={() => document.querySelector('#boutique')?.scrollIntoView({ behavior: 'smooth' })} /><div className="manifesto-strip"><span className="serif">Care is an art.</span><p>不必与时间对抗。<br />认真照顾自己，就是答案。</p><span className="manifesto-cross">✳</span><span>SCIENCE MEETS<br />THE ART OF LIVING</span></div><Laboratory /><Journal /><Texture /><Ritual add={add} /><Routine addSet={addSet} /><Boutique add={add} /><section className="closing-section section-pad"><SectionLabel number="07">BEAUTY, ON YOUR OWN TERMS</SectionLabel><span className="closing-word">Yours,<br /><i>timelessly.</i></span><div className="closing-bottom"><p>所有的认真，<br />都是为了更从容的自己。</p><a className="text-link" href="#boutique">回到私人奢宠柜台 <Arrow /></a></div></section></main>
    <footer className="footer"><div><span className="footer-brand">HELENA RUBINSTEIN</span><span className="microcopy">独立概念设计 · 非品牌官方商城</span></div><p>© {currentYear} INTERACTIVE DESIGN STUDY.<br />摄影为独立造型参考；商标归各自权利人所有。</p><div><button onClick={() => setInfo(true)}>资料与设计说明 <Arrow /></button><a href={sourceUrl} target="_blank" rel="noreferrer">访问品牌产品页 <Arrow /></a></div></footer>
    <AnimatePresence>{toast && <motion.div key={toast} className="toast" role="status" initial={{ y: -15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}><Check size={15} /><span>{toast}</span></motion.div>}</AnimatePresence>
    <AnimatePresence>{menu && <motion.div className="mobile-menu" data-lenis-prevent initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.45 }} role="dialog" aria-modal="true" aria-label="移动端导航"><div><span className="serif">The collection.</span><button className="icon-button" onClick={() => setMenu(false)} aria-label="关闭菜单"><X /></button></div><nav>{nav.map(([label, href], i) => <a key={href} href={href} onClick={() => setMenu(false)}><span className="mono">0{i + 1}</span>{label}<Arrow /></a>)}</nav><a href="#boutique" className="champagne-button" onClick={() => setMenu(false)}>探索奢宠柜台 <Arrow /></a><p className="microcopy">INDEPENDENT INTERACTIVE DESIGN CONCEPT</p></motion.div>}</AnimatePresence>
    <AnimatePresence>{drawer && <div className="drawer-layer" data-lenis-prevent><motion.button className="drawer-backdrop" aria-label="关闭礼袋背景" onClick={() => { setDrawer(false); setCheckout(false) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} /><motion.aside className="bag-drawer" role="dialog" aria-modal="true" aria-label="奢宠礼袋" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}><div className="drawer-heading"><div><span className="eyebrow">THE PRIVATE COLLECTION</span><h2>{checkout ? '礼函收件信息' : '你的奢宠礼袋'}<sup>{count}</sup></h2></div><button className="icon-button" aria-label="关闭礼袋" onClick={() => { setDrawer(false); setCheckout(false) }}><X /></button></div><div className="drawer-scroll" data-lenis-prevent>
      {!bag.length ? <div className="empty-bag"><ShoppingBag size={44} strokeWidth={0.8} /><h3>留一点心意，给自己。</h3><p>从一份晚间仪式开始。</p><button className="champagne-button" onClick={() => { setDrawer(false); document.querySelector('#boutique')?.scrollIntoView({ behavior: 'smooth' }) }}>探索黑绷带 <Arrow /></button></div> : checkout ? <form className="checkout-form" onSubmit={submit}><p>填写后仅在本地生成演示礼函；不收款、不发送个人信息，也不构成品牌订单。</p><label>收件人<input name="name" onInput={e => e.currentTarget.setCustomValidity('')} required minLength={2} maxLength={30} placeholder="请输入称呼（至少 2 字）" autoComplete="name" /></label><label>联系电话<input name="phone" required inputMode="tel" pattern="1[3-9][0-9]{9}" title="请输入 11 位中国大陆手机号" placeholder="11 位手机号" autoComplete="tel" /></label><label>收件地址<textarea name="address" onInput={e => e.currentTarget.setCustomValidity('')} required minLength={8} maxLength={200} placeholder="省市区及详细地址（至少 8 字）" autoComplete="street-address" rows={3} /></label><label className="consent"><input type="checkbox" required /><span>我了解这是本地交互演示，不会实际扣款或发货。</span></label><div className="checkout-total"><span>演示礼袋合计</span><b className="mono">{money(total)}</b></div><button disabled={pending} type="submit" className="champagne-button full-button">{pending ? <><span className="spinner" />正在封存心意</> : <>生成奢宠电子礼函 <Arrow /></>}</button><button type="button" className="text-link" disabled={pending} onClick={() => setCheckout(false)}><ChevronLeft size={15} />返回礼袋</button></form> : <><div className="gift-progress"><div><span>{total >= 3500 ? '满赠演示已解锁' : `再选 ${money(3500 - total)} 解锁礼遇演示`}</span><span className="mono">{money(total)} / ¥3,500</span></div><div className="gift-track"><i style={{ width: `${Math.min(100, total / 3500 * 100)}%` }} /></div><p>体验装 5ml · 丝绒礼盒 · 专递服务（设计方案展示）</p></div><div className="bag-items">{bag.map((item, idx) => <div className="bag-item" key={item.product.id + item.engraving}><img src={media(item.product.image)} alt="商品造型参考摄影" /><div><span className="eyebrow">REPLASTY COLLECTION</span><h3>{item.product.name}</h3><span className="microcopy">{item.product.size}</span>{item.engraving && <p className="bag-inscription">铭文：{item.engraving}</p>}<div className="bag-item-bottom"><div className="quantity"><button onClick={() => changeQty(idx, -1)} aria-label={`减少${item.product.name}数量`}><Minus size={13} /></button><span className="mono">{item.qty}</span><button onClick={() => changeQty(idx, 1)} aria-label={`增加${item.product.name}数量`}><Plus size={13} /></button></div><span className="mono">{money(item.product.price * item.qty)}</span><button className="icon-button delete-item" onClick={() => setBag(items => items.filter((_, i) => i !== idx))} aria-label={`删除${item.product.name}`}><Trash2 size={15} /></button></div></div></div>)}</div><p className="microcopy">价格与礼赠来自设计任务设定，未对接品牌实时库存、价格或履约系统。</p></>}
    </div>{bag.length > 0 && !checkout && <div className="drawer-total"><div><span>礼袋合计<small>演示参考价</small></span><b className="mono">{money(total)}</b></div><button className="champagne-button full-button" onClick={() => setCheckout(true)}>立即尊享 · 生成礼函 <ArrowRight size={17} /></button><span className="microcopy">本地演示流程，无实际付款</span></div>}</motion.aside></div>}</AnimatePresence>
    <AnimatePresence>{receipt && <Modal close={() => setReceipt(null)} title="奢宠订购电子礼函"><div className="receipt"><div className="receipt-monogram">HR</div><span className="eyebrow">A PERSONAL LETTER, JUST FOR YOU</span><h2>心意，已被珍藏。</h2><p>致 {receipt.name}，<br />愿每一个认真照顾自己的夜晚，<br />都成为与时间温柔相处的片刻。</p><div className="receipt-number"><span className="mono">CONCIERGE REFERENCE</span><b className="mono">{receipt.id}</b><button className="text-link" onClick={async () => { try { await navigator.clipboard.writeText(receipt.id); notify('礼宾编码已复制') } catch { notify(`请手动复制编码：${receipt.id}`) } }}><Copy size={13} />复制编码</button></div><div className="receipt-items">{receipt.items.map((item, i) => <div key={i}><span>{item.product.name} · {item.product.size} × {item.qty}{item.engraving && <small>铭文：{item.engraving}</small>}</span><b className="mono">{money(item.product.price * item.qty)}</b></div>)}{receipt.gift && <p>设计礼遇：5ml 体验装 + 丝绒礼盒 + 专递服务</p>}</div><div className="receipt-total"><span>演示合计</span><b className="mono">{money(receipt.total)}</b></div><p className="microcopy">此为本地演示电子礼函，不是品牌订单。没有实际扣款、预订、通知商家或发货。</p><button className="champagne-button full-button" onClick={() => setReceipt(null)}>继续探索 <Arrow /></button></div></Modal>}</AnimatePresence>
    <AnimatePresence>{info && <Modal close={() => setInfo(false)} title="资料与设计说明"><div className="ingredient-note"><span className="eyebrow">ABOUT THIS DESIGN STUDY</span><h2>关于这份设计</h2><p>本页面为独立交互设计概念，不是赫莲娜官网，不代表品牌背书。所有商标归其权利人所有。</p><p>50% 指原料溶液添加量；+22%、+37%、+11% 来自品牌页面标明的 2 个月临床评分，不是 28 天结果。配方可视化不代表实测渗透或医理结论。</p><p>护理搭配是预设规则演示，非医疗处方。所有参考价格、赠礼、刻字和结算流程均为设计演示；收件信息仅在当前页面内存中使用，不传给商家。</p><p>摄影来自 Unsplash / Pexels，均已本地下载。照片为独立造型与生活方式参考，不冒充品牌产品实拍、诊所实景或功效前后对照。</p><a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">品牌资料原始页面 <Arrow /></a><a className="text-link" href={media('manifest.json')} target="_blank" rel="noreferrer">摄影与字体来源清单 <Arrow /></a></div></Modal>}</AnimatePresence>
  </>
}

export default App
