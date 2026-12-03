const Footer = ({ onBook }) => (
  <footer className="w-screen bg-[#5542ff] py-4 text-black">
    <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 md:flex-row">
      <p className="text-center text-sm font-light md:text-left">© {new Date().getFullYear()} 极镜影业 · KINETIC STUDIO</p>
      <div className="flex gap-5 text-sm"><a href="#works">核心作品 ↗</a><a href="#story">片单故事 ↗</a><button type="button" onClick={onBook}>联系我们 ↗</button></div>
      <p className="max-w-sm text-center text-[10px] leading-relaxed md:text-right">视觉样板演示 · 原设计与素材归 Zentry 及原作者所有<br /><a className="underline" href="https://github.com/adrianhajdin/award-winning-website" target="_blank" rel="noreferrer">原版开源样板 / JavaScript Mastery</a></p>
    </div>
  </footer>
);
export default Footer;
