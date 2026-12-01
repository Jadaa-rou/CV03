const projects = [
  {
    title: "ORANITHS",
    subtitle: "A DIGITAL GARDEN / 2025",
    description: "一个会呼吸的虚拟植物档案。以生成式形态探索自然与技术的共生，让每一次浏览都像一次温柔的发现。",
    tag: "— 01",
    theme: "orange",
    coordinate: "O—01\nBOTANICAL STUDY",
    figure: "FIG. 01 — A STUDY IN BLOOM",
    displayMeta: "G_001 · BOTANICAL FORM"
  },
  {
    title: "ANTURAX",
    subtitle: "SPATIAL IDENTITY / 2024",
    description: "为一座想象中的未来博物馆构建空间身份。流动的形态、柔和的光线，以及在数字空间里重新定义的方向感。",
    tag: "— 02",
    theme: "purple",
    coordinate: "A—02\nSPATIAL IDENTITY",
    figure: "FIG. 02 — A STUDY IN SPACE",
    displayMeta: "G_002 · SPATIAL STUDY"
  }
];

const preloader = document.querySelector("#preloader");
const preloaderButton = document.querySelector(".preloader-button");
const preloaderPercent = document.querySelector(".preloader-percent");
let hasStarted = false;

preloaderButton.addEventListener("click", (event) => {
  event.preventDefault();
  if (hasStarted) return;
  hasStarted = true;
  preloader.classList.add("is-loading");
  const start = performance.now();
  const duration = 1600;

  function updateProgress(now) {
    const progress = Math.min((now - start) / duration, 1);
    preloaderPercent.textContent = String(Math.round(progress * 100)).padStart(2, "0");
    if (progress < 1) {
      requestAnimationFrame(updateProgress);
      return;
    }
    preloader.classList.add("is-hidden");
    window.setTimeout(() => {
      document.body.classList.remove("is-loading");
      setupScrollReveals();
    }, 800);
  }

  requestAnimationFrame(updateProgress);
});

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

const cards = document.querySelectorAll(".collection-card[data-project]");
const showcase = document.querySelector("#showcase");
const showcaseArt = document.querySelector(".showcase-art");
const collectionsSection = document.querySelector("#collections");
let activeProject = 0;
let projectTransition = 0;

function selectProject(index) {
  if (index === activeProject) return;
  activeProject = index;
  const transition = ++projectTransition;
  const project = projects[index];
  cards.forEach((card, cardIndex) => {
    const active = cardIndex === index;
    card.classList.toggle("active", active);
    card.setAttribute("aria-pressed", String(active));
  });

  showcaseArt.classList.add("is-out");
  window.setTimeout(() => {
    if (transition !== projectTransition) return;
    document.querySelector("#project-title").textContent = project.title;
    scrambleText(document.querySelector("#project-title"), project.title);
    document.querySelector("#project-subtitle").textContent = project.subtitle;
    document.querySelector("#project-description").textContent = project.description;
    document.querySelector("#project-tag").textContent = project.tag;
    document.querySelector(".showcase-coordinate").textContent = project.coordinate;
    collectionsSection.dataset.theme = project.theme;
    updateSectionTransitions();
    scrambleText(document.querySelector("#collection-display-name"), project.title);
    document.querySelector("#collection-display-meta").textContent = project.displayMeta;
    const [figureNumber, figureTitle] = project.figure.split(" — ");
    const figureCaption = document.querySelector(".showcase-caption");
    figureCaption.firstChild.textContent = `${figureNumber} `;
    figureCaption.querySelector("i").textContent = `— ${figureTitle}`;
    showcase.dataset.theme = project.theme;
    showcaseArt.classList.toggle("is-purple", project.theme === "purple");
    showcaseArt.setAttribute("aria-label", `${project.title} 项目抽象视觉`);
    showcaseArt.classList.remove("is-out");
  }, 360);
}

cards.forEach((card) => {
  card.addEventListener("click", () => selectProject(Number(card.dataset.project)));
});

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

const gallery = document.querySelector(".gallery");
const gallerySwitch = document.querySelector(".gallery-switch");
gallerySwitch.addEventListener("click", () => {
  const active = gallery.classList.toggle("gallery-alt");
  gallerySwitch.setAttribute("aria-pressed", String(active));
  gallerySwitch.setAttribute("aria-label", active ? "切换为拼贴图库" : "切换为圆形图库");
  gallerySwitch.querySelector(".switch-icon").textContent = active ? "▦" : "◫";
});

const dropTrack = document.querySelector("#drop-track");
const sections = [...document.querySelectorAll("[data-section]")];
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
  if (section.id === "collections") return section.dataset.theme === "purple" ? "#d8d2ed" : "#f0d0bd";
  if (section.id === "mission") return "#0b0b0c";
  if (section.id === "past-drop") return "#151416";
  if (section.id === "gallery") return "#efebe5";
  return "#090909";
}

function colorLuminance(color) {
  const channels = colorToRgb(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function updateSectionTransitions() {
  sections.forEach((section, index) => {
    const targetColor = sectionBaseColor(section);
    const previousColor = index ? sectionBaseColor(sections[index - 1]) : targetColor;
    const distance = window.innerHeight * 0.72;
    const progress = Math.max(0, Math.min(1, (distance - section.getBoundingClientRect().top) / distance));
    const surface = mixColors(previousColor, targetColor, progress);
    const isLightSurface = colorLuminance(surface) > 0.18;
    section.style.setProperty("--section-surface", surface);
    section.style.setProperty("--section-foreground", isLightSurface ? "#181512" : "#efebe5");
    section.style.setProperty("--section-muted", isLightSurface ? "#625a54" : "#aaa39c");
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
