import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import { TiLocationArrow } from "react-icons/ti";
import { useEffect, useRef, useState } from "react";

import Button from "./Button";
import VideoPreview from "./VideoPreview";

gsap.registerPlugin(ScrollTrigger);

const Hero = ({ onWatch }) => {
  const [currentIndex, setCurrentIndex] = useState(1);
  const [hasClicked, setHasClicked] = useState(false);

  const [loading, setLoading] = useState(true);
  const [displayedIndex, setDisplayedIndex] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const [videoError, setVideoError] = useState("");
  const sceneTitles = ["视觉纪元", "光影造物", "极致声场", "未来实拍"];

  const totalVideos = 4;
  const nextVdRef = useRef(null);

  const handleVideoLoad = () => {
    setLoading(false);
  };

  useEffect(() => {
    if (nextVdRef.current?.readyState >= 2) setLoading(false);
  }, []);

  const handleMiniVdClick = () => {
    if (transitioning) return;
    setTransitioning(true);
    setHasClicked(true);

    setCurrentIndex((prevIndex) => (prevIndex % totalVideos) + 1);
  };

  useGSAP(
    () => {
      if (hasClicked) {
        gsap.set("#next-video", { visibility: "visible" });
        gsap.to("#next-video", {
          transformOrigin: "center center",
          scale: 1,
          width: "100%",
          height: "100%",
          duration: 1,
          ease: "power1.inOut",
          onStart: () => nextVdRef.current.play().catch(() => setVideoError("视频播放未成功，请重新选择镜头。")),
          onComplete: () => { setDisplayedIndex(currentIndex); setTransitioning(false); },
        });
        gsap.from("#current-video", {
          transformOrigin: "center center",
          scale: 0,
          duration: 1.5,
          ease: "power1.inOut",
        });
      }
    },
    {
      dependencies: [currentIndex],
      revertOnUpdate: true,
    }
  );

  useGSAP(() => {
    gsap.set("#video-frame", {
      clipPath: "polygon(14% 0, 72% 0, 88% 90%, 0 95%)",
      borderRadius: "0% 0% 40% 10%",
    });
    gsap.from("#video-frame", {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      borderRadius: "0% 0% 0% 0%",
      ease: "power1.inOut",
      scrollTrigger: {
        trigger: "#video-frame",
        start: "center center",
        end: "bottom center",
        scrub: true,
      },
    });
  });

  const getVideoSrc = (index) => `videos/hero-${index}.mp4`;

  return (
    <div id="home" className="hero-section relative h-dvh w-screen overflow-x-hidden" data-scene={currentIndex}>
      {loading && (
        <div className="flex-center absolute z-[100] h-dvh w-screen overflow-hidden bg-violet-50">
          {/* https://uiverse.io/G4b413l/tidy-walrus-92 */}
          <div className="three-body">
            <div className="three-body__dot"></div>
            <div className="three-body__dot"></div>
            <div className="three-body__dot"></div>
          </div>
        </div>
      )}

      <div
        id="video-frame"
        className="relative z-10 h-dvh w-screen overflow-hidden rounded-lg bg-blue-75"
      >
        <div>
          <div className="mini-video-window mask-clip-path absolute-center absolute z-50 size-64 cursor-pointer overflow-hidden rounded-lg">
            <VideoPreview>
              <button
                type="button"
                aria-label={`切换下一镜头：${sceneTitles[currentIndex % totalVideos]}`}
                disabled={transitioning}
                onClick={handleMiniVdClick}
                className="mini-video-trigger origin-center scale-50 opacity-0 transition-all duration-500 ease-in hover:scale-100 hover:opacity-100"
              >
                <video
                  src={getVideoSrc((currentIndex % totalVideos) + 1)}
                  autoPlay
                  playsInline
                  loop
                  muted
                  id="current-video"
                  className="size-64 origin-center scale-150 object-cover object-center"
                  onLoadedData={handleVideoLoad}
                />
                <span className="mini-video-label">点击切镜 ↗</span>
              </button>
            </VideoPreview>
          </div>

          <video
            ref={nextVdRef}
            src={getVideoSrc(currentIndex)}
            playsInline
            loop
            muted
            id="next-video"
            className="absolute-center invisible absolute z-20 size-64 object-cover object-center"
            onLoadedData={handleVideoLoad}
          />
          <video
            src={getVideoSrc(displayedIndex)}
            playsInline
            poster="/web-workflow/kinetic-studio/img/about.webp"
            onError={() => { setLoading(false); setVideoError("视频资源暂时无法读取，请检查本地预览服务。"); }}
            autoPlay
            loop
            muted
            className="absolute left-0 top-0 size-full object-cover object-center"
            onLoadedData={handleVideoLoad}
          />
        </div>

        <h1 className="special-font hero-heading absolute bottom-5 right-5 z-40 text-blue-75">
          {sceneTitles[currentIndex - 1]}
        </h1>

        <div className="hero-copy absolute left-0 top-0 z-40 size-full">
          <div className="mt-24 px-5 sm:px-10">
            <h1 className="special-font hero-heading text-blue-100">
              重塑视觉
            </h1>

            <p className="hero-signature">KINETIC STUDIO — FILMS & BEYOND</p>
            <p className="mb-5 max-w-64 font-robert-regular text-blue-100">
              为头部品牌打造电影级商业广告、<br />3D 视觉与发布会大片
            </p>

            <Button
              id="watch-trailer"
              title="观看年度样片"
              onClick={onWatch}
              leftIcon={<TiLocationArrow />}
              containerClass="bg-yellow-300 flex-center gap-1"
            />
          </div>
        </div>
        <div className="hero-scene-note"><span>DIRECTED BY IMAGINATION</span><span>镜头 0{currentIndex} / 04</span></div>
        {videoError && <p role="alert" className="video-error">{videoError}</p>}
      </div>

      <h1 className="special-font hero-heading absolute bottom-5 right-5 text-black">
        {sceneTitles[currentIndex - 1]}
      </h1>
    </div>
  );
};

export default Hero;
