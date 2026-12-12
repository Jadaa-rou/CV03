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
    longDescription: [
      "在我的创作中，我探讨仪式与信仰体系之间的深层联系，尤其是它们如何通过图腾和象征性行为被具象呈现。仪式作为信仰的外在显现，既是精神世界的映照，也是建立文化认同与共同体意识的机制。在我的动画影像中，部落成员通过绘制图腾纹样与举行献祭，与他们所信仰的神灵建立联结，尽管这些神并非光明的象征，而是黑暗的象征。这种神秘力量体现出仪式的复杂性，它既是向神灵求取力量的途径，也是人类最深层恐惧与欲望的显现。",
      "图腾作为精神纽带，把个体与神明相连，也把个体与彼此相连。部落成员通过参与仪式，触及自我与集体意识中更深层的部分。这不仅是信仰的表达，也是文化的传递与心理的投射。借助这种高度互动的叙事，我希望引导观众反思信仰体系中光明与黑暗、权力与脆弱之间的复杂交织，以及在当代世界中，仪式与信仰如何持续塑造我们对未知的理解与态度。"
    ],
    stills: [
      "assets/projects/covenanter-frame-01.png",
      "assets/projects/covenanter-frame-02.png",
      "assets/projects/covenanter-frame-03.png"
    ],
    detailSubtitle: "A STUDY OF IMAGE, TEXTURE & TIME",
    category: "EXPERIMENTAL FILM",
    year: "2025",
    code: "G_001",
    figure: "FIG. 01 — COVENANTER",
    video: "assets/videos/project-01.mp4",
    videoWebm: "assets/videos-webm/project-01.webm",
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
    longDescription: [
      "一个人的自我意识，始于他第一次在镜中认出自己。自我意识的出现，是人主动进行自我界定的结果，它使人有能力去探索和观察自身。我的作品借助拉康的镜像阶段概念，探讨自我意识与自我观察的统一。",
      "在一个人自我意识不断完善的道路上，对精神性自我的观察往往要经由他人来完成，也就是以他人为镜，透过他人来观察精神自我。处于无意识状态中的 “我”，也是我用来观察自己的一面镜子。自我的源头始终在外部，它以理想自我的虚像形式出现，而人又常常受困于现实，冲突便由此产生。此外，人的自我意识完善似乎并不依赖一个完整的身体，碎片化的身体通过 “镜像” 来弥补身体不协调的物理状态。因此，观察自身的最终去向，正是带着一个丰富的精神世界重新回到生活之中。",
      "我的作品涉及自我意识的完善，以及精神性自我观察的可视化。通过作品，我希望人们意识到，自我观察可以通过多种方式实现，而自我意识从萌生到完全确立的过程是美妙的。清晰地认识自己，是人生中的一个重要命题。"
    ],
    stills: [
      "assets/projects/park-frame-01.png",
      "assets/projects/park-frame-02.png",
      "assets/projects/park-frame-03.png"
    ],
    detailSubtitle: "A PLAYGROUND BETWEEN IMAGE AND SELF",
    category: "EXPERIMENTAL FILM",
    year: "2025",
    code: "G_002",
    figure: "FIG. 02 — SELF AMUSEMENT PARK",
    video: "assets/videos/project-02.mp4",
    videoWebm: "assets/videos-webm/project-02.webm",
    poster: "assets/projects/project-02.jpg",
    palette: { surface: "#51463c", accent: "#c3ad94", card: "#65594d" }
  },
  {
    slug: "boundless-cradle-web",
    id: "project-03",
    theme: "cradle-web",
    title: "BOUNDLESS CRADLE 01 / WEB",
    titleParts: ["BOUNDLESS", "CRADLE", "01", "/", "WEB"],
    menuTitle: "BOUNDLESS CRADLE 01 / WEB",
    subtitle: "BOUNDLESS CRADLE 01 / WEB EXPERIENCE",
    description: "作品用可交互的网页和建模呈现一个免于性别与生育社会化的未来社群，这是《无界摇篮》的初版作品。",
    longDescription: [
      "《无界摇篮》的第一代作品我选择用网页和建模来呈现我的概念。这个网页用于未来社群的成员向他们的前辈（也就是当下的我们）介绍他们的家。网页本身具有互动性，用它来讲解能让观众更 “沉浸”。我用建模呈现社群的风格与部分物品。"
    ],
    stills: [
      "assets/projects/cradle-web-frame-01.png",
      "assets/projects/cradle-web-frame-02.png",
      "assets/projects/cradle-web-frame-03.png"
    ],
    detailSubtitle: "AN INTERACTIVE DIGITAL SPACE",
    category: "WEB EXPERIENCE",
    year: "2025",
    code: "G_003",
    figure: "FIG. 03 — BOUNDLESS CRADLE / WEB",
    video: "assets/videos/project-03.mp4",
    videoWebm: "assets/videos-webm/project-03.webm",
    poster: "assets/projects/project-03.jpg",
    palette: { surface: "#3f4a46", accent: "#a7bbb2", card: "#4b5a55" }
  },
  {
    slug: "boundless-cradle-installation",
    id: "project-04",
    theme: "cradle-installation",
    title: "BOUNDLESS CRADLE 02 / INSTALLATION",
    titleParts: ["BOUNDLESS", "CRADLE", "02", "/", "INSTALLATION"],
    menuTitle: "BOUNDLESS CRADLE 02 / INSTALLATION",
    includeInDirectory: false,
    subtitle: "BOUNDLESS CRADLE / INSTALLATION FILM",
    description: "这是《无界摇篮》的二代最终作品。影像用3D建模构建与呈现这个去性别化的未来社区。",
    longDescription: [
      "《无界摇篮》构建了一个去性别化与社会化生养育的社区。第二代作品通过3D 建模与影像的方式，视觉化了这个名为“Boundless”的未来社区。在这个社区中，生育与养育不再被视为女性——即单性别的天然责任，而是变成一种由不分性别的集体所共同完成的行为。",
      "这个项目的灵感来源于我长期以来对于“母职神话”以及女性生育处境的关注。在现实社会中，生育和照护常常被自然化为女性必须承担的责任，这是导致权力隐性不平衡的深层根源。而以家庭为核心的现代社会组织形态则是这种不平等现象的最小单位。因此，我通过该项目，瓦解传统“家庭”观念，并对母职这种被视为神话的现象提出质疑。",
      "在boundless 社区的设定中，成员利用类生物传感网这个生物芯片，通过“集体心智”系统共享情感、经验与技能。“集体心智”可以说是一个靠成员的脑信息“活”起来的人工智能，它会完成分析、锻造、输送营养和监测个体这些与社区运转息息相关的工作。当社区的个体想要一个孩子时，他们的意愿会被“集体心智”接收，并与社区中历代成员重组后的DNA 共同锻造出一个新生命，随后由“集体心智”也就是所有人共同抚养。也就是说，生育和养育不再依赖女性身体，甚至可以说是人类的身体，而是变成一种基于集体协作的行为。",
      "之所以这样设定，是因为我希望从根本上拆解“女性天然负责生育与养育”的逻辑。在这个社区里，育儿者是所有人，而不再是固定的身份。孩子也不再属于某一个家庭，而是处于开放的照护网络中，由整个社区共同参与成长。这种设定并不是为了否定情感连接，而是试图重新分配原本集中在女性个体身上的责任与压力。"
    ],
    stills: [
      "assets/projects/cradle-installation-frame-01.png",
      "assets/projects/cradle-installation-frame-02.png",
      "assets/projects/cradle-installation-frame-03.png"
    ],
    detailSubtitle: "AN INSTALLATION FILM",
    category: "INSTALLATION FILM",
    year: "2025",
    code: "G_004",
    figure: "FIG. 04 — BOUNDLESS CRADLE",
    video: "assets/videos/project-04.mp4",
    videoWebm: "assets/videos-webm/project-04.webm",
    poster: "assets/projects/project-04.jpg",
    palette: { surface: "#5d3c43", accent: "#c89ca4", card: "#69484f" }
  }
];
