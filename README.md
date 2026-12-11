# 柔 — 个人作品集网站

一个无需安装依赖的响应式单页作品集框架，使用原生 HTML、CSS 与 JavaScript 实现。没有接入第三方脚本或图片服务；视觉素材以 CSS 和内嵌 SVG 绘制。

## 本地预览

直接用浏览器打开 `index.html`，或在项目目录运行：

```powershell
python -m http.server 8000
```

随后访问 `http://localhost:8000`。

## 页面内容

- 全屏实验式加载开场：完整渐变圆盘、独立鼠标跟随的 `DISCOVER` 核心、终端文字、动态百分比与细微星点；加载完成后会停留，点击 `DISCOVER` 才揭开首页
- Hero 鼠标波纹、章节滚动文字逐字显现与章节背景渐变过渡
- 固定导航、带悬停预览的全屏菜单、声音开关
- 仿仪表盘式作品展示区：圆形主视觉、随作品变色的底板、巨型标题与四个缩略卡位
- 两个可切换作品卡片与两个即将上线占位卡片
- 随滚动变化的个人介绍叙事
- 由纵向滚动驱动的横向灵感档案
- 可切换布局的视觉图库
- 波纹线条互动页脚、`SUBMIT IDEA` 联系表单弹窗与外链

## 个性化

- 修改 `index.html` 中的姓名、简介、章节文案、链接和社交账号。
- 修改 `script.js` 顶部的 `projects` 数据以替换作品名称、说明与主题；新增作品时同步调整 HTML 卡片和数组。
- 加载体验由 `preloader.js` / `preloader.css` 编排，完整渐变圆盘组件位于 `circular-loader.js` / `circular-loader.css`。独立的 `<discover-cursor>` 位于 `components/DiscoverCursor/`，黑色核心与渐变底盘同步随进度扩张，约 80% 进度时开始显示 `DISCOVER`；可调整 `diameter`、`text-size`、`max-movement`（默认 25px）、`smoothing` 与 `animation-duration`。光标停止后核心会平滑回到中心，触屏设备保持居中，减少动态效果设置会关闭跟随。页面不会因等待而自动进入，只有点击 `DISCOVER` 才播放揭页动画。背景星点组件位于 `components/PreloaderStars/`，并会在减少动态效果时停用动画。在 `preloader.js` 的 `PRELOADER_CONFIG` 调整进度/揭页时长、字符与行间隔、两侧文字和标语延迟；在 `preloader.css` 调整文字与揭页样式；在圆盘 CSS 变量调整颜色，并通过 `<circular-loader>` 的 `size`、`animation-duration` 属性调整尺寸与旋转速度。
- 联系表单目前只做浏览器端校验与演示反馈，不会发送邮件。发布前请在 `script.js` 的 `contactForm` 提交处理处接入自己的表单服务或后端。
- 声音开关使用浏览器 Web Audio API 生成轻柔的合成氛围音；它不会播放外部音乐文件。
