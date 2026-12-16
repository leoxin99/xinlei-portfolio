# 雷鑫 / Xin Lei

[个人网站](https://xinlei99.com/) · [研究](cellsam.html) · [产品](index.html#projects) · [腕记](wrist/) · [手表助手](watch.html) · [经历](index.html#about)

[![Leo 和露露的 3D 旅程](assets/journey/cover.jpg)](https://xinlei99.com/)

## 研究

**Biology-Prior Prompt Generation and Decoder Adaptation for hiPSC-CM Instance Segmentation**

Xin Lei, Lu Cao · IEEE BIBM 2026（[CCF B 类会议](https://www.ccf.org.cn/Academic_Evaluation/Cross_Compre_Emerging/)）· Short Paper · [录用名单 B2378](https://www3.cs.stonybrook.edu/~bibm2026/BIBM2026_Accepted_Papers.html#:~:text=B2378)

[CellSAM 交互图解](cellsam.html)提供两组实验、六个显微视野。可滑动或并排比较原图、人工标注、基线和模型结果。全自动实验的基线为常规微调的检测器，给定标注框实验的基线为原版 CellSAM。对照图取自论文，数据源自 Allen Institute for Cell Science。

页面中“提高约 50%”是论文自动分割表中同一测试集上 DAPI-CM 相对于常规微调检测器的分割得分相对增幅，按（新得分 ÷ 基线得分 − 1）计算，约 49.6%。并非准确率增加 50 个百分点。标注复核中的候选区域仍需人工判定，不等于已确认的漏标，也未计入增幅。

## 产品

- [问山河](https://wenshanhe.xinlei99.com/)：摇签发现目的地，收藏山河卡，再用行程助手安排行程。[行程助手源码](https://github.com/leoxin99/PixelTravelMap)
- [糖宠照护](https://xinlei99.com/pet-diabetes-care-log/)：记录宠物饮食、血糖、用药和日常观察，整理成复诊报告。[产品设计思路](https://xinlei99.com/pet-diabetes.html)
- [腕记](https://xinlei99.com/wrist/) 可添加到手机主屏幕。支持手表助手单人 JSON、本机逐组修正、合成餐图估算演示及加密副本。公开站不接入私人手表，也不上传真实餐图。
- [手表助手](watch.html)：旋转两款手表，切换指标或日期，将训练与次日醒来时记录的睡眠对照。也可从[极光小屋](watch.html#cabin)切换档案，或在海湾与小屋之间往返。

手表页默认使用两份合成的示例记录。可从“档案”选择 [Watch Assistant 导出的归档或精简 JSON](https://github.com/leoxin99/watch-asistant/blob/main/docs/fjord.md)，上限 16 MB。原始 FIT、Health XML 等请先在源项目中转换。页面只在内存中处理相关字段，不上传或持久化档案。刷新或恢复示例可清除导入的记录。周均值忽略不可用的日期，图中断线表示缺测。运动后睡眠按运动日与次日起床日匹配，不据此判断因果关系。

## 站点实现

静态 HTML、CSS 和 JavaScript，中文与英文共用页面和交互。GitHub Pages 从 `main` 根目录发布。首页可直接打开 `index.html`。糖宠照护使用独立项目的 `npm run build:portfolio` 构建，可通过 `pet-diabetes-care-log/index.html` 在本地预览。示例数据只在当前页面内存中；个人日记保存在当前浏览器，换网址、设备或清理浏览器前请先导出备份。

| 文件 | 用途 |
| --- | --- |
| `index.html`、`cellsam.html`、`pet-diabetes.html` | 首页、论文、产品案例 |
| `assets/content.js` | 双语经历、旅行卡片与产品内容 |
| `assets/site.js`、`assets/studio.css` | 双语、文章图解、产品交互与页面布局 |
| `assets/journey.js`、`assets/explore.css` | 加载与回退、相机、手势、射线拾取、步行、滑轨与自动旅程 |
| `assets/devices.js`、`assets/journey/{hardware,handset,wrist}.js` | 按需加载的手表和手机模型、拆分与检查 |
| `wrist/` | 腕记。静态资源缓存仅覆盖这个目录下的公开文件。发布新版本时更新 `sw.js` 版本号。代码与解剖模型见[来源与许可](wrist/credits.html)。 |
| `watch.html`、`assets/watch.js`、`assets/watch.css` | 本地档案、运动和睡眠分析、手表投影 |
| `assets/journey/cabin.js` | 极光小屋及海湾场景，改编自 [Watch Assistant](https://github.com/leoxin99/watch-asistant)（MIT） |
| `assets/journey/scenery.js` | 五站建筑和四段过渡地形、人物与露露的骨骼动画 |
| `assets/journey/` | Three.js 本地构建、角色网格、五张透明 WebP、分享图 |
| `assets/fields/` | 原图、标注、适配模型与两种实验各自的基线，放大时才使用 `-full` 版本 |
| `assets/studio/` | 原工作室素材、显微图通道、卡面、原创音乐与本地字体 |
| `pet-diabetes-care-log/` | 独立运行的糖宠照护应用 |

旅程从北京故宫午门出发，依次经过小米、莱顿大学和显微成像实验室，最后在开发工作台前坐下。模型是经历的缩影，不是地理复刻。场景由 Three.js 在浏览器里生成，人物与猫沿用原 Blender 工程并重新绑定动作。首屏先显示静态渲染，浏览器空闲且场景可见时再加载实时模型。节流网络、减少动态效果或不支持 WebGL 2 时，仍可切换五个年份查看静态场景。配乐《Canal, 06:40》仅在主动开启后加载。

点亮午门、在小米影像实验室调曝光拍明信片、查看莱顿画架和摆钟背后的人物、切换三种显微通道，或跟着工作台上的泰迪打开糖宠照护。明信片只使用当前 3D 画面，不访问设备摄像头。画架与摆钟是人物线索，并非历史文物复原。

在首页选择“进入场景”，拖动旋转，双指缩放，点地面或用 WASD 在步道内移动。每站都可直接点实物，也可用场景下方的按钮。点 Leo 会挥手，点露露会抬爪；启用减少动态时改为聚焦。按 Esc 先关闭弹层，再退出场景。

在[极光小屋](watch.html#cabin)点左上角视角按钮，或让场景获得焦点后双击空格或回车，切换第一人称。左右方向键在 Leo、Carrie 和露露之间切换，拖动画面转头，WASD、上下方向键或触控摇杆移动，Q/E 转向。小屋与栈桥分别记住三位角色的站位、朝向和缩放，再次选择当前地点可复位。Esc 返回全景。露露没有手表，查看健康投影时沿用最近选择的人物档案。

场景参考：[故宫博物院 · 午门](https://www.dpm.org.cn/explore/building/236454.html)、[莱顿大学 · 爱因斯坦与埃伦费斯特](https://top450.universiteitleiden.nl/en/items/het-ehrenfesthuis)、[莱顿市 · De Valk 风车](https://gemeente.leiden.nl/over-gemeente-leiden/molen-de-valk/)。[爱因斯坦 1921 年照片](https://commons.wikimedia.org/wiki/File:Einstein_1921_by_F_Schmutzer.jpg)由 Ferdinand Schmutzer 摄影，公有领域。猫洞为创作情节。手机互动参考 [Xiaomi 18 Pro Max](https://www.mi.com/prod/xiaomi-18-pro-max/specs) 的外观，内部为结构示意，与实习期间分析的机型无关。

莱顿人物：[大学图书馆特展](https://webpresentations.universiteitleiden.nl/s/Rembrandt/page/welcome)、[惠更斯生平](https://mathshistory.st-andrews.ac.uk/DSB/Huygens.pdf)。[伦勃朗自画像](https://commons.wikimedia.org/wiki/File:Rembrandt_van_Rijn_-_Zelfportret.jpg)与 [Caspar Netscher 画的惠更斯](https://commons.wikimedia.org/wiki/File:Caspar_Netscher_-_Christiaan_Huygens,_the_astronomer,_1671.jpg)为公有领域作品。

[Three.js](assets/studio/three-license.txt) · [Lucide](assets/lucide-license.txt) · [Manrope](assets/studio/manrope-license.txt) · [IBM Plex Mono](assets/studio/ibm-license.txt)
