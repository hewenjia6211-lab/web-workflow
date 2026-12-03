import gsap from 'gsap';
import { useGSAP } from '@gsap/react'

import { navLinks } from '../../constants/index.js'

const Navbar = ({ onReserve }) => {
 useGSAP(() => {
	const navTween = gsap.timeline({
	 scrollTrigger: {
		trigger: '.site-nav',
		start: 'bottom top'
	 }
	});
	
	navTween.fromTo('.site-nav', { backgroundColor: 'transparent' }, {
	 backgroundColor: '#00000050',
	 backdropFilter: 'blur(10px)',
	 duration: 1,
	 ease: 'power1.inOut'
	});
 })
 
 return (
	<nav className="site-nav" aria-label="主导航">
	 <div>
		<a href="#hero" className="flex items-center gap-2">
		 <img src="/web-workflow/velvet-pour/images/logo.png" alt="logo" />
		 <p>VELVET POUR<span>暮色微醺</span></p>
		</a>
		
		<ul>
		 {navLinks.map((link) => (
			<li key={link.id}>
			 <a href={`#${link.id}`}>{link.title}</a>
			</li>
		 ))}
		</ul>
     <button type="button" className="reserve-nav" onClick={onReserve}>预约席位 <span aria-hidden="true">↗</span></button>
	 </div>
	</nav>
 )
}
export default Navbar
