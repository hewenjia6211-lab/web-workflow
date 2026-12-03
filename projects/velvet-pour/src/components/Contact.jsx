import { openingHours, storeInfo } from '../../constants/index.js'
import { useGSAP } from '@gsap/react'
import { SplitText} from 'gsap/all';
import gsap from 'gsap';

const Contact = ({ onReserve }) => {
 	useGSAP(() => {
  const titleSplit = SplitText.create('#contact h2', {
   type: 'chars, words', autoSplit: true,
   onSplit(self) {
    return gsap.timeline({ scrollTrigger: { trigger: '#contact', start: 'top center' }, defaults: { ease: 'power1.inOut' } })
     .from(self.chars, { opacity: 0, yPercent: 100, stagger: 0.02 })
     .from('#contact h3, #contact p', { opacity: 0, yPercent: 100, stagger: 0.02 })
     .to('#f-right-leaf', { y: '-50', duration: 1, ease: 'power1.inOut' })
     .to('#f-left-leaf', { y: '-50', duration: 1, ease: 'power1.inOut' }, '<');
   },
  });
  return () => titleSplit.revert();
 });
 
 return (
	<footer id="contact">
	 <img src="/web-workflow/velvet-pour/images/footer-right-leaf.png" alt="leaf-right" id="f-right-leaf" />
	 <img src="/web-workflow/velvet-pour/images/footer-left-leaf.png" alt="leaf-left" id="f-left-leaf" />
	 
	 <div className="content">
		<h2>夜色有约</h2>
		
		<div>
		 <h3>VELVET POUR · 暮色微醺</h3>
		 <p>{storeInfo.city} · {storeInfo.address}</p>
		</div>
		
		<div>
		 <h3>为下一次相聚，留一个位置</h3>
     <p className="store-note">{storeInfo.note}</p>
     <button type="button" className="reserve-cta" onClick={onReserve}>预约席位 ↗</button>
		</div>
		
		<div>
		 <h3>每晚营业 / AFTER DARK</h3>
		 {openingHours.map((time) => (
			<p key={time.day}>
			 {time.day} : {time.time}
			</p>
		 ))}
		</div>
		
		<div>
		 <h3>继续赏味</h3>
		 
		 <div className="flex-center gap-5">
			<a href="#cocktails">当季酒单 ↗</a>
       <a href="#menu">招牌风味 ↗</a>
       <button type="button" onClick={onReserve}>预约席位 ↗</button>
		 </div>
		</div>
     <p className="brand-footnote">© {new Date().getFullYear()} VELVET POUR · 品牌概念样板，门店与酒单为展示内容。<br />
      <a href="https://github.com/adrianhajdin/gsap_cocktails" target="_blank" rel="noreferrer">原版样板：JavaScript Mastery</a> · 理性饮酒，未成年人请勿饮酒。</p>
	 </div>
	</footer>
 )
}

export default Contact
