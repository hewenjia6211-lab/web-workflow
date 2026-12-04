# LABUBU · 怪可爱游乐场

React + Vite + TypeScript + Tailwind CSS + Matter.js + Framer Motion + canvas-confetti + lucide-react。奶油波普视觉，独立设计；非官方互动概念演示。

## 启动

在 PowerShell 中：

```powershell
Set-Location -LiteralPath 'D:\Codex\orders\labubu-pop-playground'
$env:npm_config_cache = "$PWD\.npm-cache"
$env:TEMP = "$PWD\.tmp"
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Path '.tmp' -Force | Out-Null
npm.cmd ci --no-audit --no-fund
npm.cmd run dev -- --port 5188 --strictPort
```

开发地址：`http://127.0.0.1:5188/`。构建：`npm.cmd run build`；生产预览：`npm.cmd run preview -- --port 5188 --strictPort`。这是 Vite 工程，应通过本地服务访问，不直接双击 TSX 或构建 HTML。

## 目录

- `src/App.tsx`：摇盒、点击/拖动撕条、图鉴、娃柜、穿搭、清单及本地模拟收据。
- `src/PhysicsPlayground.tsx`：14 枚真实碰撞贴纸，指针拖拽、落雨、重力切换及 resize。
- `src/ToyArt.tsx`：21 款风格插画，站/坐姿、9 颗牙、隐藏剪影；有本地原图时自动优先使用。
- `src/BagArt.tsx`：精细包型插画；摄影加载失败时明确提示并显示该示意。
- `src/data.ts`：三系列角色与抽取函数。
- `src/styles.css`：波普视觉与三端响应式。
- `public/images/`：可替换角色 PNG 插槽，详见目录内说明。
- `public/media/`：本地包袋摄影；`public/fonts/`：本地 Fredoka、Noto Sans SC 中文字形子集及许可（共 179712 字节字体）。
- `qa/`：验收预览图。
- `dist/`：构建成品。

## 真实范围与概率

全部拆盒均免费模拟；清单不付款、不发货、不创建真实订单。收集记录保存在当前浏览器的 localStorage。页面不播放音频。

用户提供的参考价 ¥99 / ¥594 与隐藏 1:72 作为本演示设定；本次未充分核实其为当前中国官方报价/三系列官方概率，不标为已核实。标准单抽：隐藏 1/72，每个常规 71/432。六连开：常规不重复，每整盒 1/72 概率替换其中一款为隐藏；这是明确的演示端盒规则，不冒充官方分布。欧皇模式单抽 50%，六连必出一只隐藏，记录附演示标识。

三系列英文款名与尺寸参考官方商品页；中文单款昵称沿用需求，未核实为官方译名。角色性格与摇盒手感是创作文案。所有矢量角色均为风格示意，不是商品实拍。LABUBU、THE MONSTERS 等权利归相应权利人；不代表品牌授权或联名。

官方资料：

- https://www.popmart.com/us/products/675/the-monsters-exciting-macaron-vinyl-face-blind-box
- https://www.popmart.com/us/products/1372/the-monsters-have-a-seat-vinyl-plush-blind-box
- https://www.popmart.com/us/products/2155/the-monsters-big-into-energy-series-vinyl-plush-pendant-blind-box

## 本地摄影来源

以下为 Unsplash 包型/穿搭摄影参考，不宣称特定品牌、材质或明星同款。文件在本次浏览器验收中均成功解码。

| 文件 | 大小（字节） | 来源 |
| --- | ---: | --- |
| `bag-tote.jpg` | 234520 | https://images.unsplash.com/photo-1590874103328-eac38a683ce7 |
| `bag-leather.jpg` | 97162 | https://images.unsplash.com/photo-1548036328-c9fa89d128fa |
| `bag-denim.jpg` | 145211 | https://images.unsplash.com/photo-1553062407-98eeb64c6a62 |

摄影许可：https://unsplash.com/license 。原始图中的商标、人物或其他第三方权利不由本项目另行授予。角色原图没有下载官方图片，默认使用自绘矢量。

开源引擎：https://github.com/liabru/matter-js （MIT），礼花：https://github.com/catdad/canvas-confetti （ISC）。
