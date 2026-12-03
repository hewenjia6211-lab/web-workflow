import gsap from 'gsap';
import { SplitText} from 'gsap/all'
import { useGSAP } from '@gsap/react'

const About = () => {
 useGSAP(() => {
  const titleSplit = SplitText.create('#about h2', {
   type: 'chars, words', autoSplit: true,
   onSplit(self) {
    return gsap.timeline({ scrollTrigger: { trigger: '#about', start: 'top center' } })
     .from(self.chars, { opacity: 0, duration: 1, yPercent: 100, ease: 'expo.out', stagger: 0.02 })
     .from('.top-grid div, .bottom-grid div', { opacity: 0, duration: 1, ease: 'power1.inOut', stagger: 0.04 }, '-=0.5');
   },
  });
  return () => titleSplit.revert();
 });
 
 return (
	<div id="about">
	 <div className="mb-16 md:px-0 px-5">
		<div className="content">
		 <div className="md:col-span-8">
			<p className="badge">光影哲学 · OUR PHILOSOPHY</p>
			<h2>
			 每一滴<br />都经雕琢
			</h2>
		 </div>
		 
		 <div className="sub-content">
			<p>
			 冰块、烟熏与柑橘皮的精准平衡。我们相信，一杯酒的魅力，不止在风味，更在调制时的节奏、递杯时的温度，与恰好落下的那束光。
			</p>
			
			<div>
			 <p className="md:text-3xl text-xl font-bold">
				<span>慢</span>一点，刚刚好
			 </p>
			 <p className="text-sm text-white-100">
				不追赶时间，只珍藏此刻
			 </p>
			</div>
		 </div>
		</div>
	 </div>
	 
	 <div className="top-grid">
		<div className="md:col-span-3">
		 <div  className="noisy" />
		 <img src="/web-workflow/velvet-pour/images/abt1.png" alt="暮色微醺光影与手工特调画廊 1" />
		</div>
		
		<div className="md:col-span-6">
		 <div  className="noisy" />
		 <img src="/web-workflow/velvet-pour/images/abt2.png" alt="暮色微醺光影与手工特调画廊 2" />
		</div>
		
		<div className="md:col-span-3">
		 <div  className="noisy" />
		 <img src="/web-workflow/velvet-pour/images/abt5.png" alt="暮色微醺光影与手工特调画廊 5" />
		</div>
	 </div>
	 
	 <div className="bottom-grid">
		<div className="md:col-span-8">
		 <div  className="noisy" />
		 <img src="/web-workflow/velvet-pour/images/abt3.png" alt="暮色微醺光影与手工特调画廊 3" />
		</div>
		
		<div className="md:col-span-4">
		 <div  className="noisy" />
		 <img src="/web-workflow/velvet-pour/images/abt4.png" alt="暮色微醺光影与手工特调画廊 4" />
		</div>
	 </div>
	 
	</div>
 )
}
export default About
