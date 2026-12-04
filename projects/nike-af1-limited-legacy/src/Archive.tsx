import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SHOES } from './data'
import { asset } from './types'
import type { Shoe } from './types'
import './archive.css'

type ArchiveProps = {
  onCollect: (shoe: Shoe) => void
  onRaffle: (shoe: Shoe) => void
}

const CATEGORIES = { classic: '经典常青', collab: '联名企划', special: '特别版本' }
const COLORS = { white: '白色', blue: '蓝色', black: '黑色', orange: '橙色', multi: '多色' }
const DEMO_TREND = [
  { month: '01', value: 32 }, { month: '02', value: 39 },
  { month: '03', value: 35 }, { month: '04', value: 48 },
  { month: '05', value: 44 }, { month: '06', value: 61 },
  { month: '07', value: 56 }, { month: '08', value: 69 },
  { month: '09', value: 62 }, { month: '10', value: 77 },
  { month: '11', value: 71 }, { month: '12', value: 84 },
]

function CultureTrend() {
  const [period, setPeriod] = useState<'6M' | '1Y'>('6M')
  const [activeIndex, setActiveIndex] = useState(5)
  const descriptionId = useId()
  const points = period === '6M' ? DEMO_TREND.slice(6) : DEMO_TREND
  const active = points[activeIndex]
  const x = (index: number) => 18 + index * 924 / (points.length - 1)
  const y = (value: number) => 218 - value * 1.98
  const coordinates = points.map((point, index) => `${x(index)},${y(point.value)}`).join(' ')

  return (
    <section className="arc-trend" aria-labelledby={`${descriptionId}-title`}>
      <div className="arc-trend-heading">
        <div>
          <p className="arc-eyebrow">CULTURE, IN MOTION</p>
          <h3 id={`${descriptionId}-title`}>文化关注曲线</h3>
          <p className="arc-demo-label">交互示意 / 非实时市场指数</p>
        </div>
        <div className="arc-period" role="group" aria-label="演示时间窗口">
          {(['6M', '1Y'] as const).map((range) => (
            <button key={range} type="button" aria-pressed={period === range}
              onClick={() => { setPeriod(range); setActiveIndex(range === '6M' ? 5 : 11) }}>
              {range}
            </button>
          ))}
        </div>
      </div>
      <div className="arc-trend-readout">
        <span>2025.{active.month} <span className="arc-muted">/ 固定演示月份</span></span>
        <output aria-live="polite" aria-atomic="true"><strong>{active.value}</strong> 示意指数</output>
      </div>
      <div className="arc-chart" aria-describedby={descriptionId}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const position = ((event.clientX - rect.left) / rect.width * 960 - 18) / 924
          setActiveIndex(Math.max(0, Math.min(points.length - 1, Math.round(position * (points.length - 1)))))
        }}
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const position = ((event.clientX - rect.left) / rect.width * 960 - 18) / 924
          setActiveIndex(Math.max(0, Math.min(points.length - 1, Math.round(position * (points.length - 1)))))
        }}>
        <svg viewBox="0 0 960 240" preserveAspectRatio="none" role="img"
          aria-label={`固定演示组 AF1-DEMO-01，${period === '6M' ? '2025年07月至12月' : '2025年01月至12月'}文化关注示意折线，无真实市场数据`}>
          {[20, 119, 218].map((line) => <line key={line} x1="0" y1={line} x2="960" y2={line} className="arc-chart-grid" />)}
          <polygon points={`18,218 ${coordinates} 942,218`} className="arc-chart-area" />
          <polyline points={coordinates} className="arc-chart-line" vectorEffect="non-scaling-stroke" />
          <line x1={x(activeIndex)} y1="20" x2={x(activeIndex)} y2="218" className="arc-chart-guide" />
          {points.map((point, index) => <circle key={point.month} cx={x(index)} cy={y(point.value)} r="3" className="arc-chart-dot" />)}
          <circle cx={x(activeIndex)} cy={y(active.value)} r="6" className="arc-chart-active" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="arc-chart-axis arc-chart-axis-top" aria-hidden="true">100</span>
        <span className="arc-chart-axis arc-chart-axis-bottom" aria-hidden="true">0</span>
        <span className="arc-chart-tooltip" aria-hidden="true" style={{
          left: `clamp(52px, ${x(activeIndex) / 9.6}%, calc(100% - 52px))`,
          top: `${y(active.value) / 2.4}%`,
        }}>{active.month}月 · {active.value}</span>
      </div>
      <div className="arc-chart-months" role="group" aria-label="选择演示月份">
        {points.map((point, index) => (
          <button type="button" key={point.month} aria-pressed={index === activeIndex}
            aria-label={`2025年${point.month}月，示意指数${point.value}`}
            onClick={() => setActiveIndex(index)}>{point.month}<span className="arc-month-suffix">月</span></button>
        ))}
      </div>
      <p id={descriptionId} className="arc-trend-footnote">固定演示组 AF1-DEMO-01 · 2025 年虚构样本。仅演示交互，不代表真实关注量、成交量或价格。悬停、轻触或选择月份查看。</p>
    </section>
  )
}

function ShoeDetails({ shoe, onClose, onCollect, onRaffle }: ArchiveProps & { shoe: Shoe; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const storyId = useId()

  useEffect(() => {
    const dialog = dialogRef.current!
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], select:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
    )).filter((element) => element.getClientRects().length > 0)
    const focusFirst = () => (focusable()[0] ?? dialog).focus()
    document.body.style.overflow = 'hidden'
    focusFirst()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }
      if (event.key !== 'Tab') return
      const elements = focusable()
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (!first) { event.preventDefault(); dialog.focus(); return }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
        event.preventDefault()
        first.focus()
      }
    }
    const handleFocus = (event: FocusEvent) => {
      if (!dialog.contains(event.target as Node)) focusFirst()
    }
    document.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('focusin', handleFocus)
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('focusin', handleFocus)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [onClose])

  return createPortal(
    <div className="arc-overlay" data-lenis-prevent onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="arc-modal" ref={dialogRef} role="dialog" aria-modal="true"
        aria-labelledby={titleId} aria-describedby={storyId} tabIndex={-1}>
        <button className="arc-close" type="button" onClick={onClose} aria-label="关闭鞋款详情">×</button>
        <div className="arc-modal-photo">
          <span className="arc-photo-caption">AF1 / OBJECT OF CULTURE</span>
          <img src={asset(shoe.image)} alt={`${shoe.short}，鞋款摄影`} width="1200" height="900" />
          <span className="arc-photo-sku">{shoe.sku}</span>
        </div>
        <div className="arc-modal-content">
          <p className="arc-eyebrow">{CATEGORIES[shoe.category]} / {shoe.year === 0 ? '现行款' : shoe.year}</p>
          <h2 id={titleId}>{shoe.short}</h2>
          <p className="arc-modal-name">{shoe.name}</p>
          <p className="arc-modal-story" id={storyId}>{shoe.story}</p>
          <dl className="arc-specs">
            <div><dt>SKU / 款号</dt><dd>{shoe.sku}</dd></div>
            <div><dt>年份</dt><dd>{shoe.year === 0 ? '现行款 · 不标首发年' : shoe.year}</dd></div>
            <div><dt>参考价</dt><dd>{shoe.price}</dd></div>
            <div><dt>发行总量</dt><dd>未公开发行总量</dd></div>
          </dl>
          <a className="arc-source" href={shoe.source} target="_blank" rel="noopener noreferrer">
            {shoe.source.endsWith('/launch') ? 'Nike 官方发售入口（非单款档案）' : '查看 Nike 官方来源'}<span aria-hidden="true">↗</span>
          </a>
          <div className="arc-modal-actions">
            <button className="arc-action arc-action-primary" type="button" onClick={() => { onClose(); onCollect(shoe) }}>加入鞋盒 <span aria-hidden="true">＋</span></button>
            <button className="arc-action arc-action-secondary" type="button" onClick={() => { onClose(); onRaffle(shoe) }}>去体验抽签 <span aria-hidden="true">↗</span></button>
          </div>
          <p className="arc-modal-note">鞋盒与抽签为概念体验，非官方销售。参考价不代表当前售价；未核实的价格保持未核实。</p>
        </div>
      </div>
    </div>, document.body,
  )
}

export default function Archive({ onCollect, onRaffle }: ArchiveProps) {
  const [year, setYear] = useState('all')
  const [category, setCategory] = useState('all')
  const [color, setColor] = useState('all')
  const [selected, setSelected] = useState<Shoe | null>(null)
  const id = useId()
  const closeDetails = useCallback(() => setSelected(null), [])
  const hasFilters = year !== 'all' || category !== 'all' || color !== 'all'
  const clearFilters = () => { setYear('all'); setCategory('all'); setColor('all') }
  const visibleShoes = SHOES.filter((shoe) => (
    (year === 'all' || (year === 'current' && shoe.year === 0)
      || (year === '2017-2019' && shoe.year >= 2017 && shoe.year <= 2019)
      || (year === '2020+' && shoe.year >= 2020))
    && (category === 'all' || shoe.category === category)
    && (color === 'all' || shoe.color === color)
  ))

  return (
    <section id="archive" className="arc-archive" aria-labelledby={`${id}-title`}>
      <div className="arc-container">
        <header className="arc-header">
          <div className="arc-header-top"><span>AIR FORCE 1 / CULTURAL ARCHIVE</span><span>THE COLLECTION · 06 OBJECTS</span></div>
          <h2 className="arc-title" id={`${id}-title`}>THE ARCHIVE<span className="arc-title-period">.</span></h2>
          <div className="arc-intro"><h3>经典入档。</h3><p>有些鞋，穿过一个时代。<br />从日常经典到联名创作，让故事回到鞋本身。</p><span className="arc-intro-mark" aria-hidden="true">AF1<br />FILE / 06</span></div>
        </header>

        <div className="arc-filter-bar" role="group" aria-label="档案交集筛选">
          <div className="arc-filter"><label htmlFor={`${id}-year`}>年份 / YEAR</label><select id={`${id}-year`} value={year} onChange={(event) => setYear(event.target.value)}><option value="all">全部年份</option><option value="2017-2019">2017–2019</option><option value="2020+">2020 年及以后</option><option value="current">现行款</option></select></div>
          <div className="arc-filter"><label htmlFor={`${id}-category`}>类别 / TYPE</label><select id={`${id}-category`} value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">全部类别</option>{Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label} / {value}</option>)}</select></div>
          <div className="arc-filter"><label htmlFor={`${id}-color`}>色彩 / COLOR</label><select id={`${id}-color`} value={color} onChange={(event) => setColor(event.target.value)}><option value="all">全部色彩</option>{Object.entries(COLORS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
          <div className="arc-filter-summary"><span role="status" aria-live="polite">显示 <strong>{String(visibleShoes.length).padStart(2, '0')}</strong> / {String(SHOES.length).padStart(2, '0')}</span><button type="button" className="arc-reset" disabled={!hasFilters} onClick={clearFilters}>清空筛选 <span aria-hidden="true">↺</span></button></div>
        </div>

        {visibleShoes.length > 0 ? <div className="arc-grid">
          {visibleShoes.map((shoe) => (
            <article className="arc-card" key={shoe.id}>
              <button type="button" className="arc-card-open" onClick={() => setSelected(shoe)} aria-label={`查看${shoe.short}详情`}>
                <div className="arc-card-photo"><div className="arc-card-stamps"><span>{shoe.year === 0 ? 'CURRENT / 现行款' : shoe.year}</span><span>{CATEGORIES[shoe.category]}</span></div><img src={asset(shoe.image)} alt={shoe.short} loading="lazy" decoding="async" width="1200" height="900" /><span className="arc-card-view">探索档案 <span aria-hidden="true">↗</span></span></div>
                <div className="arc-card-copy"><p className="arc-card-subtitle">{shoe.subtitle}</p><h3>{shoe.short}</h3><p className="arc-card-name">{shoe.name}</p><dl className="arc-card-specs"><div><dt>SKU</dt><dd>{shoe.sku}</dd></div><div><dt>参考价</dt><dd>{shoe.price}</dd></div></dl></div>
              </button>
              <div className="arc-card-footer"><span>未公开发行总量</span><button type="button" className="arc-collect" aria-label={`收藏${shoe.short}`} onClick={() => onCollect(shoe)}>收藏 <span aria-hidden="true">＋</span></button></div>
            </article>
          ))}
        </div> : <div className="arc-empty" role="status"><span className="arc-empty-number" aria-hidden="true">00</span><h3>这一格，暂时留白。</h3><p>没有同时符合这些条件的鞋款。</p><button type="button" className="arc-action arc-action-primary" onClick={clearFilters}>清空筛选，查看全部 <span aria-hidden="true">↗</span></button></div>}
        <p className="arc-price-note">档案参考价按现有资料展示，非当前市场报价。未核实价格不作推算；具体商品信息以对应官方页面为准。</p>
        <CultureTrend />
        <footer className="arc-bottom"><span>BUILT FOR THE COURT. KEPT BY THE CULTURE.</span><span>非官方文化档案概念作品</span></footer>
      </div>
      {selected && <ShoeDetails shoe={selected} onClose={closeDetails} onCollect={onCollect} onRaffle={onRaffle} />}
    </section>
  )
}
