# OPPO Enco Free4 · 静听，自己。

原创 React + TypeScript + Vite 电影式交互概念。独立设计，非 OPPO 官方商城。

项目目录：`D:\Codex\orders\oppo-enco-free4-film`。

## 启动

在项目目录打开 PowerShell：

```powershell
$env:TEMP="$PWD\.tmp"
$env:TMP=$env:TEMP
$env:npm_config_cache="$PWD\.npm-cache"
npm.cmd install
npm.cmd run dev
```

默认开发地址为 `http://127.0.0.1:4175/`；占用时以终端实际输出为准。Windows 使用 `npm.cmd`，不需要修改 PowerShell 执行策略。

```powershell
npm.cmd run build
npm.cmd run preview -- --port 4175
```

这是 Vite 模块工程，请使用本地服务预览，不能通过双击源码 HTML 运行。

## 已实现

- GSAP + Lenis 单 ticker 同步；2600px 吸顶跑道与四幕文字、产品摄影推进。
- 共享 ticker 的环形声场与阻尼声波；降噪、关闭、通透三模式。
- 默认静音；主动开启后用 Web Audio 合成低音量氛围噪声，切换时平滑调整增益及滤波。
- 非对称 Bento、鼠标 3D 倾斜、滚动几何遮罩和银白章节。
- 三语三场景固定句库、打字机呈现、三色与参考价格联动。
- 选购抽屉、键盘焦点约束、姓名/手机号/地址校验、数量价格联动、随机电子凭证、复制回执。
- 手机抽屉导航、触控布局、减少动态效果设置适配。

## 资源

所有运行用图片和字体已本地化，素材来源见 `public/media/SOURCES.md`。

| 图片 | 大小 | 尺寸 |
| --- | ---: | --- |
| earbuds-dark.jpg | 333,864 bytes | 2000 × 1333 |
| earbuds-detail.jpg | 112,811 bytes | 1600 × 900 |
| listening-life.jpg | 214,096 bytes | 1600 × 1067 |
| earbuds-light.jpg | 98,273 bytes | 1800 × 1200 |

图片均大于 15KB，并经 Sharp 完整解码。字体在 `public/media/fonts/`，附 SIL OFL 许可。

## 实际边界

摄影为 Unsplash 耳机与听音氛围素材，并非 OPPO Enco Free4 外观实拍。配色仅为滤镜氛围预览，不是产品色卡。页面在图旁直接标注，未将其他耳机冒称为 Free4。

没有提供真实产品影片。将有使用权的 `hero-film.mp4` 放在 `public/media/`，开发模式刷新会识别并启用静音滚动控帧。生产部署需重新 `npm.cmd run build`。未在真实产品影片上验证帧定位表现。

声学实验台的 86/31/58dB 是场景演示数值，不是实测，更不意味着耳机对所有声音均衰减 55dB。翻译为三语固定例句，不调用在线服务。

预定仅生成本地演示凭证，不会付款、下单、上传个人信息或联系 OPPO。未接入交易后端。价格采用参考价，实际销售以商城为准。Air4 Pro 与 Free4 分别为 2024、2025 年产品，非同期机型。

## 回归验证

```powershell
$env:TEMP="$PWD\.tmp"
$env:TMP=$env:TEMP
node scripts/verify.mjs
```

依赖本机 Edge；在 1440/768/390px 测试滚动四幕、三档降噪、音频开关、三语句库、配色价格、表单无效输入拒绝与有效凭证、图片解码、横向溢出和浏览器错误。测试输出与预览图仅保留在本项目 `.tmp/`，不进入部署包。
