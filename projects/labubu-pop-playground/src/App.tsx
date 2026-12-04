import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Check, ChevronRight, Crown, Gift, Heart, Lightbulb, Menu, Minus, Package, Plus, RotateCcw, ShoppingBag, Shuffle, Sparkles, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import PhysicsPlayground from './PhysicsPlayground'
import ToyArt from './ToyArt'
import BagArt from './BagArt'
import { BY_ID, drawSet, drawSingle, PRICE, SERIES, SET_PRICE } from './data'
import type { Character, SeriesId } from './data'

type CartItem = { series: SeriesId; quantity: number; set: boolean }
type Collection = { id: string; obtained: string; lucky: boolean }[]
type Modal = 'reveal' | 'cart' | 'character' | 'receipt' | 'rules' | null
const COLLECTION_KEY = 'labubu-playground-collection-v1'
const pretty = (n: number) => new Intl.NumberFormat('zh-CN').format(n)
const heroToy = SERIES[0].characters[0]
const bagOptions = [{ id: 'tote' as const, label: '奶油帆布' }, { id: 'leather' as const, label: '复古皮革' }, { id: 'denim' as const, label: '街头丹宁' }]

function readCollection(): Collection {
  try { const data=JSON.parse(localStorage.getItem(COLLECTION_KEY)||'[]');return Array.isArray(data)?data.filter(x=>x && BY_ID[x.id] && typeof x.obtained==='string'):[] } catch { return [] }
}
function Box({ color='#ffb4c5', selected=false, index=0 }: { color?:string; selected?:boolean; index?:number }) {
  return <div className={`blind-box ${selected?'chosen':''}`} style={{ '--box-color':color } as React.CSSProperties}>
    <div className="box-top"><span>THE MONSTERS</span></div><div className="box-side"/>
    <div className="box-front"><span className="box-kicker">EXCITING LITTLE THINGS</span><b>LABUBU</b><div className="box-toy"><ToyArt character={SERIES[0].characters[index%6]} /></div><span className="box-bottom">OPEN A LITTLE HAPPINESS</span><i>?</i></div>
  </div>
}

export default function App() {
  const reduced=useReducedMotion()
  const [series,setSeries]=useState<SeriesId>('macaron')
  const [collection,setCollection]=useState<Collection>(readCollection)
  const [storageError,setStorageError]=useState(false)
  const [selectedBox,setSelectedBox]=useState(0)
  const [openedBoxes,setOpenedBoxes]=useState<number[]>([])
  const [shaking,setShaking]=useState(false)
  const [clue,setClue]=useState('先选一盒，摇出今天的小惊喜。')
  const [lucky,setLucky]=useState(false)
  const [revealed,setRevealed]=useState<Character[]>([])
  const [modal,setModal]=useState<Modal>(null)
  const [activeCharacter,setActiveCharacter]=useState<Character>(heroToy)
  const [filter,setFilter]=useState<SeriesId|'all'>('all')
  const [lights,setLights]=useState(true)
  const [sort,setSort]=useState(false)
  const [bag,setBag]=useState<'tote'|'leather'|'denim'>('tote')
  const [wearing,setWearing]=useState<string>('macaron-1')
  const [cart,setCart]=useState<CartItem[]>([])
  const [toast,setToast]=useState('')
  const [mobileMenu,setMobileMenu]=useState(false)
  const [checkout,setCheckout]=useState(false)
  const [receipt,setReceipt]=useState({id:'',total:0,items:[] as CartItem[]})
  const [pulling,setPulling]=useState(false)
  const openerRef=useRef<HTMLElement|null>(null)
  const dialogRef=useRef<HTMLDivElement>(null)
  const timers=useRef<ReturnType<typeof setTimeout>[]>([])
  const current=SERIES.find(s=>s.id===series)!
  const unique=[...new Set(collection.map(c=>c.id))]
  const uniqueCharacters=unique.map(id=>BY_ID[id])
  const displayedCollection=sort?[...uniqueCharacters].sort((a,b)=>Number(b.secret)-Number(a.secret)||a.id.localeCompare(b.id)):uniqueCharacters
  const total=cart.reduce((n,item)=>n+item.quantity*(item.set?SET_PRICE:PRICE),0)
  const cartCount=cart.reduce((n,item)=>n+item.quantity,0)
  const later=(fn:()=>void,ms:number)=>{const timer=setTimeout(fn,ms);timers.current.push(timer)}
  useEffect(()=>()=>timers.current.forEach(clearTimeout),[])
  useEffect(()=>{ try{localStorage.setItem(COLLECTION_KEY,JSON.stringify(collection))}catch{setStorageError(true)} },[collection])
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),3600);return()=>clearTimeout(t)},[toast])
  useEffect(()=>{
    if(!modal)return
    openerRef.current=document.activeElement as HTMLElement
    const before=document.body.style.overflow
    document.body.style.overflow='hidden'
    const focusTimer=setTimeout(()=>dialogRef.current?.querySelector<HTMLElement>('button,input,select,[tabindex="0"]')?.focus(),20)
    const handler=(e:KeyboardEvent)=>{
      if(e.key==='Escape')setModal(null)
      if(e.key==='Tab'){
        const nodes=dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,select,[tabindex="0"]')
        if(!nodes?.length)return
        const first=nodes[0],last=nodes[nodes.length-1]
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    }
    window.addEventListener('keydown',handler)
    return()=>{clearTimeout(focusTimer);document.body.style.overflow=before;window.removeEventListener('keydown',handler);openerRef.current?.focus()}
  },[modal])
  function chooseSeries(id:SeriesId){setSeries(id);setSelectedBox(0);setOpenedBoxes([]);setClue('换个口味，再遇见一份小开心。')}
  function reveal(all=false){
    if(pulling||shaking)return
    if(!all&&openedBoxes.includes(selectedBox)){setToast('这盒已经拆过啦，换一盒或换一箱。');return}
    setPulling(true)
    later(()=>{
      const result=all?drawSet(series,lucky):[drawSingle(series,lucky)]
      setRevealed(result)
      setCollection(c=>[...c,...result.map(r=>({id:r.id,obtained:new Date().toISOString(),lucky}))])
      setWearing(result[0].id)
      setOpenedBoxes(all?[0,1,2,3,4,5]:prev=>[...prev,selectedBox])
      setPulling(false);setModal('reveal')
      if(!reduced)confetti({particleCount:result.some(r=>r.secret)?170:75,spread:85,origin:{y:.55},colors:['#ff7a9e','#68c7d6','#ffd15c','#8bd48a'],disableForReducedMotion:true,zIndex:200})
    },reduced?80:700)
  }
  function shake(){
    if(shaking||pulling)return;setShaking(true)
    setClue('沙沙、咚咚……认真听听。')
    later(()=>{setShaking(false);setClue(['听起来毛茸茸的——但声音可猜不出隐藏款哦！','轻轻一晃，有一只小怪物想和你回家。','叮咚！今日手感：好奇心满格。'][Math.floor(Math.random()*3)])},900)
  }
  function addToCart(set:boolean){setCart(items=>{const i=items.find(x=>x.series===series&&x.set===set);return i?items.map(x=>x===i?{...x,quantity:x.quantity+1}:x):[...items,{series,quantity:1,set}]});setToast(`${current.name} · ${set?'整盒 6 只':'单盒'} 已加入购物箱`)}
  function changeQuantity(index:number,delta:number){setCart(items=>items.map((x,i)=>i===index?{...x,quantity:x.quantity+delta}:x).filter(x=>x.quantity>0))}
  function checkoutDemo(){if(!cart.length||checkout)return;setCheckout(true);later(()=>{setReceipt({id:`LP-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36).slice(0,6).toUpperCase()}`,total,items:[...cart]});setCart([]);setCheckout(false);setModal('receipt')},550)}
  const closeMenu=()=>setMobileMenu(false)

  return <>
    <div className="announcement"><span>不必长大，先把快乐放大。</span><span>PLAY A LITTLE. LOVE A LOT.</span><button onClick={()=>setModal('rules')}>非官方互动概念 / 免费体验 <ArrowUpRight size={13}/></button></div>
    <header className="masthead">
      <a href="#home" className="brand" aria-label="LABUBU 游乐场首页"><span className="brand-icon"><ToyArt character={heroToy} variant="face"/></span><span><b>THE MONSTERS</b><small>LABUBU PLAYGROUND</small></span></a>
      <nav className={mobileMenu?'nav-links is-open':'nav-links'} aria-label="主导航"><a href="#playground" onClick={closeMenu}>物理游乐场</a><a href="#unbox" onClick={closeMenu}>线上摇盒机</a><a href="#characters" onClick={closeMenu}>全系图鉴</a><a href="#cabinet" onClick={closeMenu}>我的娃柜</a><a href="#styling" onClick={closeMenu}>包挂穿搭</a></nav>
      <div className="nav-actions"><a className="collection-pill" href="#cabinet"><Heart size={15} fill="#ff7a9e"/><span>已集齐 <b>{unique.length}/21</b></span></a><button className="cart-button" onClick={()=>setModal('cart')} aria-label={`我的购物箱 ${cartCount} 件`}><ShoppingBag size={19}/><span className="cart-label">购物箱</span><b>{cartCount}</b></button><button className="menu-button" aria-expanded={mobileMenu} aria-label={mobileMenu?'关闭导航':'打开导航'} onClick={()=>setMobileMenu(v=>!v)}>{mobileMenu?<X/>:<Menu/>}</button></div>
    </header>
    <main>
      <section className="hero section-shell" id="home"><div className="hero-copy"><div className="hero-note"><span className="little-star">✦</span> 一座专治不开心的毛绒游乐场</div><h1><span className="latin-title">SMALL MONSTERS,</span><span className="hero-chinese">大大<span className="pink-word">小快乐</span><i>!</i></span></h1><p className="hero-description">有点淘气，有点毛茸茸。<br/>和 LABUBU 一起，把普通的一天拆成惊喜。</p><div className="hero-ctas"><a href="#unbox" className="btn btn-pink">马上拆一盒 <span>¥99</span><ArrowUpRight size={20}/></a><a href="#playground" className="text-link">先去游乐场 <ArrowDown size={17}/></a></div><div className="hero-footnote"><span className="smiley">☺</span><div><b>小怪物，大有来头。</b><p>龙家升笔下的 THE MONSTERS，<br className="mobile-break"/>为日常留一点天马行空。</p></div><span className="scribble">Stay weird,<br/>stay lovely.</span></div></div><div className="hero-visual" id="playground"><div className="play-label"><span>THE LITTLE MONSTER CLUB</span><span>EST. FOR JOY</span></div><div className="play-callout">抓住我，<br/>甩点烦恼！<span>↙</span></div><PhysicsPlayground/><span className="hero-stamp">100%<br/><b>怪可爱</b></span></div><div className="hero-bottom"><span>不止收藏，更要一起玩。</span><span>SCROLL TO FIND YOUR LITTLE MONSTER <ArrowDown size={15}/></span></div></section>
      <div className="ticker" aria-hidden="true"><div>{Array.from({length:4},(_,i)=><span key={i}>NINE TEETH. BIG SMILE. <span>✳</span> 怪可爱，不设限 <span>✳</span> OPEN A LITTLE HAPPINESS <span>✳</span></span>)}</div></div>
      <section className="unbox-section section-shell" id="unbox"><div className="section-heading"><div><span className="eyebrow">把未知，拆成喜欢。</span><h2>今天的快乐，<br/>藏在哪一盒？<span className="heading-star">✷</span></h2></div><p>先挑一盒，轻轻摇，再撕开。<br/>一只九颗牙的小怪物，正在等你。<button className="inline-link" onClick={()=>setModal('rules')}>查看抽取规则与参考价</button></p></div>
        <div className="machine"><div className="series-tabs" role="tablist" aria-label="盲盒系列">{SERIES.map((s,i)=><button key={s.id} role="tab" aria-selected={series===s.id} onClick={()=>chooseSeries(s.id)} className={series===s.id?'active':''}><span>0{i+1}</span>{s.name}<small>{s.en}</small></button>)}</div><div className="machine-body"><div className="shelf-top"><span><Package size={16}/> {current.en.toUpperCase()} / 选一盒好心情</span><button className="small-action" disabled={pulling||shaking} onClick={()=>{setOpenedBoxes([]);setSelectedBox(0);setClue('新的一箱已到，直觉选一盒吧。');setToast('新箱子准备好啦')}}><Shuffle size={15}/>换一箱</button></div><div className="box-shelf">{Array.from({length:6},(_,i)=><button key={`${series}-${i}`} className={`box-slot ${selectedBox===i?'selected':''} ${openedBoxes.includes(i)?'opened':''} ${shaking&&selectedBox===i?'is-shaking':''}`} aria-label={`选择第 ${i+1} 盒${openedBoxes.includes(i)?' 已拆封':''}`} aria-pressed={selectedBox===i} disabled={pulling||shaking} onClick={()=>{setSelectedBox(i);setClue(openedBoxes.includes(i)?'这盒的小怪物已经去娃柜了。':'就是这盒！摇摇听，再拆封。')}}><Box color={current.color} selected={selectedBox===i} index={i}/><span className="box-number">{openedBoxes.includes(i)?<><Check size={12}/>已拆封</>:<>BOX 0{i+1}{selectedBox===i&&<Heart size={12} fill="currentColor"/>}</>}</span></button>)}</div><div className="machine-controls"><div className="clue"><span className="clue-face">☺</span><p aria-live="polite">{clue}<small>摇盒手感仅为趣味文案，不预测抽取结果。</small></p></div><div className="open-buttons"><button className="btn btn-cream shake-button" onClick={shake} disabled={shaking||pulling||openedBoxes.includes(selectedBox)}><RotateCcw size={18}/>{shaking?'正在听盒…':'摇一摇听盒'}</button><motion.button drag="x" dragConstraints={{left:0,right:120}} dragSnapToOrigin onDragEnd={(_,info)=>{if(info.offset.x>65)reveal()}} onClick={()=>reveal()} disabled={pulling||shaking||openedBoxes.includes(selectedBox)} className={`btn btn-pink tear-button ${pulling?'tearing':''}`}><span>{pulling?'惊喜拆封中…':'撕拉，拆开惊喜'}</span><ChevronRight size={20}/></motion.button></div></div></div><div className="machine-bottom"><p><b>¥99</b> / 单盒参考价 <span>·</span> 隐藏款 <b>1:72</b></p><div><button className="text-link" onClick={()=>reveal(true)} disabled={pulling||shaking}><Gift size={17}/>一键 6 连开 · ¥594</button><button className="small-action" onClick={()=>addToCart(false)}><Plus size={15}/>加入购盒清单</button></div></div></div>
        <details className="demo-settings"><summary>给好奇心留个彩蛋 · 演示设置</summary><label className="switch-row"><input type="checkbox" checked={lucky} onChange={e=>setLucky(e.target.checked)}/><span>欧皇附体：单抽隐藏概率 50%，端盒必出一只隐藏</span></label><p>仅用于观看隐藏款效果。抽取记录保留「演示」标识，不代表商品实际概率。</p></details>
      </section>
      <section className="catalog-section" id="characters"><div className="section-shell"><div className="section-heading catalog-heading"><div><span className="eyebrow">每一只，都是一种心情。</span><h2>21 种怪可爱。<span className="outline-heart">♡</span></h2></div><div className="catalog-status"><span>YOUR MONSTER FIELD GUIDE</span><p><b>{unique.length}</b> 已解锁 <i>/</i> <b>21</b> 全系列</p><div className="progress-track"><span style={{width:`${unique.length/21*100}%`}}/></div></div></div><div className="filter-row"><div className="filter-tabs">{[{id:'all',name:'全世代图鉴'},...SERIES].map(s=><button key={s.id} className={filter===s.id?'active':''} onClick={()=>setFilter(s.id as SeriesId|'all')}>{s.name}</button>)}</div><span>点开卡片，认识你的小怪物 <Plus size={14}/></span></div>{SERIES.filter(s=>filter==='all'||filter===s.id).map(s=><div className="series-group" key={s.id}><div className="series-title"><h3>{s.name} <span>{s.en}</span></h3><span>{s.release} / 6 REGULAR + 1 SECRET</span></div><div className="character-grid">{s.characters.map(c=>{const unlocked=unique.includes(c.id);return <button className={`character-card ${c.secret?'secret-card':''} ${c.secret&&unlocked?'holographic':''}`} key={c.id} style={{'--toy-color':c.accent} as React.CSSProperties} onClick={()=>{setActiveCharacter(c);setModal('character')}} aria-label={`${c.name}${c.secret&&!unlocked?' 未解锁隐藏款':''}`}><div className="character-image"><ToyArt character={c} silhouette={c.secret&&!unlocked}/>{c.secret&&!unlocked&&<span className="secret-question">?</span>}<span className="card-badge">{c.secret?<><Sparkles size={11}/>SECRET</>:unlocked?<><Check size={11}/>已入柜</>:'REGULAR'}</span></div><div className="character-name"><h4>{c.secret&&!unlocked?'神秘隐藏款':c.name}</h4><span>{c.secret&&!unlocked?'WAITING FOR YOU':c.en}</span><small>{c.secret?'隐藏 1/72':'常规约 16.44%'}</small></div></button>})}</div></div>)}<p className="catalog-disclaimer">图鉴为原创风格插画示意，非官方商品实拍；角色颜色、中文译名以包装及当地官方商品页为准。标准单抽：各常规款 71/432，隐藏款 1/72。</p></div></section>
      <section className="cabinet-section section-shell" id="cabinet"><div className="section-heading"><div><span className="eyebrow">把小小的偏爱，认真摆好。</span><h2>快乐，值得<br/>有个展示位。</h2></div><div className="cabinet-actions"><button className={`small-action ${lights?'selected':''}`} onClick={()=>setLights(v=>!v)} aria-pressed={lights}><Lightbulb size={17}/>{lights?'暖灯已开启':'打开暖光'}</button><button className="small-action" onClick={()=>{setSort(v=>!v);setToast(sort?'已按收集顺序排列':'已按隐藏优先、系列顺序整理')}}><Shuffle size={16}/>一键整理</button></div></div><div className={`acrylic-cabinet ${lights?'lights-on':''}`}><div className="cabinet-sign"><span>MY LITTLE HAPPY PLACE</span><span>{collection.length} 只小怪物 / {unique.length} 种独特心情</span></div><div className="cabinet-shelves">{[0,1,2].map(row=><div className="cabinet-shelf" key={row}>{displayedCollection.slice(row*7,row*7+7).map(c=><button key={c.id} onClick={()=>{setWearing(c.id);document.getElementById('styling')?.scrollIntoView({behavior:reduced?'instant':'smooth'});setToast(`${c.name}已准备出街`)}} className="cabinet-toy"><ToyArt character={c}/>{c.secret&&<Crown className="rare-crown" size={18}/>}<span>{c.name}<small>×{collection.filter(x=>x.id===c.id).length}</small></span></button>)}{displayedCollection.length<=row*7&&<div className="empty-shelf">{row===0?<><Heart size={25}/><p>这里，给你的第一只小怪物留了位置。</p><a href="#unbox">去拆一盒 <ArrowUpRight size={15}/></a></>:<span>GOOD THINGS TAKE A LITTLE CURIOSITY.</span>}</div>}</div>)}</div><div className="cabinet-footer"><span><Heart size={15}/> 快乐的价值，无法估价。</span><span>常规参考价合计 <b>¥{pretty(collection.filter(c=>!BY_ID[c.id].secret).length*99)}</b><small>隐藏不估二级市场价</small></span></div></div>{storageError?<p role="status" className="storage-note">此浏览器未允许本地保存；本次收集可正常体验，刷新后不会保留。</p>:<p className="storage-note"><Check size={13}/> 娃柜只保存在当前浏览器，刷新也不会走丢。{collection.some(c=>c.lucky)&&' 含欧皇模式演示抽取。'}</p>}</section>
      <section className="styling-section" id="styling"><div className="section-shell styling-layout"><div className="styling-copy"><span className="eyebrow">把喜欢，带出门。</span><h2>今日穿搭，<br/>差一只小怪物。</h2><p>一只包，一点奇思妙想。<br/>选个包型，再从娃柜挑一位出街搭子。</p><div className="bag-tabs">{bagOptions.map(b=><button key={b.id} className={bag===b.id?'active':''} onClick={()=>setBag(b.id)}>{b.label}</button>)}</div><div className="bag-toys">{(uniqueCharacters.length?uniqueCharacters:[heroToy]).map(c=><button className={wearing===c.id?'selected':''} key={c.id} aria-label={`佩戴${c.name}`} onClick={()=>setWearing(c.id)}><ToyArt character={c} variant="face"/></button>)}</div><span className="styling-hint">{uniqueCharacters.length?'点一只，今天就带它。':'先用荔枝莓莓试搭，抽到的小伙伴会出现在这里。'}</span><a href="#unbox" className="text-link">去找我的包挂搭子 <ArrowUpRight size={17}/></a></div><div className={`styling-stage bag-${bag}`}><span className="styling-label">THE EVERYDAY PLUS-ONE</span><AnimatePresence mode="wait"><motion.div className="bag-picture" key={bag} initial={{opacity:0,rotate:-3}} animate={{opacity:1,rotate:0}} exit={{opacity:0,rotate:3}} transition={{duration:reduced?0:.3}}><BagArt kind={bag}/><img className="bag-photo" src={`${import.meta.env.BASE_URL}media/bag-${bag}.jpg`} alt={bagOptions.find(b=>b.id===bag)!.label+"包型摄影参考"} onError={e=>{e.currentTarget.style.display="none";setToast("摄影图加载失败，正在展示本地矢量包型示意")}}/></motion.div></AnimatePresence><motion.div className="hanging-toy" key={`${wearing}-${bag}`} initial={{rotate:-14}} animate={{rotate:[-6,5,-3,1,0]}} transition={{duration:reduced?0:1.4}}><div className="keychain-ring"/><ToyArt character={BY_ID[wearing]||heroToy}/></motion.div><span className="styling-sticker">TAKE<br/>ME OUT!</span><span className="bag-caption">不只是包挂，<br/>是把快乐随身带着。</span></div></div></section>
      <section className="closing section-shell"><div className="closing-face"><ToyArt character={SERIES[0].characters[4]} variant="face"/></div><h2>世界很大。<br/>先拥抱一点小小的可爱。</h2><a href="#unbox" className="btn btn-pink">拆开我的小快乐 <Heart size={18}/></a></section>
    </main>
    <footer className="footer section-shell"><div className="footer-brand">THE MONSTERS <span>LABUBU PLAYGROUND</span></div><p>为好奇心而造的非官方互动概念作品。<br/>LABUBU / THE MONSTERS 相关权利归原权利人所有；不代表 POP MART 官方商店。</p><div><button onClick={()=>setModal('rules')}>体验说明与数据来源</button><a href="#home">回到快乐起点 ↑</a></div></footer>
    <AnimatePresence>{toast&&<motion.div className="toast" role="status" initial={{y:-18,opacity:0}} animate={{y:0,opacity:1}} exit={{opacity:0,y:-18}}><Check size={17}/>{toast}</motion.div>}</AnimatePresence>
    <AnimatePresence>{modal&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={e=>{if(e.target===e.currentTarget)setModal(null)}}><motion.div className={`modal modal-${modal}`} ref={dialogRef} role="dialog" aria-modal="true" aria-label={{reveal:'拆盒惊喜',cart:'我的购物箱',character:'角色档案',receipt:'模拟购盒收据',rules:'体验说明与抽取规则'}[modal]} initial={{y:30,scale:.96,opacity:0}} animate={{y:0,scale:1,opacity:1}} exit={{y:20,opacity:0}} transition={{duration:reduced?0:.23}}><button className="modal-close" onClick={()=>setModal(null)} aria-label="关闭弹窗"><X size={21}/></button>
      {modal==='reveal'&&<div className="reveal-content"><span className="eyebrow">A LITTLE MONSTER FOUND YOU</span><h2>{revealed.some(c=>c.secret)?'哇！隐藏的快乐！':'惊喜，刚好是你！'}</h2>{lucky&&<p className="demo-badge">欧皇模式 · 演示抽取</p>}<div className={`reveal-grid ${revealed.length===1?'single':''}`}>{revealed.map((c,i)=><motion.div key={`${c.id}-${i}`} initial={{y:35,rotate:-8,opacity:0}} animate={{y:0,rotate:0,opacity:1}} transition={{delay:reduced?0:i*.08}} className={c.secret?'reveal-toy is-secret':'reveal-toy'}><ToyArt character={c}/>{c.secret&&<span className="secret-ribbon"><Crown size={14}/> HIDDEN LITTLE JOY</span>}<h3>{c.name}</h3><span>{c.en}</span></motion.div>)}</div><p>已自动入住你的电子娃柜。<br/>免费模拟体验，未购买任何商品。</p><div className="modal-actions"><button className="btn btn-pink" onClick={()=>{setModal(null);document.getElementById('cabinet')?.scrollIntoView({behavior:reduced?'instant':'smooth'})}}>去娃柜看看 <Heart size={16}/></button><button className="btn btn-cream" onClick={()=>setModal(null)}>继续拆惊喜</button></div></div>}
      {modal==='character'&&<div className="character-detail"><div className={`detail-art ${activeCharacter.secret&&!unique.includes(activeCharacter.id)?'locked':''}`} style={{background:activeCharacter.accent}}><ToyArt character={activeCharacter} silhouette={activeCharacter.secret&&!unique.includes(activeCharacter.id)}/>{activeCharacter.secret&&!unique.includes(activeCharacter.id)&&<span className="secret-question">?</span>}</div><div><span className="eyebrow">{activeCharacter.secret?'THE SECRET LITTLE ONE':'MEET YOUR LITTLE MONSTER'}</span><h2>{activeCharacter.secret&&!unique.includes(activeCharacter.id)?'还未相遇的惊喜':activeCharacter.name}</h2><p>{activeCharacter.secret&&!unique.includes(activeCharacter.id)?'拆到它的那一天，这里会亮起全部颜色。':`${activeCharacter.en} · ${SERIES.find(s=>s.id===activeCharacter.series)!.name}`}</p><dl><div><dt>材质参考</dt><dd>PVC 搪胶脸、聚酯纤维毛绒</dd></div><div><dt>尺寸参考</dt><dd>{activeCharacter.series==='seat'?'坐姿约 15cm':'约 17cm'}，以实物为准</dd></div><div><dt>标准单抽概率</dt><dd>{activeCharacter.secret?'1/72（约 1.39%）':'71/432（约 16.44%）'}</dd></div><div><dt>今日性格 · 创作设定</dt><dd>{['把每个普通日子变成莓莓心动。','有一点慢热，但拥抱从不迟到。','安静的外表，藏着满格好奇心。','有点淘气，喜欢把快乐传给你。'][activeCharacter.mood%4]}</dd></div></dl><button className="btn btn-pink" onClick={()=>{setModal(null);chooseSeries(activeCharacter.series);document.getElementById('unbox')?.scrollIntoView({behavior:'smooth'})}}>去这个系列碰碰运气</button></div></div>}
      {modal==='cart'&&<div className="cart-content"><span className="eyebrow">A BOX OF LITTLE HAPPINESS</span><h2>我的购物箱 <span>{cartCount}</span></h2><p className="cart-explanation">仅生成本地模拟收据，不付款、不发货。</p>{cart.length?<><div className="cart-items">{cart.map((item,index)=><div className="cart-item" key={`${item.series}-${item.set}`}><div className="cart-mini-box"><Box color={SERIES.find(s=>s.id===item.series)!.color}/></div><div className="cart-item-name"><b>{SERIES.find(s=>s.id===item.series)!.name}</b><span>{item.set?'整盒 6 只 / 常规不重复':'单盒 / 随机一只'}</span><small>¥{item.set?SET_PRICE:PRICE}</small></div><div className="quantity"><button aria-label={`减少第${index+1}项数量`} onClick={()=>changeQuantity(index,-1)}><Minus size={15}/></button><span>{item.quantity}</span><button aria-label={`增加第${index+1}项数量`} onClick={()=>changeQuantity(index,1)}><Plus size={15}/></button></div></div>)}</div><div className="cart-total"><span>清单合计</span><b>¥{pretty(total)}</b></div><button className="btn btn-pink full-width" onClick={checkoutDemo} disabled={checkout}>{checkout?'正在印制快乐小票…':'生成模拟购盒收据'}<Check size={18}/></button></>:<div className="empty-cart"><ShoppingBag size={44}/><h3>这里还空着，先装一点小快乐？</h3><button className="btn btn-pink" onClick={()=>{setModal(null);document.getElementById('unbox')?.scrollIntoView({behavior:'smooth'})}}>去挑一盒</button></div>}<div className="cart-add-options"><button className="small-action" onClick={()=>addToCart(false)}>加一单盒 ¥99</button><button className="small-action" onClick={()=>addToCart(true)}>加一整盒 ¥594</button></div></div>}
      {modal==='receipt'&&<div className="receipt"><span className="receipt-smile">☺</span><h2>快乐，已装箱。</h2><p>LABUBU PLAYGROUND<br/>本地模拟购盒收据 · 非真实订单</p><div className="receipt-line"/><code>{receipt.id}</code>{receipt.items.map(item=><div className="receipt-item" key={`${item.series}-${item.set}`}><span>{SERIES.find(s=>s.id===item.series)!.name}<small>{item.set?'整盒 6 只':'单盒'} × {item.quantity}</small></span><b>¥{pretty(item.quantity*(item.set?SET_PRICE:PRICE))}</b></div>)}<div className="receipt-line"/><div className="receipt-total"><span>模拟合计</span><b>¥{pretty(receipt.total)}</b></div><p>没有扣款，也不会发货。<br/>真正的快乐，来自刚刚玩的那一刻。</p><button className="btn btn-pink full-width" onClick={()=>setModal(null)}>收好这份小快乐 <Heart size={16}/></button></div>}
      {modal==='rules'&&<div className="rules-content"><span className="eyebrow">PLAY NICE. PLAY HONEST.</span><h2>快乐，也认真一点。</h2><h3>这是一个免费互动概念演示</h3><p>所有拆盒、清单、收据仅在当前浏览器中模拟。无支付、无商品销售、无官方会员或库存对接。¥99 / ¥594 为本演示采用的参考价，不代表实时官方报价。</p><h3>抽取概率怎么分配？</h3><p>标准单抽：隐藏款 1/72（约 1.39%），余下 71/72 由六款常规款均分，即每款 71/432（约 16.44%），总和为 100%。</p><p>演示整盒：六款常规不重样，每整盒有 1/72 概率把其中一款替换为隐藏；这是一条明确的模拟规则，不宣称是官方端盒分布。欧皇模式：单抽 50% 隐藏，端盒必有一只隐藏。</p><h3>插画、名字和尺寸说明</h3><p>当前角色是原创风格矢量示意，不是商品实拍或官方素材。中文名称、材质尺寸随系列与市场存在差异，以对应官方包装为准；角色性格与听盒线索为创作文案。包袋为穿搭示意，不表示品牌联名或明星背书。</p><h3>资料与开源实现</h3><ul><li><a href="https://www.popmart.com/" target="_blank" rel="noreferrer">POP MART 官方系列与商品资料</a></li><li><a href="https://github.com/liabru/matter-js" target="_blank" rel="noreferrer">Matter.js · MIT · 真实物理碰撞</a></li><li><a href="https://github.com/catdad/canvas-confetti" target="_blank" rel="noreferrer">canvas-confetti · ISC · 纸屑礼花</a></li></ul><p>本地娃柜仅保存在该浏览器的 localStorage，不上传个人资料。所有声音默认关闭，本作品不播放音频。</p><button className="btn btn-pink full-width" onClick={()=>setModal(null)}>知道啦，去玩！</button></div>}
    </motion.div></motion.div>}</AnimatePresence>
  </>
}
