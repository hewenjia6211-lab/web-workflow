import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitText } from "gsap/all";
import { useRef } from "react";
import { useMediaQuery } from "react-responsive";

const Hero = () => {
 const videoRef = useRef();
 const heroRef = useRef();
 
 const isMobile = useMediaQuery({ maxWidth: 767 });
 
 useGSAP(() => {
 const heroSplit = new SplitText(".title", {
  type: "chars, words", autoSplit: true, charsClass: "hero-char",
  onSplit(self) {
   self.chars.forEach(char => char.classList.add("text-gradient"));
   return gsap.from(self.chars, { yPercent: 100, duration: 1.8, ease: "expo.out", stagger: 0.06 });
  },
 });
 const paragraphSplit = new SplitText(".subtitle", {
  type: "lines", autoSplit: true,
  onSplit(self) {
   return gsap.from(self.lines, { opacity: 0, yPercent: 100, duration: 1.8, ease: "expo.out", stagger: 0.06, delay: 1 });
  },
 });

	gsap
	.timeline({
	 scrollTrigger: {
		trigger: "#hero",
		start: "top top",
		end: "bottom top",
		scrub: true,
	 },
	})
	.to(".right-leaf", { y: 200 }, 0)
	.to(".left-leaf", { y: -200 }, 0)
;
	
	const startValue = isMobile ? "top 50%" : "center 60%";
	const endValue = isMobile ? "120% top" : "bottom top";
	
	let tl = gsap.timeline({
	 scrollTrigger: {
		trigger: videoRef.current,
		start: startValue,
		end: endValue,
		scrub: true,
		pin: true,
	 },
	});
	
	const video = videoRef.current;
  const syncVideo = () => {
   tl.clear().to(video, { currentTime: video.duration, ease: "none" });
  };
  video.addEventListener("loadedmetadata", syncVideo);
  if (video.readyState >= 1) syncVideo();
  return () => { video.removeEventListener("loadedmetadata", syncVideo); heroSplit.revert(); paragraphSplit.revert(); };
 }, { scope: heroRef, dependencies: [isMobile], revertOnUpdate: true });
 
 return (
	<div ref={heroRef} className="hero-scene">
	 <section id="hero" className="noisy">
		<h1 className="title">暮色微醺</h1>
		
		<img
		 src="/web-workflow/velvet-pour/images/hero-left-leaf.png"
		 alt="left-leaf"
		 className="left-leaf"
		/>
		<img
		 src="/web-workflow/velvet-pour/images/hero-right-leaf.png"
		 alt="right-leaf"
		 className="right-leaf"
		/>
		
		<div className="body">
		 {/* <img src="/web-workflow/velvet-pour/images/arrow.png" alt="arrow" className="arrow" /> */}
		 
		 <div className="content">
			<div className="space-y-5 hidden md:block">
			 <p>VELVET POUR · AFTER DARK</p>
			 <p className="subtitle">
				手工慢调<br />夜色入杯
			 </p>
			</div>
			
			<div className="view-cocktails">
			 <p className="subtitle">
				手工慢调，光影与风味的夜间剧场。
        从第一缕柑橘香，到最后一块融冰，
        为值得停留的夜晚，留一杯恰好的微醺。
			 </p>
			 <a href="#cocktails">探索当季酒单 <span aria-hidden="true">↗</span></a>
			</div>
		 </div>
		</div>
	 </section>
	 
	 <div className="video absolute inset-0">
		<video
		 ref={videoRef}
		 muted
		 playsInline
     aria-label="跟随滚轮进度播放的鸡尾酒实拍视频"
     poster="/web-workflow/velvet-pour/images/hero-poster.jpg"
		 preload="auto"
		 src="/web-workflow/velvet-pour/videos/output.mp4"
		/>
	 </div>
	</div>
 );
};

export default Hero;