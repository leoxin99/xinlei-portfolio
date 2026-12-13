# 雷鑫 / Xin Lei

[个人网站](https://xinlei99.com/) · [研究](https://xinlei99.com/cellsam.html) · [产品](https://xinlei99.com/#projects) · [工具](https://xinlei99.com/#system) · [经历](https://xinlei99.com/#about)

[![Leo 和露露的 3D 工作室](assets/studio/cover.jpg)](https://xinlei99.com/)

## 研究

**Biology-Prior Prompt Generation and Decoder Adaptation for hiPSC-CM Instance Segmentation**

Xin Lei, Lu Cao · IEEE BIBM 2026 · Short Paper · [录用名单 B2378](https://www3.cs.stonybrook.edu/~bibm2026/BIBM2026_Accepted_Papers.html#:~:text=B2378)

[CellSAM 交互图解](https://xinlei99.com/cellsam.html)将问题拆成两部分：已知细胞位置，能否画准轮廓？模型自己找细胞时，又会漏掉哪些？页面可比较原图、人工标注、基线和适配结果，以及同一批测试图像上的 PQ 和 F1。对照图取自论文，数据源自 Allen Institute for Cell Science。

## 产品与工具

- [问山河](https://wenshanhe.xinlei99.com/)：摇签发现目的地，收藏山河卡，再用行程助手安排行程。[行程助手源码](https://github.com/leoxin99/PixelTravelMap)
- [糖宠照护](https://xinlei99.com/pet-diabetes-care-log/)：记录宠物饮食、血糖、用药和日常观察，整理成复诊报告。[产品设计思路](https://xinlei99.com/pet-diabetes.html)
- [工作台与工具](https://xinlei99.com/#system)：任务交接、AI 简报、用户调研及交互动效分镜示例。

## 站点实现

静态 HTML、CSS 和 JavaScript，中文与英文共用页面和交互。GitHub Pages 从 `main` 根目录发布。首页可直接打开 `index.html`；本地运行独立的糖宠应用需使用 HTTP，例如 `python -m http.server 8000 --bind 127.0.0.1`。

| 文件 | 用途 |
| --- | --- |
| `index.html`、`cellsam.html`、`pet-diabetes.html` | 首页、论文、产品案例 |
| `assets/content.js` | 经历、产品卡片、工具示例与实验数据 |
| `assets/site.js`、`assets/studio.css` | 双语、文章图解、产品交互与页面布局 |
| `assets/room.js` | 3D 视角、角色联动、时间轴和静态回退 |
| `assets/studio/` | Blender 网格和预渲染图、显微视野、卡面、原创音乐与本地字体 |
| `pet-diabetes-care-log/` | 独立运行的糖宠照护应用 |

工作室使用 Blender 制作、Three.js 渲染。首屏先显示静态渲染，浏览器空闲且场景可见时再加载实时模型。节流网络、减少动态效果或不支持 WebGL 2 时，仍可切换五个年份查看静态场景。配乐仅在主动开启后加载。

[Three.js](assets/studio/three-license.txt) · [Lucide](assets/lucide-license.txt) · [Manrope](assets/studio/manrope-license.txt) · [IBM Plex Mono](assets/studio/ibm-license.txt)
