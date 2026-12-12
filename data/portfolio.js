export const profile = {
  name: "JADA",
  title: "JADA ELSEWHERE",
  photo: "assets/jada-photo.jpg",
  aboutHeading: "ABOUT ME",
  identity: "DIGITAL MEDIA ART — ART & TECHNOLOGY",
  biography: [
    {
      label: "IMAGINE",
      title: "我从理所当然之处开始",
      body: "数字媒体艺术家，以数字影像、3D建模与动画为主要媒介，围绕身体、自我意识、性别与生育等议题展开创作。"
    }
  ],
  archive: [
    { title: "SELF AMUSEMENT PARK", year: "2025", slug: "self-amusement-park" },
    { title: "COVENANTER / 契", year: "2025", slug: "covenanter" },
    { title: "BOUNDLESS CRADLE / 无界摇篮", year: "2025", slug: "boundless-cradle-web" },
    { title: "BOUNDLESS CRADLE / 无界摇篮", year: "2026", slug: "boundless-cradle-installation" }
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
    description: "人的自我意识始于第一次在镜中认出自己。我的作品借拉康的镜像阶段，把自我意识的完善和精神自我的观察做成可视化。",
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
    description: "作品用可交互的网页和建模呈现一个免于性别与生育社会化的未来社群，这是《无界摇篮》的初版作品。",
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
    description: "这是《无界摇篮》的二代最终作品。影像用3D建模构建与呈现这个去性别化的未来社区。",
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
