# 柔 — 个人作品集网站

一个无需安装依赖的响应式动态作品集，使用原生 HTML、CSS 与 ES Modules 实现。首页按需从 jsDelivr 加载 Three.js；图片和模型素材保存在本地，作品内容集中在本地数据模块并由页面组件渲染。

## 本地预览

在项目目录运行本地服务器（首页 3D 模块需要 HTTP 与网络连接）：

```powershell
python -m http.server 8000
```

随后访问 `http://localhost:8000`。

## 页面内容

- 全屏实验式加载开场：完整渐变圆盘、独立鼠标跟随的 `DISCOVER` 核心、终端文字、动态百分比与细微星点；加载完成后会停留，点击 `DISCOVER` 才揭开首页
- Hero 鼠标波纹、章节滚动文字逐字显现与章节背景渐变过渡
- 固定导航、带悬停预览的全屏菜单、声音开关
- 由项目数据动态生成的精选作品章节、全屏导航入口与通用详情页
- 随滚动变化的个人介绍叙事
- 由纵向滚动驱动的横向灵感档案
- 可切换布局的视觉图库
- 波纹线条互动页脚、`SUBMIT IDEA` 联系表单弹窗与外链

## 个性化

- 作品、关于页简介、照片路径与归档顺序统一维护在 `data/portfolio.js`。About Me 照片由 `profile.photo` 指定，替换照片时更新该路径；图片会以圆形 `object-fit: cover` 展示。首页导航、作品章节与通用详情页从项目数组生成；About Me 目录沿用归档顺序，未手动列入归档的新项目会自动追加。新增作品时不需要复制 HTML 卡片。
- 每个作品对象需要 `slug`、`id`、`theme`、`title`、`menuTitle`、`subtitle`、`description`、`year`、`code`、`figure`、`video`、`poster` 和 `palette`。`palette.surface`、`palette.accent` 与 `palette.card` 控制作品章节的低饱和背景、强调色与卡片色；章节背景会随滚动在 About Me 与相邻作品之间平滑过渡。`titleParts` 可选，用于控制展示标题的分行；`detailSubtitle` 可选，省略时使用 `subtitle`。视频与海报使用相对网站根目录的路径。`slug` 用于通用详情地址，例如 `projects/detail.html?slug=covenanter`；将 `includeInDirectory` 设为 `false` 可仅从 About Me 目录隐藏该项目。
- 页面渲染逻辑位于 `components/Portfolio/PortfolioContent.js`，交互逻辑位于 `script.js`，样式仍由 `styles.css` 与 `projects/project-pages.css` 管理。无需安装依赖；新增作品媒体文件后，在数据模块增加对应条目即可。
- 这是本地文件驱动的动态展示，不包含登录后台、数据库或在线 CMS。内容更新需要编辑 `data/portfolio.js` 并重新部署网站。
- 加载体验由 `preloader.js` / `preloader.css` 编排，完整渐变圆盘组件位于 `circular-loader.js` / `circular-loader.css`。独立的 `<discover-cursor>` 位于 `components/DiscoverCursor/`，黑色核心与渐变底盘同步随进度扩张，约 80% 进度时开始显示 `DISCOVER`；可调整 `diameter`、`text-size`、`max-movement`（默认 25px）、`smoothing` 与 `animation-duration`。光标停止后核心会平滑回到中心，触屏设备保持居中，减少动态效果设置会关闭跟随。页面不会因等待而自动进入，只有点击 `DISCOVER` 才播放揭页动画。背景星点组件位于 `components/PreloaderStars/`，并会在减少动态效果时停用动画。在 `preloader.js` 的 `PRELOADER_CONFIG` 调整进度/揭页时长、字符与行间隔、两侧文字和标语延迟；在 `preloader.css` 调整文字与揭页样式；在圆盘 CSS 变量调整颜色，并通过 `<circular-loader>` 的 `size`、`animation-duration` 属性调整尺寸与旋转速度。
- 联系表单目前只做浏览器端校验与演示反馈，不会发送邮件。发布前请在 `script.js` 的 `contactForm` 提交处理处接入自己的表单服务或后端。
- 声音开关使用浏览器 Web Audio API 生成轻柔的合成氛围音；它不会播放外部音乐文件。

## JADA ELSEWHERE 首屏

- 首屏背景与模型分别位于 `assets/jada-background.png` 和 `assets/main-model.glb`；背景通过 cover 铺满视口，颜色蒙版透明度可在 `styles.css` 的 `.hero` 中调整 `--hero-wash-opacity`。
- 3D 舞台与低饱和粒子由 `components/HeroScene/HeroScene.js` 驱动。该组件按需从 jsDelivr 加载 Three.js 0.180.0，因此预览和发布时需要网络连接；GLB 本身仍从本地 assets 加载。
- 鼠标轨迹折射效果由独立 WebGL shader 实现，仅覆盖背景图上的鼠标路径。`components/HeroScene/HeroRipple.js` 顶部的 `RIPPLE_CONFIG` 可调强度、轨迹宽度/半径、速度、采样频率、衰减与折射位移。
- 标题滚动周期在 `styles.css` 的 `.hero` 中由 `--hero-title-duration` 控制（秒数越小，速度越快）；模型大小、鼠标偏转/悬浮幅度和粒子数量在 `HeroScene.js` 顶部 `SCENE_CONFIG` 中调整。
- 首屏使用 `assets/fonts/Overt.otf` 作为 Overt 展示字体，并保留窄体/Manrope 回退。
