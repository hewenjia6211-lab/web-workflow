import { useEffect,useLayoutEffect,useMemo,useRef,useState } from 'react'
import { AnimatePresence,motion,useReducedMotion } from 'framer-motion'
import { ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Check,ChevronRight,Copy,Globe,Menu,ShoppingBag,Ticket,Trash2,X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import ShoeCard from './ShoeCard'
import Anatomy from './Anatomy'
import Archive from './Archive'
import { HERO_SHOES,ALL_SHOES,SIZES,TIMELINE,US_MEN,US_WOMEN } from './data'
import { asset } from './types'
import type { Shoe } from './types'
gsap.registerPlugin(ScrollTrigger)
type BoxRecord={shoeId:string;size:number;code?:string}
type Receipt={shoe:Shoe;size:number;us:string;gender:'men'|'women';code:string;nickname:string}
const STORE='af1-legacy-shoebox-v1'
function loadBox():BoxRecord[]{try{const value=JSON.parse(localStorage.getItem(STORE)||'[]');return Array.isArray(value)?value.filter(x=>ALL_SHOES.some(s=>s.id===x.shoeId)&&SIZES.includes(x.size)):[]}catch{return []}}
function nextSession(){const d=new Date();d.setHours(20,0,0,0);let days=(5-d.getDay()+7)%7;if(days===0&&d.getTime()<=Date.now())days=7;d.setDate(d.getDate()+days);return d}

export default function App(){
  const reduced=useReducedMotion()
  const root=useRef<HTMLDivElement>(null)
  const heroRef=useRef<HTMLElement>(null)
  const stripRef=useRef<HTMLDivElement>(null)
  const historyRef=useRef<HTMLElement>(null)
  const lenisRef=useRef<Lenis|null>(null)
  const modalRef=useRef<HTMLDivElement>(null)
  const raffleTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
  const [selected,setSelected]=useState<Shoe>(HERO_SHOES[0])
  const [raffleShoe,setRaffleShoe]=useState<Shoe>(HERO_SHOES[0])
  const [navOpen,setNavOpen]=useState(false)
  const [box,setBox]=useState<BoxRecord[]>(loadBox)
  const [boxOpen,setBoxOpen]=useState(false)
  const [infoOpen,setInfoOpen]=useState(false)
  const [receipt,setReceipt]=useState<Receipt|null>(null)
  const [size,setSize]=useState<number|null>(null)
  const [gender,setGender]=useState<'men'|'women'>('men')
  const [nickname,setNickname]=useState('')
  const [agreed,setAgreed]=useState(false)
  const [busy,setBusy]=useState(false)
  const [formError,setFormError]=useState('')
  const [toast,setToast]=useState('')
  const [savedError,setSavedError]=useState(false)
  const [now,setNow]=useState(Date.now())
  const deadline=useMemo(nextSession,[])
  const modal=boxOpen||infoOpen||receipt!==null
  const remaining=Math.max(0,Math.floor((deadline.getTime()-now)/1000))
  const counter=[Math.floor(remaining/86400),Math.floor(remaining%86400/3600),Math.floor(remaining%3600/60),remaining%60].map(n=>String(n).padStart(2,'0'))
  useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id)},[])
  useEffect(()=>{try{localStorage.setItem(STORE,JSON.stringify(box))}catch{setSavedError(true)}},[box])
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(id)},[toast])
  useEffect(()=>()=>{if(raffleTimer.current)clearTimeout(raffleTimer.current)},[])

  useLayoutEffect(()=>{
    const lenis=new Lenis({duration:1.15,smoothWheel:!reduced,anchors:true})
    lenisRef.current=lenis
    lenis.on('scroll',ScrollTrigger.update)
    const ticker=(time:number)=>lenis.raf(time*1000)
    gsap.ticker.add(ticker);gsap.ticker.lagSmoothing(0)
    const ctx=gsap.context(()=>{
      if(!reduced){
        gsap.fromTo('.hero-heading span',{yPercent:105},{yPercent:0,duration:1,ease:'power4.out',stagger:.08})
        gsap.to('.hero-watermark',{y:110,ease:'none',scrollTrigger:{trigger:heroRef.current,start:'top top',end:'bottom top',scrub:1}})
        gsap.to('.hero-shoe-stage',{y:75,rotate:-3,ease:'none',scrollTrigger:{trigger:heroRef.current,start:'top top',end:'bottom top',scrub:1}})
      }
      const media=gsap.matchMedia()
      media.add('(min-width: 701px)',()=>{
        const strip=stripRef.current!
        gsap.to(strip,{x:()=>-(strip.scrollWidth-historyRef.current!.clientWidth),ease:'none',scrollTrigger:{trigger:historyRef.current,pin:true,scrub:reduced?true:.75,start:'top top',end:()=>`+=${strip.scrollWidth-historyRef.current!.clientWidth}`,invalidateOnRefresh:true}})
      })
    },root)
    const refresh=()=>ScrollTrigger.refresh()
    document.fonts.ready.then(refresh)
    window.addEventListener('load',refresh)
    return()=>{window.removeEventListener('load',refresh);ctx.revert();gsap.ticker.remove(ticker);lenis.destroy();lenisRef.current=null}
  },[reduced])

  useEffect(()=>{
    if(!modal)return
    const previous=document.activeElement as HTMLElement|null
    const old=document.body.style.overflow
    document.body.style.overflow='hidden';lenisRef.current?.stop()
    const id=setTimeout(()=>modalRef.current?.querySelector<HTMLElement>('button,a,input,[tabindex="0"]')?.focus(),50)
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){setBoxOpen(false);setInfoOpen(false);setReceipt(null)}
      if(e.key==='Tab'){
        const list=modalRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,select,[tabindex="0"]')
        if(!list?.length)return
        if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[list.length-1].focus()}
        else if(!e.shiftKey&&document.activeElement===list[list.length-1]){e.preventDefault();list[0].focus()}
      }
    }
    window.addEventListener('keydown',key)
    return()=>{clearTimeout(id);document.body.style.overflow=old;lenisRef.current?.start();window.removeEventListener('keydown',key);previous?.focus()}
  },[modal])

  function goRaffle(shoe:Shoe){setRaffleShoe(shoe);setNavOpen(false);document.getElementById('raffle')?.scrollIntoView({behavior:reduced?'instant':'smooth'})}
  function collect(shoe:Shoe,chosenSize=size||42,code?:string){
    setBox(items=>{if(items.some(i=>i.shoeId===shoe.id&&i.size===chosenSize))return items.map(i=>i.shoeId===shoe.id&&i.size===chosenSize&&code?{...i,code}:i);return [...items,{shoeId:shoe.id,size:chosenSize,code}]})
    setToast(`${shoe.short} · EU ${chosenSize} 已加入本地鞋盒`)
  }
  function enterDraw(e:React.FormEvent){
    e.preventDefault()
    if(!size){setFormError('先选一个适合你的尺码。');return}
    if(!nickname.trim()){setFormError('写下你的收藏昵称。');return}
    if(!agreed){setFormError('请确认这是免费模拟体验。');return}
    setFormError('');setBusy(true)
    const chosenSize=size,shoe=raffleShoe,person=nickname.trim(),g=gender
    raffleTimer.current=setTimeout(()=>{
      const code=`AF1-82-${crypto.getRandomValues(new Uint32Array(2)).join('').slice(0,12)}`
      const us=(g==='men'?US_MEN:US_WOMEN)[SIZES.indexOf(chosenSize)]
      setReceipt({shoe,size:chosenSize,us,gender:g,code,nickname:person});setBusy(false);collect(shoe,chosenSize,code)
    },1500)
  }
  async function copyReceipt(){if(!receipt)return;const text=`THE LEGACY OF '82 / 非官方模拟收藏凭证\n${receipt.code}\n${receipt.shoe.name}\n${receipt.shoe.sku} / EU ${receipt.size} / US ${receipt.us}\n仅供本地互动体验，无付款、无官方中签、无发货。`;try{await navigator.clipboard.writeText(text);setToast('已复制模拟鞋盒凭证')}catch{setToast('浏览器未开放剪贴板，请手动复制凭证编号')}}

  return <div ref={root}>
    <div className="drop-bar"><span><span className="status-square"/> '82 ARCHIVE DROP <b>体验场次</b></span><span className="drop-counter">距周五 20:00 <b>{counter.join(' : ')}</b><small>本机时区 / 非官方发售</small></span><button onClick={()=>setInfoOpen(true)}>文化概念站 <ArrowUpRight size={12}/></button></div>
    <header className="site-nav"><a className="wordmark" href="#home" aria-label="AF1档案首页">AF<span>1</span><small>THE LEGACY OF '82</small></a><nav className={navOpen?'main-nav open':'main-nav'} aria-label="主导航">{[['history','1982 传奇'],['archive','限量档案馆'],['anatomy','气垫解剖'],['home','球场配色'],['raffle','抽签体验']].map(([id,label])=><a key={label} href={`#${id}`} onClick={()=>setNavOpen(false)}>{label}</a>)}</nav><div className="nav-end"><button className="shoebox-button" onClick={()=>setBoxOpen(true)}><ShoppingBag size={18}/><span>我的鞋盒</span><b>{box.length}</b></button><button className="nav-menu" onClick={()=>setNavOpen(v=>!v)} aria-expanded={navOpen} aria-label={navOpen?'关闭菜单':'打开菜单'}>{navOpen?<X/>:<Menu/>}</button></div></header>

    <main>
      <section ref={heroRef} className="hero" id="home" style={{'--energy':selected.accent} as React.CSSProperties}>
        <div className="hero-topline"><span>BORN IN BASKETBALL. RAISED BY THE STREETS.</span><span>EST. 1982 <span className="tiny-cross">+</span> STILL ICONIC.</span></div>
        <div className="hero-heading"><span>AIR FORCE 1</span></div>
        <div className="hero-watermark" aria-hidden="true">1982</div>
        <div className="energy-line line-one"/><div className="energy-line line-two"/><div className="court-arc" aria-hidden="true"/>
        <div className="hero-left-caption"><span className="orange-label">THE LEGACY OF '82</span><h1>生于球场。<br/>不止球场。</h1><p>四十余年，从硬木地板到城市街角。<br/>经典不被定义，传奇由你续写。</p><a className="text-link" href="#history">进入传奇档案 <ArrowDown size={15}/></a></div>
        <div className="hero-shoe-stage"><AnimatePresence mode="wait"><motion.img className="hero-shoe" key={selected.id} src={asset(selected.image)} alt={`${selected.name} 真实球鞋摄影`} width="1800" height="1200" initial={{opacity:0,x:60,rotate:-5}} animate={{opacity:1,x:0,rotate:0}} exit={{opacity:0,x:-50,rotate:3}} transition={{duration:reduced?0:.35,ease:[.22,1,.36,1]}} onLoad={()=>ScrollTrigger.refresh()}/></AnimatePresence></div>
        <div className="hero-edition"><span>SELECTED ARCHIVE</span><b>{selected.sku}</b><small>{selected.year||'CONTINUING CLASSIC'}</small><span className="edition-rule"/><span>{selected.category==='classic'?'日常经典 / 非限量':'历史发售档案'}</span></div>
        <div className="hero-bottom"><div className="hero-selected"><span>{selected.subtitle}</span><h3>{selected.short}</h3><p>{selected.price}</p><button className="primary-button" onClick={()=>goRaffle(selected)}>进入抽签体验 <ArrowUpRight size={17}/></button></div><div className="shoe-selector" role="group" aria-label="首屏鞋款">{HERO_SHOES.map(shoe=><ShoeCard key={shoe.id} shoe={shoe} selected={selected.id===shoe.id} onSelect={setSelected}/>)}</div></div>
        <div className="hero-bottomline"><span>NO HYPE REQUIRED. JUST HERITAGE.</span><span>4 COLOURWAYS / ONE UNMISTAKABLE SILHOUETTE</span></div>
      </section>
      <div className="culture-ticker" aria-hidden="true"><div>{Array.from({length:4},(_,i)=><span key={i}>FROM THE COURT TO THE CULTURE <i>✳</i> 不是潮流，是传奇 <i>✳</i> AIR FORCE ONE <i>✳</i></span>)}</div></div>

      <section className="history" id="history" ref={historyRef}><div className="history-heading"><div><span className="kicker">AN ICON ISN'T BUILT OVERNIGHT.</span><h2>一双鞋。<br/>一整部街头史。</h2></div><div><p>向下滚动，向历史深处走。</p><span>1982 <span className="history-rule"/> 2026 <ArrowRight size={16}/></span></div></div><div className="history-track" ref={stripRef}>{TIMELINE.map((era,i)=><article className={`era era-${i}`} key={era.year}><div className="era-copy"><div className="era-date">{era.year}<span>0{i+1} / 05</span></div><span className="kicker">{era.label}</span><h3>{era.title}</h3><p>{era.body}</p><div className="era-foot">{era.foot}</div></div><div className={`era-image ${era.type}`}><img src={asset(era.image)} alt={era.type==='photo'?'街头篮球场实景，作为文化氛围摄影':'Air Force 1 真实产品图，作为章节配图，不冒充历史原版'} loading="lazy" width="1200" height="900"/>{era.type==='photo'&&<span>COURT CULTURE / 当代氛围摄影</span>}</div></article>)}</div><div className="history-bottom"><span>THE STORY DOESN'T END. IT GETS WORN.</span><button onClick={()=>setInfoOpen(true)}>查看史料说明 <ArrowUpRight size={13}/></button></div></section>

      <Anatomy/>
      <section className="court-interlude"><img src={asset('court.jpg')} alt="真实街头篮球场摄影" loading="lazy" width="1800" height="1100"/><div className="court-interlude-content"><span>FOR THE ONES WHO MAKE IT THEIR OWN.</span><h2>你的街头。<br/>你的主场。</h2><a href="#archive" className="light-button">探索限量档案 <ArrowUpRight size={17}/></a></div><div className="interlude-footer"><span>GAME CHANGES. THE ICON REMAINS.</span><span>AF1 / CULTURE IN MOTION</span></div></section>
      <Archive onCollect={shoe=>collect(shoe)} onRaffle={goRaffle}/>

      <section className="raffle section-pad" id="raffle"><div className="raffle-intro"><span className="kicker">YOUR NEXT CHAPTER STARTS HERE.</span><h2>别只看传奇。<br/>成为下一章。</h2><p>选一双，选一个属于你的尺码。<br/>体验一次 SNKRS 风格的开盒瞬间。</p><span className="demo-label"><Ticket size={14}/>免费模拟 / 非官方抽签 / 不付款不发货</span><div className="raffle-poster"><span className="raffle-poster-type">GOT<br/>NEXT.</span><AnimatePresence mode="wait"><motion.img key={raffleShoe.id} src={asset(raffleShoe.image)} alt={raffleShoe.name} width="900" height="750" initial={{opacity:0,rotate:-8}} animate={{opacity:1,rotate:-13}} exit={{opacity:0}} transition={{duration:.25}}/></AnimatePresence><span>{raffleShoe.sku} / NO LIMITS ON CULTURE.</span></div></div>
        <form className="raffle-form" onSubmit={enterDraw} aria-label="模拟抽签登记"><div className="form-title"><span>THE '82 ARCHIVE DRAW</span><b>体验登记</b></div><label className="field-label" htmlFor="shoe-select">心仪档案</label><div className="select-wrap"><select id="shoe-select" value={raffleShoe.id} disabled={busy} onChange={e=>setRaffleShoe(ALL_SHOES.find(s=>s.id===e.target.value)!)}>{ALL_SHOES.map(s=><option key={s.id} value={s.id}>{s.short} / {s.sku}</option>)}</select><ChevronRight size={17}/></div><div className="size-heading"><label className="field-label">选择尺码 <span>EU / US</span></label><div role="group" aria-label="美码换算"><button type="button" disabled={busy} className={gender==='men'?'active':''} onClick={()=>setGender('men')}>男码</button><button type="button" disabled={busy} className={gender==='women'?'active':''} onClick={()=>setGender('women')}>女码</button></div></div><div className="size-grid" role="group" aria-label="鞋码选择">{SIZES.map((n,i)=><button type="button" key={n} aria-pressed={size===n} aria-label={`EU ${n} / US ${gender==='men'?US_MEN[i]:US_WOMEN[i]}`} disabled={busy} className={size===n?'selected':''} onClick={()=>{setSize(n);setFormError('')}}><b>{n}</b><small>US {gender==='men'?US_MEN[i]:US_WOMEN[i]}</small></button>)}</div><p className="size-note">尺码依 Nike 成人尺码表换算；本演示不连接库存，不伪造「黄金码紧缺」。</p><label className="field-label" htmlFor="nickname">收藏昵称</label><input id="nickname" value={nickname} maxLength={24} onChange={e=>setNickname(e.target.value)} disabled={busy} autoComplete="off" placeholder="写下你的街头名字"/><label className="agreement"><input type="checkbox" checked={agreed} disabled={busy} onChange={e=>setAgreed(e.target.checked)}/><span>我了解：这是免费概念演示，结果不代表官方中签，不产生购买或发货。</span></label>{formError&&<p className="form-error" role="alert">{formError}</p>}<button type="submit" className={`raffle-submit ${busy?'is-loading':''}`} disabled={busy}>{busy?<><span className="loading-spinner"/>正在生成模拟鞋盒…</>:<>参与免费抽签体验 <ArrowRight size={18}/></>}</button>{busy&&<div className="queue-progress" role="progressbar" aria-label="模拟登记进度"><span/></div>}<p className="form-foot">没有真实排队、支付或个人信息上传。昵称不保存。</p></form>
      </section>
    </main>
    <footer className="footer section-pad"><div className="footer-top"><a href="#home" className="footer-wordmark">AF1<span>1982 — FOREVER.</span></a><p>从一双鞋开始，<br/>把经典穿成自己的故事。</p><a href="#home" className="back-top">BACK TO THE TOP <ArrowUpRight size={16}/></a></div><div className="footer-bottom"><span>THE LEGACY OF '82 / INDEPENDENT CULTURE CONCEPT</span><button onClick={()=>setInfoOpen(true)}>非官方概念 · 史料与素材说明</button><span><Globe size={12}/> CHINA / 中文</span></div></footer>

    <AnimatePresence>{toast&&<motion.div className="toast" role="status" initial={{y:-15,opacity:0}} animate={{y:0,opacity:1}} exit={{opacity:0}}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
    <AnimatePresence>{modal&&<motion.div className={`modal-overlay ${receipt?'receipt-overlay':''}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} data-lenis-prevent onClick={e=>{if(e.target===e.currentTarget){setBoxOpen(false);setInfoOpen(false);setReceipt(null)}}}><motion.div className={`dialog ${receipt?'success-dialog':''}`} ref={modalRef} role="dialog" aria-modal="true" aria-label={receipt?'模拟中签凭证':boxOpen?'我的鞋盒':'文化站说明'} initial={{y:25,opacity:0}} animate={{y:0,opacity:1}} exit={{y:15,opacity:0}}><button className="dialog-close" onClick={()=>{setReceipt(null);setBoxOpen(false);setInfoOpen(false)}} aria-label="关闭弹窗"><X size={22}/></button>
      {receipt?<div className="success-content"><div className="receipt-top"><span>THE '82 ARCHIVE / DEMO EXPERIENCE</span><span>NO PAYMENT. JUST CULTURE.</span></div><motion.h2 initial={{scale:.75,rotate:-4}} animate={{scale:1,rotate:0}} transition={{type:'spring',damping:18}}>GOT 'EM!</motion.h2><span className="success-subtitle">{receipt.nickname}，模拟收藏成功。</span><img src={asset(receipt.shoe.image)} alt={receipt.shoe.name} width="1000" height="700"/><div className="receipt-details"><div><span>ARCHIVE</span><b>{receipt.shoe.short}</b><small>{receipt.shoe.sku}</small></div><div><span>YOUR SIZE</span><b>EU {receipt.size}</b><small>US {receipt.us} / {receipt.gender==='men'?'男码':'女码'}</small></div><div><span>BOX CODE</span><b className="receipt-code">{receipt.code}</b><small>本地模拟收藏凭证 / 非官方认证</small></div></div><p>已加入你的本地鞋盒。此结果仅为页面互动演示，<br/>不代表 Nike 官方中签、商品所有权或真实订单。</p><div className="receipt-actions"><button onClick={copyReceipt}><Copy size={15}/>复制凭证</button><button onClick={()=>{setReceipt(null);setBoxOpen(true)}}>查看我的鞋盒 <ShoppingBag size={15}/></button></div></div>:boxOpen?<div className="shoebox-content"><span className="kicker">YOUR PERSONAL ARCHIVE</span><h2>我的鞋盒 <small>{box.length}</small></h2><p>收藏款式与尺码对照，不是购物订单。</p>{box.length?<><div className="box-table"><div className="box-table-head"><span>档案 / 编号</span><span>年份</span><span>尺码</span><span>操作</span></div>{box.map((item,i)=>{const shoe=ALL_SHOES.find(s=>s.id===item.shoeId)!;return <div className="box-row" key={`${item.shoeId}-${item.size}`}><div><img src={asset(shoe.image)} alt={shoe.short} width="180" height="130"/><div><b>{shoe.short}</b><small>{shoe.sku}</small><span>{shoe.price}</span>{item.code&&<em>已生成模拟凭证</em>}</div></div><span>{shoe.year||'现行款'}</span><span>EU {item.size}</span><button aria-label={`移除${shoe.short} EU ${item.size}`} onClick={()=>setBox(b=>b.filter((_,j)=>j!==i))}><Trash2 size={16}/></button></div>})}</div><button className="primary-button" onClick={()=>setBoxOpen(false)}>继续探索档案 <ArrowLeft size={15}/></button></>:<div className="empty-shoebox"><ShoppingBag size={44}/><h3>下一双经典，等你入藏。</h3><button className="primary-button" onClick={()=>{setBoxOpen(false);document.getElementById('archive')?.scrollIntoView({behavior:'smooth'})}}>去档案馆看看</button></div>}<p className="storage-note">{savedError?'浏览器未允许本地保存，刷新后记录可能丢失。':'鞋盒保存在当前浏览器，刷新后可继续查看。'}</p></div>:<div className="info-content"><span className="kicker">CULTURE FIRST. FACTS MATTER.</span><h2>关于这份档案。</h2><h3>独立文化概念，不是官方商店</h3><p>本页面为 Air Force 1 文化研究与前端互动展示。Nike、Air Force 1、SNKRS 与联名品牌权利属于相应权利人。没有品牌授权、实时库存、支付、真实抽签或官方收藏证书。倒计时对应每周五本机时区 20:00 的演示场次。</p><h3>让故事回到准确的位置</h3><p>Color of the Month 的复兴与巴尔的摩零售商有关；哈林的 Uptowns 文化是另一段重要故事。Travis Scott AF1 采用可替换 Swoosh 等细节，不套用其 Jordan 1「倒钩」说法。2026 是当前观察时点，不虚构未来发售。</p><h3>商品档案与价格</h3><p>历史发售价注明币种和参考性质，未核实的价格直接标明。没有编造限量数量、市场行情或稀缺库存；档案馆的关注曲线为交互示意数据，不能用于交易判断。</p><h3>史料与尺寸来源</h3><ul><li><a href="https://www.nike.com/a/history-of-air-force-1" target="_blank" rel="noreferrer">Nike · Air Force 1 历史</a></li><li><a href="https://about.nike.com/en/impact/initiatives/department-of-nike-archives" target="_blank" rel="noreferrer">Nike · Department of Nike Archives</a></li><li><a href="https://www.nike.com/size-fit/mens-footwear" target="_blank" rel="noreferrer">Nike · 成人男鞋尺码表</a></li><li><a href="https://github.com/omunite215/Project_NikeLandingPage" target="_blank" rel="noreferrer">MIT 开源换款交互参考</a></li></ul><p>全部商品视觉使用本地真实图源，没有代码绘制球鞋；来源记录在项目 ASSETS.json。图片可公开访问不等于授予商用再发布权。要正式公开商用，请按素材来源取得相应使用许可。</p><button className="primary-button" onClick={()=>setInfoOpen(false)}>继续探索 <ArrowRight size={16}/></button></div>}
    </motion.div></motion.div>}</AnimatePresence>
  </div>
}
