# HR 黑绷带 50PX — The Art of Recovery

原创电影叙事交互设计：React + TypeScript + Vite + Tailwind CSS + GSAP/ScrollTrigger + Lenis + Framer Motion + lucide-react。

## 本地运行

在 PowerShell 中执行：

```powershell
Set-Location 'D:\Codex\orders\hr-black-bandage-50px'
$env:TEMP = "$PWD\.cache\tmp"
$env:TMP = $env:TEMP
npm.cmd install
npm.cmd run dev -- --host 127.0.0.1 --port 5178
```

构建：`npm.cmd run build`。生产预览：`npm.cmd run preview -- --host 127.0.0.1 --port 4178`。源码检查：`npm.cmd run lint`。
项目 .npmrc 将 npm 缓存固定到 .cache/npm。所有工程、依赖、素材及测试缓存均在本项目目录内。

## 已实现

- 八章节：电影首屏、配方实验台、护理日志、微距质地、日夜护理、搭配工具、奢宠柜台、收尾。
- 2800px GSAP 吸顶跑道、四幕叙事、Lenis/GSAP 单循环；尊重降低动态效果偏好。
- 三档配方示意 Canvas、四成分笔记弹窗，不编造渗透指数。
- 四场景护理日志、1/7/28 天笔记、鼠标/触控对比帘；同一照片光线示意，不伪造临床对照。
- 2.5 倍质地放大镜、大图弹窗、三步涂抹指南。
- 日夜切换、护理路径、3D Bento 倾斜展墙、共研档案。
- 三步规则搭配工具，展示所选清单与合计，一键整套加购。
- 四规格计价、中英文刻字、礼袋加减/删除/满赠门槛、校验表单、随机编码电子礼函。
- 音频默认不创建 AudioContext；主动点击才温和启用，可随时静音。

## 媒体资产

六张摄影已本地化，均大于 15KB 且已验证完整解码。来源和许可页面记录在 public/media/manifest.json。

| 文件 | 大小 | 用途 |
| --- | ---: | --- |
| jar.jpg | 488 KB | 无标签黑色护肤瓶罐造型参考 |
| macro.jpg | 2209 KB | 质地微距与放大镜 |
| face.jpg | 121 KB | 护理人像与影像对比帘 |
| model.jpg | 116 KB | 搭配造型参考 |
| serum-study.jpg | 363 KB | 精华造型参考 |
| mountain.jpg | 293 KB | 共研故事的风景编辑配图 |

Cormorant Garamond 正体/斜体、Noto Serif SC 已本地化为三份 WOFF2，约 327 KB。页面加载无外部 CDN 请求。
照片均为独立造型或生活方式参考，不冒充 HR 产品实拍、诊所实景或临床功效证据。
重新获取：`node scripts/sync-media.mjs`。只更新字形子集：`node scripts/sync-media.mjs --fonts-only`。

## 可选视频

当前未提供真实视频，使用摄影与 Canvas 微粒模式。放入 public/media/hero-luxury.mp4 后重新启动开发服务器或重新构建，即自动启用滚轮控帧。该视频轨尚无真实素材可验收。无视频时不请求不存在的文件。

## 数据与演示边界

核验来源：https://www.helenarubinstein.co.uk/skincare/by-franchise/replasty/replasty-age-recovery-night-50px/HR-000120.html

- 50% 是原料溶液添加量，不是纯活性含量。
- +22% 紧致、+37% 张力、+11% 轮廓采用上述官方页面同组标注：47 位亚洲志愿者、2 个月测试，不写成 28 天结果。
- 成分词典不冒充当地在售产品完整 INCI。人民币价格、刻字、满赠为任务参考值，未对接官方价格或承诺。
- 护理搭配使用预设规则，不是 AI 医疗诊断，不生成医疗处方。
- 独立交互概念，非官方商城。收件信息只在当前页面内存使用；不付款、不通知商家、不发货。刷新后礼袋清空。

## 浏览器验收

`node scripts/verify.mjs`：1440/768/390px，覆盖四幕滚动、配方切换、弹窗、对比帘、放大、日夜切换、三步搭配、规格/刻字、数量/满赠、表单/无效手机、礼函、移动菜单、图片/溢出/控制台/默认静音。
`node scripts/final-audit.mjs`：补充完整解码、默认无音频、主动音频开关、空白姓名拦截、零外部加载。
设置 TEST_URL 可指向生产预览端口。这两个脚本使用本机 Chrome 路径；换电脑时可修改 executablePath，测试缓存始终保留在项目 .cache。

## 开源底座

从 Vite 官方 React TypeScript 模板初始化：https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts 。视觉布局与业务交互为本项目新建。摄影、字体和依赖分别遵循各自许可；商标归原权利人。
