window.PORTFOLIO_CONTENT = {
  scenes: [
    {
      year: "2018", period: "2018.09 – 2022.06",
      place: ["北京 · 计算机科学与技术", "Beijing · Computer Science"],
      title: ["北京语言大学 · 计算机科学与技术本科", "Beijing Language and Culture University · Computer Science"],
      story: ["我从算法、数据结构和编程开始学习如何解决问题，后来又在 2022 年 9 月至 2023 年 7 月修读国际贸易与政治第二学位。", "I studied algorithms, data structures and programming, then pursued a second degree in International Trade and Politics from Sep 2022 to Jul 2023."]
    },
    {
      year: "2022", period: "2022.09 – 2022.11",
      place: ["北京 · 小米手机", "Beijing · Xiaomi"],
      title: ["小米 · 手机产品实习生", "Xiaomi · Mobile product intern"],
      story: ["我用 SQL 和 Python 清洗数据，用 FineBI 整理图表。针对小米 12 Pro 等机型的相机反馈，我参与梳理曝光问题，跟进研发和测试团队的版本优化。", "I cleaned data with SQL and Python, built views in FineBI and worked with engineering and QA to follow up on camera exposure feedback for phones including Xiaomi 12 Pro."]
    },
    {
      year: "2024", period: "2024 – 2026.06",
      place: ["荷兰 · 莱顿大学", "Netherlands · Leiden University"],
      title: ["莱顿大学 · 人工智能硕士", "Leiden University · MSc in Artificial Intelligence"],
      story: ["在荷兰读人工智能硕士，我开始把注意力从模型分数转向实验设计：数据怎么分，基线怎么选，怎样才能知道改动真的有用。", "During my master’s in the Netherlands, I focused on experimental design: how to split a dataset, pick a baseline, and tell whether a change really helped."]
    },
    {
      year: "2025", period: "2025.09 – 2026.03",
      place: ["莱顿 · 细胞研究室", "Leiden · Cell imaging lab"],
      title: ["莱顿大学 · 生物图像识别与分割科研实习", "Leiden University · Biomedical imaging research intern"],
      story: ["我在显微图像里研究心肌细胞分割，分别评估定位和轮廓预测。硕士课题的第一作者短论文获 IEEE BIBM 2026 录用。", "I evaluated localization and segmentation separately in heart cell microscopy. My first-author short paper from this work was accepted at IEEE BIBM 2026."],
      url: "cellsam.html"
    },
    {
      year: "2026", period: "2026",
      place: ["独立产品 · 问山河与糖宠照护", "Independent products · Travel & pet care"],
      title: ["独立产品 · 问山河、糖宠照护", "Independent products · Wenshanhe and Pet Diabetes Care"],
      story: ["我把旅行前的犹豫做成一张能收藏的地点卡，把养宠人的日常记录整理成复诊时间线。两个产品都可以在浏览器里直接体验。", "I built collectible travel cards for undecided travelers and a care timeline that pet owners can bring to the vet. Both run in the browser."],
      url: "#projects"
    }
  ],
  charts: {
    // Model name, PQ@0.5, F1. All rows use the held-out test split.
    oracle: [["Three-channel CellSAM",0.691,0.981],["BF-only CellSAM",0.659,0.960],["MedSAM",0.576,0.834],["CellSAM",0.434,0.636],["SAM ViT-B",0.286,0.492]],
    e2e: [["Adaptive",0.417,0.649],["DAPI-CM",0.398,0.617],["Standard fine-tuning",0.266,0.410],["Cellpose v4",0.120,0.182],["CellSAM",0.003,0.003]]
  },
  destinations: [
    ["mt-siguniang", "四川", "四姑娘山", "Sichuan", "Mt. Siguniang"],
    ["mogao", "甘肃", "莫高窟", "Gansu", "Mogao Caves"],
    ["zhangye", "甘肃", "张掖丹霞", "Gansu", "Zhangye Danxia"],
    ["pingyao", "山西", "平遥古城", "Shanxi", "Pingyao"]
  ],
  skills: [
    {
      id: "context",
      index: "01",
      title: "Context Bridge",
      enTitle: "Context Bridge",
      summary: "换个对话继续工作，把目标、已做的决定和下一步一起交接。",
      enSummary: "Carry goals, decisions and next steps into a new chat.",
      exampleLabel: "任务交接示例",
      enExampleLabel: "Sample handoff",
      example: "问山河 · 地点卡收藏",
      enExample: "Wenshanhe · Saving cards",
      sample: [
        ["已完成","Done","首页可以摇签，抽到地点后能收卡。","The draw opens a destination and lets you save the card."],
        ["待验证","Check","手机上连续两次抽到同一地点，收藏数量不应重复增加。","On mobile, drawing the same destination twice should not increase the collection count."]
      ]
    },
    {
      id: "ai-frontier-digest",
      index: "02",
      title: "AI Frontier Digest",
      enTitle: "AI Frontier Digest",
      summary: "从实验室和开发者的原文里，整理一份带出处的中文 AI 简报。",
      enSummary: "Read a Chinese digest of AI updates linked to the original sources.",
      exampleLabel: "简报示例",
      enExampleLabel: "Example digest",
      example: "Segment Anything · 2023.04.05",
      enExample: "Segment Anything · 2023.04.05",
      href: "https://arxiv.org/abs/2304.02643",
      sample: [
        ["新进展","Release","Meta 的 SAM 能根据提示分割图像，并提供了预训练模型。","Meta released a pretrained model for promptable image segmentation."],
        ["我的问题","Question","在细胞边界模糊的图像上，提示框偏移多少会影响结果？","How far can a prompt box shift before it affects a faint cell boundary?"]
      ]
    },
    {
      id: "persona-research-lab",
      index: "03",
      title: "Persona Research Lab",
      enTitle: "Persona Research Lab",
      summary: "把用户画像和使用场景写成访谈提纲，列出需要核实的假设。",
      enSummary: "Turn user profiles and scenarios into interview questions and testable assumptions.",
      exampleLabel: "访谈示例",
      enExampleLabel: "Example interview question",
      example: "糖宠照护 · 准备复诊的宠物家长",
      enExample: "Pet Diabetes Care · Preparing for a vet visit",
      sample: [
        ["假设","Hypothesis","记录分散在不同地方，复诊前很难找全。","Owners might struggle to collect records from multiple places."],
        ["访谈","Interview","上次带宠物复诊时，你是从哪里找出前一周的记录的？","When you took your pet to the vet last time, where did you look for the previous week’s records?"]
      ]
    },
    {
      id: "project-motion-preview",
      index: "04",
      title: "Project Motion Preview",
      enTitle: "Project Motion Preview",
      summary: "从一段操作记录里挑出关键步骤，做成几秒钟的动效预览。",
      enSummary: "Pick the key steps in a recording for a short animated preview.",
      exampleLabel: "分镜示例",
      enExampleLabel: "Sample storyboard",
      example: "把一次旅行发现剪成四幕：摇签、揭晓地点、翻开山河卡、收入收藏。",
      enExample: "The travel preview follows a draw, a destination reveal, a card flip and a new entry in the collection."
    }
  ],
};
