export const profile = {
  name: "JADA",
  title: "JADA ELSEWHERE",
  photo: "assets/jada-photo.jpg",
  aboutHeading: "ABOUT ME",
  identity: "DIGITAL MEDIA ART — ART & TECHNOLOGY",
  biography: [
    {
      label: "OBSERVE",
      title: "从好奇开始。",
      body: "我喜欢追问熟悉事物背后的陌生一面。一个问题、一束光，或一种尚未命名的情绪，都可能成为创作的起点。"
    },
    {
      label: "IMAGINE",
      title: "我从理所当然之处开始",
      body: "数字媒体艺术家，以数字影像、3D建模与动画为主要媒介，围绕身体、自我意识、性别与生育等议题展开创作。"
    },
    {
      label: "CONNECT",
      title: "为连接留白。",
      body: "好的数字体验不是更多，而是恰到好处。期待与愿意一起探索未知的人，创造一点新的可能。"
    }
  ],
  archive: [
    { title: "SELF AMUSEMENT PARK", year: "2025", slug: "self-amusement-park" },
    { title: "COVENANTER / 契", year: "2025", slug: "covenanter" },
    { title: "BOUNDLESS CRADLE / 无界摇篮", year: "2025", slug: "boundless-cradle-web" },
    { title: "BOUNDLESS CRADLE / 无界摇篮", year: "2026", slug: null }
  ]
};

export const projects = [
  {
    slug: "covenanter",
    id: "project-01",
    theme: "covenanter",
    title: "契 COVENANTER",
    titleParts: ["契", "COVENANTER"],
    menuTitle: "契 COVENANTER",
    subtitle: "PROCESSING × AFTER EFFECTS",
    description: "动画以部落绘制图腾、举行献祭来呼应黑暗神灵为线索，说明仪式既是信仰的外在显现，也是确立文化认同与共同体意识的机制。",
    detailSubtitle: "A STUDY OF IMAGE, TEXTURE & TIME",
    category: "EXPERIMENTAL FILM",
    year: "2025",
    code: "G_001",
    figure: "FIG. 01 — COVENANTER",
    video: "assets/videos/project-01.mp4",
    poster: "assets/projects/project-01.jpg",
    palette: { surface: "#68413d", accent: "#c58f86", card: "#74504a" }
  },
  {
    slug: "self-amusement-park",
    id: "project-02",
    theme: "amusement",
    title: "SELF AMUSEMENT PARK",
    titleParts: ["SELF", "AMUSEMENT", "PARK"],
    menuTitle: "SELF AMUSEMENT PARK",
    subtitle: "TOUCHDESIGNER × PREMIERE",
    description: "以镜面、灰度景观与暖色道具构成的实验影像，在现实场景与个人观看之间搭建一座游乐场。",
    detailSubtitle: "A PLAYGROUND BETWEEN IMAGE AND SELF",
    category: "EXPERIMENTAL FILM",
    year: "2025",
    code: "G_002",
    figure: "FIG. 02 — SELF AMUSEMENT PARK",
    video: "assets/videos/project-02.mp4",
    poster: "assets/projects/project-02.jpg",
    palette: { surface: "#51463c", accent: "#c3ad94", card: "#65594d" }
  },
  {
    slug: "boundless-cradle-web",
    id: "project-03",
    theme: "cradle-web",
    title: "BOUNDLESS CRADLE 01 / WEB",
    titleParts: ["BOUNDLESS", "CRADLE", "01"],
    menuTitle: "BOUNDLESS CRADLE 01 / WEB",
    subtitle: "BOUNDLESS CRADLE 01 / WEB EXPERIENCE",
    description: "《无界摇篮》的网页体验演示，以轻雾般的界面、细线结构与冷青色调呈现作品的数字空间。",
    detailSubtitle: "AN INTERACTIVE DIGITAL SPACE",
    category: "WEB EXPERIENCE",
    year: "2025",
    code: "G_003",
    figure: "FIG. 03 — BOUNDLESS CRADLE / WEB",
    video: "assets/videos/project-03.mp4",
    poster: "assets/projects/project-03.jpg",
    palette: { surface: "#3f4a46", accent: "#a7bbb2", card: "#4b5a55" }
  },
  {
    slug: "boundless-cradle-installation",
    id: "project-04",
    theme: "cradle-installation",
    title: "BOUNDLESS CRADLE 02 / INSTALLATION",
    titleParts: ["BOUNDLESS", "CRADLE", "02"],
    menuTitle: "BOUNDLESS CRADLE 02 / INSTALLATION",
    includeInDirectory: false,
    subtitle: "BOUNDLESS CRADLE / INSTALLATION FILM",
    description: "《无界摇篮》空间影像，以红色管状结构环绕身体，营造包裹、漂浮而带有亲密感的装置空间。",
    detailSubtitle: "AN INSTALLATION FILM",
    category: "INSTALLATION FILM",
    year: "2025",
    code: "G_004",
    figure: "FIG. 04 — BOUNDLESS CRADLE",
    video: "assets/videos/project-04.mp4",
    poster: "assets/projects/project-04.jpg",
    palette: { surface: "#5d3c43", accent: "#c89ca4", card: "#69484f" }
  }
];