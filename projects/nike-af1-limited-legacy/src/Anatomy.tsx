import { useState } from 'react'
import { AnimatePresence,motion } from 'framer-motion'
import { ArrowUpRight, Check, Plus } from 'lucide-react'
import { asset } from './types'

const GENES=[
  {title:'AIR，藏在每一步。',en:'ENCAPSULATED NIKE AIR',tag:'缓震系统',x:23,y:84,body:'AF1 是首款搭载 Nike Air 的篮球鞋。封装气垫藏于中底内部，在足下提供缓震；它不是外露气窗，也不是凭空标注的性能分数。',detail:'1982 年起 / 后跟封装气垫',compare:'把球场缓震带入日常，但不把时代差异简化成未经测量的倍数。'},
  {title:'转身，自有章法。',en:'PIVOT-POINT TRACTION',tag:'抓地纹路',x:70,y:89,body:'橡胶外底的同心圆旋转支点传承篮球场设计，让急停、转向成为这双鞋的形态记忆。外沿星形纹饰，也成了鞋头辨识度的一部分。',detail:'同心圆支点 / 橡胶外底',compare:'点击鞋图下方「看外底」可直接观察真实纹路。'},
  {title:'经典，透一口气。',en:'PERFORATED LEATHER UPPER',tag:'鞋面结构',x:78,y:70,body:'前掌穿孔与层叠覆面，是白色 AF1 最熟悉的轮廓。皮革与合成材料的具体组成因版本不同，不能把所有联名都一概称为同一种皮革。',detail:'前掌透气孔 / 车线覆面',compare:'经典白色更容易读出鞋头比例与缝线走向。'},
  {title:'一个扣，一段历史。',en:'THE DEUBRÉ',tag:'金属鞋带扣',x:59,y:62,body:'鞋带上的小型金属饰扣称为 Deubré。常见现代版本镌刻 AF-1；部分周年版另有年份细节，不能把所有版本都标作「’82 鞋带扣」。',detail:'Deubré / 版本细节各异',compare:'留意真实摄影上的刻字，而不是用示意图替代实物。'},
  {title:'不同高度，同一态度。',en:'LOW / MID / HIGH',tag:'轮廓切换',x:17,y:47,body:'Low 更适合日常搭配，Mid 的踝部搭带更有街头辨识度，High 则保留鲜明的篮球鞋轮廓。选择下面的版本，查看真实商品摄影。',detail:'三种轮廓 / 非结构拆解图',compare:'价格以对应市场、版本和销售日期为准；本档案不拼接未经核实的人民币区间。'},
]
export default function Anatomy(){
  const [active,setActive]=useState(0)
  const [cut,setCut]=useState<'low'|'mid'|'high'>('low')
  const [sole,setSole]=useState(false)
  const gene=GENES[active]
  const photo=sole?'sole.webp':cut==='low'?'side.webp':`${cut}.webp`
  return <section className="anatomy section-pad" id="anatomy"><div className="section-top"><div><span className="kicker">AN ICON. FROM THE INSIDE OUT.</span><h2>经典，有迹可循。</h2></div><p>不是一双「普通白鞋」。<br/>点亮五处细节，读懂四十余年的设计语言。</p></div><div className="anatomy-grid"><div className="anatomy-stage"><div className="anatomy-caption"><span>{sole?'OUTSOLE / 同心圆抓地纹路':`${cut.toUpperCase()} PROFILE / 真实商品摄影`}</span><span>SELECT A DETAIL <Plus size={12}/></span></div><div className="hotspot-picture"><AnimatePresence mode="wait"><motion.img key={photo} src={asset(photo)} alt={`Air Force 1 ${sole?'橡胶外底':cut+'侧视'}实拍`} initial={{opacity:0,x:15}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-15}} transition={{duration:.22}} width="1100" height="800"/></AnimatePresence>{!sole&&cut==='low'&&GENES.map((g,i)=><button key={g.en} className={`hotspot ${active===i?'active':''}`} style={{left:`${g.x}%`,top:`${g.y}%`}} onClick={()=>setActive(i)} aria-label={`查看${g.tag}`} aria-pressed={active===i}><span>{String(i+1).padStart(2,'0')}</span></button>)}</div><div className="cut-controls"><div role="group" aria-label="鞋帮轮廓">{(['low','mid','high'] as const).map(c=><button className={!sole&&cut===c?'active':''} key={c} onClick={()=>{setCut(c);setSole(false);if(c!=='low')setActive(4)}}>{c.toUpperCase()}<small>{c==='low'?'低帮':c==='mid'?'中帮':'高帮'}</small></button>)}</div><button className={`sole-button ${sole?'active':''}`} onClick={()=>{setSole(v=>!v);setActive(1)}}>{sole?'返回鞋侧':'看外底'}<ArrowUpRight size={13}/></button></div></div><div className="gene-panel"><div className="gene-tabs" role="tablist" aria-label="五大设计基因">{GENES.map((g,i)=><button key={g.en} role="tab" aria-selected={active===i} onClick={()=>{setActive(i);if(i!==1)setSole(false)}}><span>0{i+1}</span>{g.tag}{active===i&&<Check size={13}/>}</button>)}</div><AnimatePresence mode="wait"><motion.div key={active} className="gene-body" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}}><span className="gene-number">0{active+1}</span><span className="kicker">{gene.en}</span><h3>{gene.title}</h3><p>{gene.body}</p><div className="gene-note"><b>{gene.detail}</b><p>{gene.compare}</p></div></motion.div></AnimatePresence></div></div></section>
}
