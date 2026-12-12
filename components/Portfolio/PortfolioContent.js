import { profile, projects } from "../../data/portfolio.js";

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function detailUrl(slug) {
  return `projects/detail.html?slug=${encodeURIComponent(slug)}`;
}

function renderMenuProjects() {
  const menu = document.querySelector("#project-menu-links");
  if (!menu) return;

  projects.forEach((project, index) => {
    const link = createElement("a", "menu-link");
    link.href = `#${project.id}`;
    link.dataset.preview = "work";

    const number = createElement("span", "menu-number");
    number.append(createElement("i", "", String(index + 2).padStart(2, "0")));
    link.append(number, createElement("span", "", project.menuTitle));
    link.append(createElement("span", "menu-link-en", `PROJECT ${String(index + 1).padStart(2, "0")}`));
    menu.append(link);
  });
}

function renderAboutDirectory() {
  const list = document.querySelector("#about-project-list");
  if (!list) return;

  const archivedSlugs = new Set(profile.archive.map((item) => item.slug).filter(Boolean));
  const directoryEntries = [
    ...profile.archive,
    ...projects
      .filter((project) => project.includeInDirectory !== false && !archivedSlugs.has(project.slug))
      .map((project) => ({ title: project.title, year: project.year, slug: project.slug }))
  ];

  directoryEntries.forEach((item, index) => {
    const listItem = createElement("li");
    const entry = item.slug ? createElement("a", "about-project-link") : createElement("div", "about-project-entry");
    if (item.slug) entry.href = detailUrl(item.slug);
    entry.append(createElement("span", "about-project-number", String(index + 1).padStart(2, "0")));
    entry.append(createElement("span", "about-project-name", item.title));
    entry.append(createElement("span", "about-project-meta", item.slug ? `${item.year} ↗` : item.year));
    listItem.append(entry);
    list.append(listItem);
  });

  const recordCount = document.querySelector(".about-directory-note span:last-child");
  if (recordCount) recordCount.textContent = `${String(directoryEntries.length).padStart(2, "0")} RECORDS`;
}

function renderBiography() {
  const frames = document.querySelector(".mission-frames");
  if (!frames) return;

  profile.biography.forEach((item, index) => {
    const frame = createElement("article", `mission-frame${index === 0 ? " active" : ""}`);
    frame.dataset.frame = String(index);
    frame.append(createElement("span", "frame-index", `${String(index + 1).padStart(3, "0")} / ${item.label}`));
    const heading = createElement("h3");
    heading.dataset.typewriter = "";
    const headingChars = Array.from(item.title);
    headingChars.forEach((character) => heading.append(createElement("span", "", character)));
    const paragraph = createElement("p", "", item.body);
    paragraph.dataset.scrollReveal = "";
    frame.append(heading, paragraph);
    frames.append(frame);
  });

  const progressLabel = document.querySelector("#mission-progress-label");
  const practiceCount = document.querySelector(".about-practice-label span:last-child");
  if (progressLabel) progressLabel.textContent = `01 / ${String(profile.biography.length).padStart(2, "0")}`;
  if (practiceCount) practiceCount.textContent = `01 — ${String(profile.biography.length).padStart(2, "0")}`;
}

function initializeAboutPhotoParallax() {
  const section = document.querySelector("#mission");
  const photo = document.querySelector(".about-photo-frame");
  if (!section || !photo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const motion = { x: 0, y: 0, targetX: 0, targetY: 0, frame: 0 };
  const maxX = 8;
  const maxY = 6;

  function animate() {
    motion.frame = 0;
    motion.x += (motion.targetX - motion.x) * 0.12;
    motion.y += (motion.targetY - motion.y) * 0.12;
    photo.style.setProperty("--photo-pointer-x", `${motion.x}px`);
    photo.style.setProperty("--photo-pointer-y", `${motion.y}px`);

    if (Math.abs(motion.targetX - motion.x) > 0.1 || Math.abs(motion.targetY - motion.y) > 0.1) {
      motion.frame = window.requestAnimationFrame(animate);
      return;
    }

    motion.x = motion.targetX;
    motion.y = motion.targetY;
    photo.style.setProperty("--photo-pointer-x", `${motion.x}px`);
    photo.style.setProperty("--photo-pointer-y", `${motion.y}px`);
  }

  function scheduleAnimation() {
    if (!motion.frame) motion.frame = window.requestAnimationFrame(animate);
  }

  section.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = section.getBoundingClientRect();
    const normalizedX = Math.max(-1, Math.min(1, (event.clientX - (bounds.left + bounds.width / 2)) / (bounds.width / 2)));
    const normalizedY = Math.max(-1, Math.min(1, (event.clientY - (bounds.top + bounds.height / 2)) / (bounds.height / 2)));
    motion.targetX = normalizedX * maxX;
    motion.targetY = normalizedY * maxY;
    scheduleAnimation();
  }, { passive: true });

  section.addEventListener("pointerleave", () => {
    motion.targetX = 0;
    motion.targetY = 0;
    scheduleAnimation();
  }, { passive: true });
}

function createProjectSection(project, index) {
  const section = createElement("section", "project-chapter");
  section.id = project.id;
  section.dataset.section = `${String(index + 2).padStart(2, "0")} / ${project.menuTitle}`;
  section.dataset.theme = project.theme;

  const inner = createElement("div", "project-chapter-inner");
  const header = createElement("header", "project-chapter-heading");
  const eyebrow = createElement("p", "eyebrow");
  eyebrow.append(
    createElement("span", "", `${String(index + 2).padStart(2, "0")} / PROJECT ${String(index + 1).padStart(2, "0")}`),
    createElement("span", "", project.subtitle)
  );
  const heading = createElement("h2");
  heading.dataset.typewriter = "";
  (project.titleParts || [project.title]).forEach((part, partIndex) => {
    if (partIndex) heading.append(" ");
    const word = createElement("span", "project-title-word", part);
    heading.append(word);
  });
  heading.append(createElement("sup", "", String(index + 1).padStart(2, "0")));
  header.append(eyebrow, heading);

  const layout = createElement("div", "project-chapter-layout");
  const copy = createElement("div", "project-chapter-copy");
  copy.append(createElement("span", "project-chapter-code", `${project.code} / ${project.year}`));
  copy.append(createElement("p", "project-chapter-placeholder", project.description));
  const link = createElement("a", "project-detail-link");
  link.href = `projects/detail.html?slug=${encodeURIComponent(project.slug)}`;
  const linkText = createElement("span", "project-detail-link-text");
  Array.from("进入作品详情").forEach((character) => linkText.append(createElement("span", "link-char", character)));
  link.append(linkText, createElement("i", "", "↗"));
  copy.append(link);

  const figure = createElement("figure", "project-chapter-player");
  const video = createElement("video");
  video.src = project.video;
  video.poster = project.poster;
  video.controls = true;
  video.playsInline = true;
  video.preload = "none";
  video.setAttribute("aria-label", `${project.title}作品视频`);
  const caption = createElement("figcaption");
  caption.append(createElement("span", "", project.figure), createElement("span", "", project.subtitle));
  figure.append(video, caption);

  layout.append(copy, figure);
  inner.append(header, layout, createElement("span", "project-chapter-index", `${String(index + 2).padStart(2, "0")} — ${String(projects.length + 2).padStart(2, "0")}`));
  section.append(inner);
  return section;
}

function renderProjectChapters() {
  const container = document.querySelector("#project-chapters");
  if (!container) return;
  projects.forEach((project, index) => container.append(createProjectSection(project, index)));
}

function updateSectionCounters() {
  const total = String(projects.length + 2).padStart(2, "0");
  const indicatorCount = document.querySelector(".section-indicator span:last-child");
  const fieldNotesEyebrow = document.querySelector("#past-drop .past-heading .eyebrow span:first-child");
  const fieldNotesFooter = document.querySelector("#past-drop .drop-footer span:last-child");
  const fieldNotesMenuNumber = document.querySelector('[href="#past-drop"] .menu-number i');

  if (indicatorCount) indicatorCount.textContent = `00 — ${total}`;
  if (fieldNotesEyebrow) fieldNotesEyebrow.textContent = `${total} / OTHER ARTWORKS`;
  if (fieldNotesFooter) fieldNotesFooter.textContent = `${total} / ${total} — STILL IN PROGRESS`;
  if (fieldNotesMenuNumber) fieldNotesMenuNumber.textContent = total;
}

export function renderPortfolioHome() {
  renderMenuProjects();
  renderAboutDirectory();
  renderBiography();
  renderProjectChapters();
  document.querySelectorAll(".project-chapter").forEach((section, index) => {
    const link = section.querySelector(".project-detail-link");
    const project = projects[index];
    if (link && project) link.href = `projects/detail.html?slug=${encodeURIComponent(project.slug)}`;
  });
  updateSectionCounters();

  const aboutName = document.querySelector(".mission-intro h2");
  const aboutRole = document.querySelector(".about-profile-role");
  const aboutHeading = document.querySelector(".about-display-title");
  const aboutPhoto = document.querySelector("[data-about-photo]");
  const heroTitles = document.querySelectorAll(".hero-marquee-group span");
  if (aboutName) aboutName.textContent = profile.name;
  if (aboutRole) aboutRole.textContent = profile.identity;
  if (aboutHeading) aboutHeading.textContent = profile.aboutHeading;
  if (aboutPhoto) {
    aboutPhoto.src = profile.photo;
    aboutPhoto.alt = `${profile.name} portrait`;
  }
  heroTitles.forEach((element) => { element.textContent = profile.title; });
  initializeAboutPhotoParallax();
}

function appendDetailChars(link, text) {
  const chars = createElement("span", "project-link-chars");
  Array.from(text).forEach((character, index) => {
    if (/\s/.test(character)) {
      chars.append(document.createTextNode(" "));
      return;
    }
    const char = createElement("span", "link-char", character);
    char.style.setProperty("--char-index", String(index));
    chars.append(char);
  });
  link.append(chars);
}

function renderProjectDetail(project) {
  document.body.dataset.project = project.theme;
  document.title = `${project.title} — JADA ELSEWHERE`;
  const header = document.querySelector(".project-header");
  const main = document.querySelector(".project-main");
  const footer = document.querySelector(".project-footer");

  const back = header.querySelector(".project-back");
  back.href = "../index.html#project-01";
  back.textContent = "";
  back.append(createElement("i", "", "←"));
  appendDetailChars(back, "返回作品集");
  back.addEventListener("click", () => {
    try {
      sessionStorage.setItem("portfolio:returning", "1");
    } catch {
      // sessionStorage is unavailable in a restricted preview
    }
  });

  const copy = createElement("section", "project-copy");
  copy.setAttribute("aria-labelledby", "project-title");
  copy.append(createElement("p", "project-eyebrow", `PROJECT ${project.code.slice(-2)} / ${project.subtitle}`));
  const title = createElement("h1", "project-title");
  title.id = "project-title";
  (project.titleParts || [project.title]).forEach((part, partIndex) => {
    if (partIndex) title.append(" ");
    title.append(createElement("span", "project-title-word", part));
  });
  copy.append(title, createElement("span", "project-subtitle", project.detailSubtitle || project.subtitle));

  const paragraphs = Array.isArray(project.longDescription) ? project.longDescription : [project.description];
  paragraphs.forEach((paragraph) => copy.append(createElement("p", "project-description", paragraph)));

  const meta = createElement("div", "project-meta");
  [project.code, project.category, project.year].forEach((value) => meta.append(createElement("span", "", value)));
  copy.append(meta);

  const media = createElement("section", "project-media");
  let stills = null;

  if (Array.isArray(project.stills) && project.stills.length) {
    stills = createElement("div", "project-stills");
    project.stills.forEach((still, index) => {
      const stillFigure = createElement("figure", "project-still");
      const image = createElement("img", "project-still-image");
      image.src = `../${still}`;
      image.alt = `${project.title}关键帧 ${index + 1}`;
      image.loading = "eager";
      const stillCaption = createElement("figcaption", "", `FIG. ${String(index + 2).padStart(2, "0")} — FRAME ${String(index + 1).padStart(2, "0")}`);
      stillFigure.append(image, stillCaption);
      stills.append(stillFigure);
    });
    media.append(stills);
  }

  const figure = createElement("figure", "project-player");
  const video = createElement("video", "project-video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("aria-label", `${project.title}作品视频`);
  const mp4Source = createElement("source");
  mp4Source.src = `../${project.video}`;
  mp4Source.type = "video/mp4";
  video.append(mp4Source);
  if (project.videoWebm) {
    const webmSource = createElement("source");
    webmSource.src = `../${project.videoWebm}`;
    webmSource.type = "video/webm";
    video.append(webmSource);
  }
  video.poster = `../${project.poster}`;
  const caption = createElement("figcaption");
  caption.append(createElement("span", "", project.figure), createElement("span", "", project.subtitle));
  figure.append(video, caption);
  media.append(figure);

  main.append(copy, media);

  const currentIndex = projects.indexOf(project);
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const nextLink = footer.querySelector(".project-next");
  nextLink.href = `../${detailUrl(nextProject.slug)}`;
  nextLink.textContent = "";
  appendDetailChars(nextLink, "NEXT PROJECT");
  nextLink.append(createElement("i", "", "↗"));
  appendDetailChars(nextLink, nextProject.title);
}

export function renderProjectPage() {
  const slug = new URLSearchParams(window.location.search).get("slug");
  const project = projects.find((item) => item.slug === slug);
  if (project) {
    renderProjectDetail(project);
    return;
  }

  const main = document.querySelector(".project-main");
  const message = createElement("p", "project-description", "找不到这个作品。请从作品目录重新选择。");
  main.append(message);
  document.title = "作品未找到 — JADA ELSEWHERE";
}