const projects = [
  {
    title: "契 COVENANTER",
    subtitle: "PROCESSING × AFTER EFFECTS",
    description: "以颗粒影像、书写字形与深红色画面构成的实验作品，探索「契」的视觉张力与时间质感。",
    tag: "— 01",
    theme: "covenanter",
    video: "assets/videos/project-01.mp4",
    poster: "assets/projects/project-01.jpg",
    coordinate: "C—01\nCOVENANTER",
    figure: "FIG. 01 — COVENANTER",
    displayMeta: "G_001 · PROCESSING × AE",
    palette: { surface: "#e6a49d", accent: "#6d3530", card: "#d9918a" }
  },
  {
    title: "SELF AMUSEMENT PARK",
    subtitle: "TOUCHDESIGNER × PREMIERE",
    description: "以镜面、灰度景观与暖色道具构成的实验影像，在现实场景与个人观看之间搭建一座游乐场。",
    tag: "— 02",
    theme: "amusement",
    video: "assets/videos/project-02.mp4",
    poster: "assets/projects/project-02.jpg",
    coordinate: "S—02\nSELF AMUSEMENT",
    figure: "FIG. 02 — SELF AMUSEMENT PARK",
    displayMeta: "G_002 · EXPERIMENTAL FILM",
    palette: { surface: "#ddba64", accent: "#5d4418", card: "#c5a048" }
  },
  {
    title: "BOUNDLESS CRADLE / WEB",
    subtitle: "BOUNDLESS CRADLE / WEB EXPERIENCE",
    description: "《无界摇篮》的网页体验演示，以轻雾般的界面、细线结构与冷青色调呈现作品的数字空间。",
    tag: "— 03",
    theme: "cradle-web",
    video: "assets/videos/project-03.mp4",
    poster: "assets/projects/project-03.jpg",
    coordinate: "B—03\nWEB EXPERIENCE",
    figure: "FIG. 03 — BOUNDLESS CRADLE / WEB",
    displayMeta: "G_003 · WEB EXPERIENCE",
    palette: { surface: "#82c4bd", accent: "#215653", card: "#5eaca5" }
  },
  {
    title: "BOUNDLESS CRADLE / INSTALLATION",
    subtitle: "BOUNDLESS CRADLE / INSTALLATION FILM",
    description: "《无界摇篮》空间影像，以红色管状结构环绕身体，营造包裹、漂浮而带有亲密感的装置空间。",
    tag: "— 04",
    theme: "cradle-installation",
    video: "assets/videos/project-04.mp4",
    poster: "assets/projects/project-04.jpg",
    coordinate: "B—04\nINSTALLATION FILM",
    figure: "FIG. 04 — BOUNDLESS CRADLE",
    displayMeta: "G_004 · INSTALLATION FILM",
    palette: { surface: "#dc91a8", accent: "#6c2e41", card: "#c6748c" }
  }
];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        prepareScrollReveal(entry.target);
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -12% 0px" })
  : null;

function prepareScrollReveal(element) {
  if (element.dataset.revealPrepared) return;
  const label = element.textContent.replace(/\s+/g, " ").trim();
  element.setAttribute("aria-label", label);
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  let characterIndex = 0;
  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();
    Array.from(textNode.nodeValue).forEach((character) => {
      if (/\s/.test(character)) {
        fragment.appendChild(document.createTextNode(character));
      } else {
        const characterSpan = document.createElement("span");
        characterSpan.className = "reveal-char";
        characterSpan.style.setProperty("--char-index", String(characterIndex));
        characterSpan.setAttribute("aria-hidden", "true");
        characterSpan.textContent = character;
        fragment.appendChild(characterSpan);
      }
      characterIndex += 1;
    });
    textNode.parentNode.replaceChild(fragment, textNode);
  });
  element.dataset.revealPrepared = "true";
}

function revealMissionFrame(frame) {
  frame.querySelectorAll("h3, p").forEach((element) => {
    prepareScrollReveal(element);
    element.classList.remove("is-visible");
    requestAnimationFrame(() => element.classList.add("is-visible"));
  });
}

function setupScrollReveals() {
  document.querySelectorAll("[data-scroll-reveal]").forEach((element) => {
    if (element.closest(".mission-frame")) return;
    if (reducedMotion || !revealObserver) {
      prepareScrollReveal(element);
      element.classList.add("is-visible");
    } else {
      revealObserver.observe(element);
    }
  });
  const activeMissionFrame = document.querySelector(".mission-frame.active");
  if (activeMissionFrame) revealMissionFrame(activeMissionFrame);
}

window.addEventListener("portfolio:preloader-complete", setupScrollReveals, { once: true });

const menu = document.querySelector("#site-menu");
const menuToggle = document.querySelector(".menu-toggle");
const menuClose = document.querySelector(".menu-close");
const menuPreview = document.querySelector(".menu-preview");
const menuPreviewCaption = document.querySelector("#menu-preview-caption");
const previewCaptions = {
  home: "AN OPEN SPACE\nFOR NEW IDEAS",
  work: "SELECTED WORK\nFORM / COLOR / CODE",
  about: "A LITTLE ABOUT ME\nDESIGN × TECHNOLOGY",
  contact: "LET'S MAKE SOMETHING\nTHAT MATTERS"
};

function setMenuPreview(name) {
  menuPreview.dataset.preview = name;
  menuPreviewCaption.textContent = previewCaptions[name] || previewCaptions.home;
}

function setMenuOpen(open) {
  menu.classList.toggle("is-open", open);
  menu.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector(".menu-label").textContent = open ? "CLOSE" : "MENU";
  document.body.classList.toggle("menu-open", open);
  if (!open) setMenuPreview("home");
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
menuClose.addEventListener("click", () => setMenuOpen(false));
menu.querySelectorAll(".menu-link").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
  link.addEventListener("mouseenter", () => setMenuPreview(link.dataset.preview));
  link.addEventListener("focus", () => setMenuPreview(link.dataset.preview));
});

const soundToggle = document.querySelector(".sound-toggle");
let audioContext;
let ambientGain;

function startAmbientSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    soundToggle.setAttribute("aria-label", "此浏览器不支持声音");
    return false;
  }
  if (!audioContext) {
    audioContext = new AudioContextClass();
    ambientGain = audioContext.createGain();
    ambientGain.gain.value = 0;
    ambientGain.connect(audioContext.destination);

    [110, 164.81].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const voiceGain = audioContext.createGain();
      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;
      voiceGain.gain.value = index === 0 ? 0.42 : 0.16;
      oscillator.connect(voiceGain);
      voiceGain.connect(ambientGain);
      oscillator.start();
    });
  }
  audioContext.resume();
  ambientGain.gain.cancelScheduledValues(audioContext.currentTime);
  ambientGain.gain.setTargetAtTime(0.012, audioContext.currentTime, 0.3);
  return true;
}

soundToggle.addEventListener("click", () => {
  const isOn = soundToggle.getAttribute("aria-pressed") === "true";
  if (!isOn && !startAmbientSound()) return;
  if (isOn && ambientGain) {
    ambientGain.gain.cancelScheduledValues(audioContext.currentTime);
    ambientGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.2);
  }
  soundToggle.setAttribute("aria-pressed", String(!isOn));
  soundToggle.setAttribute("aria-label", !isOn ? "关闭声音" : "开启声音");
  soundToggle.querySelector(".sound-label b").textContent = isOn ? "OFF" : "ON";
});

const scrambleTimers = new WeakMap();

function scrambleText(element, text) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const characters = Array.from(text);
  const previousTimer = scrambleTimers.get(element);
  if (previousTimer) window.clearInterval(previousTimer);
  let frame = 0;
  const totalFrames = 14;
  const interval = window.setInterval(() => {
    const revealCount = Math.floor((frame / totalFrames) * characters.length);
    element.textContent = characters.map((character, index) => {
      if (character === " " || character === "—" || index < revealCount) return character;
      return alphabet[Math.floor(Math.random() * alphabet.length)];
    }).join("");
    frame += 1;
    if (frame > totalFrames) {
      window.clearInterval(interval);
      scrambleTimers.delete(element);
      element.textContent = text;
    }
  }, 24);
  scrambleTimers.set(element, interval);
}

const missionFrames = [...document.querySelectorAll(".mission-frame")];
const missionVisual = document.querySelector(".mission-visual");
const missionNumber = document.querySelector("#mission-number");
const missionFill = document.querySelector("#mission-progress-fill");
const missionLabel = document.querySelector("#mission-progress-label");
const missionSection = document.querySelector("#mission");
let activeFrame = 0;

function setMissionFrame(index) {
  if (index === activeFrame) return;
  activeFrame = index;
  missionFrames.forEach((frame, frameIndex) => {
    frame.classList.toggle("active", frameIndex === index);
  });
  revealMissionFrame(missionFrames[index]);
  missionVisual.dataset.frame = String(index);
  const number = String(index + 1).padStart(3, "0");
  scrambleText(missionNumber, number);
  missionFill.style.width = `${((index + 1) / missionFrames.length) * 100}%`;
  missionLabel.textContent = `${String(index + 1).padStart(2, "0")} / 03`;
}

const dropTrack = document.querySelector("#drop-track");
const sections = [...document.querySelectorAll("[data-section]")];
const projectSections = sections.filter((section) => projects.some((project) => project.theme === section.dataset.theme));
const projectSectionSet = new Set(projectSections);
const indicator = document.querySelector("#section-indicator");
let currentSection = "";
let scrollScheduled = false;

function colorToRgb(color) {
  const value = color.replace("#", "");
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
}

function mixColors(from, to, progress) {
  const start = colorToRgb(from);
  const end = colorToRgb(to);
  return `#${start.map((channel, index) => Math.round(channel + (end[index] - channel) * progress).toString(16).padStart(2, "0")).join("")}`;
}

function sectionBaseColor(section) {
  const project = projects.find((item) => item.theme === section.dataset.theme);
  if (project) return project.palette.surface;
  if (section.id === "mission") return "#2a211f";
  if (section.id === "past-drop") return "#352a28";
  return "#352a28";
}

function projectSurfaceAtReadingPosition() {
  const readingPosition = window.scrollY + window.innerHeight / 2;
  const chapters = projectSections.map((section) => ({
    center: window.scrollY + section.getBoundingClientRect().top + section.offsetHeight / 2,
    color: sectionBaseColor(section)
  }));
  if (readingPosition <= chapters[0].center) return chapters[0].color;

  for (let index = 0; index < chapters.length - 1; index += 1) {
    const current = chapters[index];
    const next = chapters[index + 1];
    if (readingPosition > next.center) continue;
    const progress = (readingPosition - current.center) / (next.center - current.center);
    const easedProgress = progress * progress * (3 - 2 * progress);
    return mixColors(current.color, next.color, easedProgress);
  }

  return chapters[chapters.length - 1].color;
}

function colorLuminance(color) {
  const channels = colorToRgb(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function updateSectionTransitions() {
  const projectSurface = projectSurfaceAtReadingPosition();
  sections.forEach((section, index) => {
    const targetColor = sectionBaseColor(section);
    const previousColor = index ? sectionBaseColor(sections[index - 1]) : targetColor;
    const distance = window.innerHeight * 0.72;
    const progress = Math.max(0, Math.min(1, (distance - section.getBoundingClientRect().top) / distance));
    const surface = projectSectionSet.has(section)
      ? projectSurface
      : mixColors(previousColor, targetColor, progress);
    const isLightSurface = colorLuminance(surface) > 0.18;
    section.style.setProperty("--section-surface", surface);
    section.style.setProperty("--section-foreground", isLightSurface ? "#352a28" : "#ede4d9");
    section.style.setProperty("--section-muted", isLightSurface ? "#625754" : "#b5a89c");
  });
}

function initializeHeroRipple() {
  const canvas = document.querySelector("#hero-ripple");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const hero = document.querySelector("#home");
  const ripples = [];
  let frame = 0;
  let lastRippleAt = 0;
  let width = 0;
  let height = 0;

  function resize() {
    const bounds = hero.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(now) {
    context.clearRect(0, 0, width, height);
    for (let index = ripples.length - 1; index >= 0; index -= 1) {
      const ripple = ripples[index];
      const progress = (now - ripple.startedAt) / 2600;
      if (progress >= 1) {
        ripples.splice(index, 1);
        continue;
      }
      const radius = 16 + progress * Math.max(width, height) * 0.36;
      for (let ring = 0; ring < 3; ring += 1) {
        context.beginPath();
        context.ellipse(ripple.x, ripple.y, radius + ring * 13, (radius + ring * 13) * 0.63, 0, 0, Math.PI * 2);
        context.strokeStyle = `rgba(217, 171, 197, ${(1 - progress) * (0.23 - ring * 0.045)})`;
        context.lineWidth = 1;
        context.stroke();
      }
    }
    if (ripples.length) {
      frame = requestAnimationFrame(draw);
    } else {
      frame = 0;
    }
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  hero.addEventListener("pointermove", (event) => {
    if (reducedMotion || event.pointerType !== "mouse" || performance.now() - lastRippleAt < 220) return;
    const bounds = hero.getBoundingClientRect();
    ripples.push({ x: event.clientX - bounds.left, y: event.clientY - bounds.top, startedAt: performance.now() });
    if (ripples.length > 4) ripples.shift();
    lastRippleAt = performance.now();
    if (!frame) frame = requestAnimationFrame(draw);
  });
}

function initializeFutureWave() {
  const canvas = document.querySelector("#future-wave");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const stage = canvas.parentElement;
  const pointer = { x: 0.5, y: 0.5, strength: 0 };
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastFrameAt = 0;
  let visible = false;

  function resize() {
    const bounds = stage.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (now - lastFrameAt < 32) {
      frame = requestAnimationFrame(draw);
      return;
    }
    lastFrameAt = now;
    context.clearRect(0, 0, width, height);
    const time = reducedMotion ? 0 : now * 0.001;
    const lineCount = 15;
    for (let line = 0; line < lineCount; line += 1) {
      const baseY = height * (0.18 + (line / (lineCount - 1)) * 0.64);
      context.beginPath();
      for (let step = 0; step <= 100; step += 1) {
        const x = (step / 100) * width;
        const normalizedX = step / 100;
        const distance = Math.abs(normalizedX - pointer.x);
        const influence = Math.exp(-distance * distance * 95) * pointer.strength;
        const oscillation = reducedMotion ? 0 : Math.sin(normalizedX * 13 + time * 0.7 + line * 0.42) * 4;
        const verticalInfluence = Math.exp(-Math.pow((baseY / height - pointer.y) * 4, 2));
        const pulse = Math.sin((normalizedX - pointer.x) * 34 - time * 2.2 + line * 0.12) * 22 * influence * verticalInfluence;
        const y = baseY + oscillation + pulse;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = `rgba(213, 203, 190, ${0.18 + (line % 4) * 0.035})`;
      context.lineWidth = line % 5 === 0 ? 1.2 : 0.7;
      context.stroke();
    }
    if (!reducedMotion) {
      pointer.strength *= 0.985;
      frame = requestAnimationFrame(draw);
    }
  }

  function start() {
    if (!visible || frame || reducedMotion) return;
    frame = requestAnimationFrame(draw);
  }

  resize();
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && reducedMotion) draw(performance.now());
      else if (visible) start();
    });
    observer.observe(stage);
  } else {
    visible = true;
    if (reducedMotion) draw(performance.now());
    else start();
  }
  window.addEventListener("resize", resize, { passive: true });
  stage.addEventListener("pointermove", (event) => {
    const bounds = stage.getBoundingClientRect();
    pointer.x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    pointer.y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    pointer.strength = 1;
    start();
  });
  document.addEventListener("visibilitychange", start);
}

function updateScrollEffects() {
  const dropSection = document.querySelector("#past-drop");
  const dropRect = dropSection.getBoundingClientRect();
  const availableTravel = Math.max(0, dropTrack.scrollWidth - dropSection.clientWidth);
  const progress = Math.max(0, Math.min(1, (window.innerHeight - dropRect.top) / (window.innerHeight + dropRect.height)));
  dropTrack.style.transform = `translate3d(${-availableTravel * progress}px, 0, 0)`;

  const missionRect = missionSection.getBoundingClientRect();
  const missionProgress = Math.max(0, Math.min(0.999, (window.innerHeight - missionRect.top) / (window.innerHeight + missionRect.height)));
  setMissionFrame(Math.floor(missionProgress * missionFrames.length));
  updateSectionTransitions();
  scrollScheduled = false;
}

window.addEventListener("scroll", () => {
  if (!scrollScheduled) {
    window.requestAnimationFrame(updateScrollEffects);
    scrollScheduled = true;
  }
}, { passive: true });
window.addEventListener("resize", updateScrollEffects);
updateScrollEffects();
initializeHeroRipple();
initializeFutureWave();

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible && visible.target.dataset.section !== currentSection) {
      currentSection = visible.target.dataset.section;
      scrambleText(indicator, currentSection);
    }
  }, { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.2, 0.5] });
  sections.forEach((section) => sectionObserver.observe(section));
}

const modal = document.querySelector("#contact-modal");
const openModalButtons = document.querySelectorAll("[data-open-modal]");
const closeModalButtons = modal.querySelectorAll("[data-close-modal]");
const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");
let lastFocusedElement;

function setModalOpen(open) {
  modal.classList.toggle("is-open", open);
  modal.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("modal-open", open);
  if (open) {
    lastFocusedElement = document.activeElement;
    modal.querySelector("input").focus();
  } else if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

openModalButtons.forEach((button) => button.addEventListener("click", () => setModalOpen(true)));
closeModalButtons.forEach((button) => button.addEventListener("click", () => setModalOpen(false)));

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.classList.add("is-visible");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (modal.classList.contains("is-open")) {
    setModalOpen(false);
  } else if (menu.classList.contains("is-open")) {
    setMenuOpen(false);
  }
});
