import { useGSAP } from '@gsap/react'
import gsap from 'gsap';
import { cocktailLists, mockTailLists } from '../../constants/index.js'

const Cocktails = () => {
 useGSAP(() => {
	const parallaxTimeline = gsap.timeline({
	 scrollTrigger: {
		trigger: '#cocktails',
		start: 'top 30%',
		end: 'bottom 80%',
		scrub: true,
	 }
	})
	
	parallaxTimeline
	 .from('#c-left-leaf', {
		x: -100, y: 100
	})
	 .from('#c-right-leaf', {
		x: 100, y: 100
	})
 })
 
 return (
	<section id="cocktails" className="noisy">
	 <img src="/web-workflow/velvet-pour/images/cocktail-left-leaf.png" alt="l-leaf" id="c-left-leaf" />
	 <img src="/web-workflow/velvet-pour/images/cocktail-right-leaf.png" alt="r-leaf" id="c-right-leaf" />
	 
	 <div className="list">
		<div className="popular">
		 <h2>当季特调 / SIGNATURES</h2>
		 
		 <ul>
			{cocktailLists.map(({ name, english, country, detail, price }) => (
			 <li key={name}>
				<div className="drink-info">
				 <h3>{name}<small>{english}</small></h3>
				 <p>{country} | {detail}</p>
				</div>
				<span className="menu-price">{price}</span>
			 </li>
			))}
		 </ul>
		</div>
		
		<div className="loved">
		 <h2>无酒精之夜 / ZERO PROOF</h2>
		 
		 <ul>
			{mockTailLists.map(({ name, english, country, detail, price }) => (
			 <li key={name}>
				<div className="drink-info">
				 <h3>{name}<small>{english}</small></h3>
				 <p>{country} | {detail}</p>
				</div>
				<span className="menu-price">{price}</span>
			 </li>
			))}
		 </ul>
		</div>
	 </div>
	</section>
 )
}

export default Cocktails
