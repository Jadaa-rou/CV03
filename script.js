import { projects } from "./data/portfolio.js";
import { renderPortfolioHome } from "./components/Portfolio/PortfolioContent.js";


if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootScript, { once: true });
} else {
  bootScript();
}

function bootScript() {
  console.log("[boot] bootScript START");
  try {
renderPortfolioHome();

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

const typewriterObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        clearTimeout(entry.target._typewriterRetractTimer);
        entry.target.dataset.typewriterState = "playing";
        prepareScrollReveal(entry.target);
        requestAnimationFrame(() => entry.target.classList.add("is-visible"));
      } else {
        clearTimeout(entry.target._typewriterRetractTimer);
        prepareScrollReveal(entry.target);
        const totalChars = parseInt(entry.target.dataset.typewriterTotalChars || "0", 10);
        entry.target.querySelectorAll(".reveal-char").forEach((charEl) => {
          const idx = parseInt(charEl.style.getPropertyValue("--char-index") || "0", 10);
          charEl.style.setProperty("--reverse-index", String(Math.max(0, totalChars - 1 - idx)));
        });
        entry.target.dataset.typewriterState = "retracting";
        const retractMs = totalChars * 35 + 180;
        entry.target._typewriterRetractTimer = setTimeout(() => {
          entry.target.classList.remove("is-visible");
          requestAnimationFrame(() => resetTypewriter(entry.target));
        }, retractMs);
      }
    });
  }, { threshold: 0.01 })
  : null;

function resetTypewriter(element) {
  const raw = element.dataset.typewriterRaw;
  if (raw !== undefined) {
    element.innerHTML = raw;
    delete element.dataset.revealPrepared;
  }
}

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
  element.dataset.typewriterTotalChars = String(characterIndex);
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
  document.querySelectorAll("[data-typewriter]").forEach((element) => {
    element.dataset.typewriterRaw = element.innerHTML;
    if (reducedMotion || !typewriterObserver) {
      prepareScrollReveal(element);
      element.classList.add("is-visible");
    } else {
      typewriterObserver.observe(element);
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

const _soundToggle = document.querySelector(".sound-toggle");
const _discoverCursor = document.querySelector("#discover-cursor");

console.log("[MUSIC] elements found:", { sound: !!_soundToggle, cursor: !!_discoverCursor });

const siteMusic = new Audio("assets/audio/judys-theme.mp3");
siteMusic.loop = true;
siteMusic.preload = "auto";
siteMusic.volume = 0.4;
// Muted autoplay fallback - starts audio immediately (browser autoplay policy bypass)
siteMusic.muted = true;
siteMusic.play().then(() => {
  console.log("[MUSIC] muted autoplay OK - music is running silently");
  // On first user interaction, unmute
  const unmute = () => {
    siteMusic.muted = false;
    siteMusic.volume = 0.4;
    musicEnabled = true;
    updateSoundLabel(true);
    console.log("[MUSIC] unmuted! Sound restored");
    document.removeEventListener("click", unmute, true);
    document.removeEventListener("keydown", unmute, true);
    document.removeEventListener("touchstart", unmute, true);
  };
  document.addEventListener("click", unmute, true);
  document.addEventListener("keydown", unmute, true);
  document.addEventListener("touchstart", unmute, true);
}).catch(err => {
  console.warn("[MUSIC] muted autoplay also blocked:", err.name);
});


let musicEnabled = false;
let musicUserPaused = false;

function updateSoundLabel(on) {
  if (!_soundToggle) return;
  _soundToggle.setAttribute("aria-pressed", String(on));
  const b = _soundToggle.querySelector(".sound-label b");
  if (b) b.textContent = on ? "ON" : "OFF";
}

function tryPlayMusic() {
  if (!musicEnabled || musicUserPaused) return;
  siteMusic.play().then(() => {
    console.log("[MUSIC] playing OK, vol:", siteMusic.volume, "cur:", siteMusic.currentTime);
    updateSoundLabel(true);
  }).catch(err => {
    console.warn("[MUSIC] play blocked:", err.name);
    musicEnabled = false;
    updateSoundLabel(false);
  });
}

function enableMusic() {
  if (musicEnabled) return;
  musicEnabled = true;
  musicUserPaused = false;
  updateSoundLabel(true);
  tryPlayMusic();
}

// Sound toggle button
if (_soundToggle) {
  _soundToggle.addEventListener("click", () => {
    if (musicEnabled) {
      musicEnabled = false;
      musicUserPaused = true;
      siteMusic.pause();
      updateSoundLabel(false);
      console.log("[MUSIC] manually paused, saved at", siteMusic.currentTime);
    } else {
      enableMusic();
    }
  });
}

// Auto-enable on FIRST user interaction (click/key/touch)
const firstTouch = () => {
  console.log("[MUSIC] first user interaction!");
  enableMusic();
  document.removeEventListener("click", firstTouch, true);
  document.removeEventListener("keydown", firstTouch, true);
  document.removeEventListener("touchstart", firstTouch, true);
};
document.addEventListener("click", firstTouch, true);
document.addEventListener("keydown", firstTouch, true);
document.addEventListener("touchstart", firstTouch, true);

// Discover cursor also enables music
if (_discoverCursor) {
  _discoverCursor.addEventListener("discover-activate", enableMusic);
  _discoverCursor.addEventListener("click", enableMusic);
}

// Pause music when ANY video plays
document.addEventListener("play", (e) => {
  if (!(e.target instanceof HTMLVideoElement)) return;
  if (siteMusic.currentTime > 0) {
    siteMusic.dataset.savedTime = String(siteMusic.currentTime);
  }
  siteMusic.pause();
  console.log("[MUSIC] paused because video started");
}, true);

// Resume when video stops
["pause", "ended"].forEach(ev => {
  document.addEventListener(ev, (e) => {
    if (!(e.target instanceof HTMLVideoElement)) return;
    if (musicEnabled && !_isAnyVideoPlaying()) {
      tryPlayMusic();
    }
  }, true);
});

function _isAnyVideoPlaying() {
  return [...document.querySelectorAll("video")].some(v => !v.paused && !v.ended);
}

// External link click -> stop music fully
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  const link = e.target.closest("a[href]");
  if (!link || link.hasAttribute("download")) return;
  try {
    const url = new URL(link.href, location.href);
    if (!["http:", "https:"].includes(url.protocol) || url.origin === location.origin) return;
  } catch { return; }
  musicEnabled = false;
  musicUserPaused = true;
  siteMusic.pause();
  updateSoundLabel(false);
}, true);

// Audio events
siteMusic.addEventListener("loadedmetadata", () => {
  console.log("[MUSIC] audio ready! duration:", siteMusic.duration);
});
siteMusic.addEventListener("error", () => {
  console.error("[MUSIC] audio ERROR, code:", siteMusic.error?.code);
});

console.log("[MUSIC] initialization complete");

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
  missionLabel.textContent = `${String(index + 1).padStart(2, "0")} / ${String(missionFrames.length).padStart(2, "0")}`;
}

const dropTrack = document.querySelector("#drop-track");
const sections = [...document.querySelectorAll("[data-section]")];
const projectSections = sections.filter((section) => projects.some((project) => project.theme === section.dataset.theme));
const projectSectionSet = new Set(projectSections);
const indicator = document.querySelector("#section-indicator");
const aboutSurface = getComputedStyle(document.documentElement).getPropertyValue("--about-surface").trim();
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
  if (section.id === "mission") return aboutSurface;
  if (section.id === "past-drop") return "#352a28";
  const project = projects.find((item) => item.theme === section.dataset.theme);
  return project ? project.palette.surface : "#352a28";
}

function projectSurfaceAtReadingPosition() {
  const readingPosition = window.scrollY + window.innerHeight / 2;
  const chapters = projectSections.map((section) => ({
    center: window.scrollY + section.getBoundingClientRect().top + section.offsetHeight / 2,
    color: sectionBaseColor(section)
  }));
  if (readingPosition <= chapters[0].center) {
    const aboutCenter = window.scrollY + missionSection.getBoundingClientRect().top + missionSection.offsetHeight / 2;
    const progress = Math.max(0, Math.min(1, (readingPosition - aboutCenter) / (chapters[0].center - aboutCenter)));
    const easedProgress = progress * progress * (3 - 2 * progress);
    return mixColors(aboutSurface, chapters[0].color, easedProgress);
  }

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

function initializeFutureWave() {
  const canvas = document.querySelector("#future-wave");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const stage = canvas.parentElement;
  const pointer = { x: 0.5, y: 0.5, strength: 0 };
  let width = 0;
  let height = 0;
  let maskCanvas = null;
  let maskCtx = null;
  let maskData = null;
  let maskW = 0;
  let maskH = 0;
  let lineCount = 36;
  let lastFrameAt = 0;
  let visible = false;
  let rafId = null;

  function buildMask() {
    maskCanvas = document.createElement("canvas");
    maskW = Math.round(width);
    maskH = Math.round(height);
    maskCanvas.width = maskW;
    maskCanvas.height = maskH;
    maskCtx = maskCanvas.getContext("2d");
    if (!maskCtx) return;
    maskCtx.clearRect(0, 0, maskW, maskH);
    const fontFamily = '"Overt", "Arial Narrow", "Manrope", sans-serif';
    const text = "JADA";
    const usableW = maskW * 0.92;
    const usableH = maskH * 0.84;
    let lo = 0, hi = usableH * 1.2, fontSize = usableH * 0.8;
    for (let i = 0; i < 10; i++) {
      const testSize = (lo + hi) / 2;
      maskCtx.font = `400 ${testSize}px ${fontFamily}`;
      const m = maskCtx.measureText(text);
      if (m.width > usableW) { hi = testSize; } else { lo = testSize; fontSize = testSize; }
    }
    maskCtx.font = `400 ${fontSize}px ${fontFamily}`;
    maskCtx.textBaseline = "middle";
    maskCtx.textAlign = "center";
    maskCtx.fillStyle = "#ffffff";
    maskCtx.fillText(text, maskW / 2, maskH / 2);
    maskData = maskCtx.getImageData(0, 0, maskW, maskH);
  }

  function sampleMask(x, y) {
    const ix = Math.max(0, Math.min(maskW - 1, Math.floor(x)));
    const iy = Math.max(0, Math.min(maskH - 1, Math.floor(y)));
    const idx = (iy * maskW + ix) * 4;
    return maskData.data[idx + 3] / 255;
  }

  function resize() {
    const bounds = stage.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    lineCount = Math.max(20, Math.floor(height / 12));
    buildMask();
  }

  function drawLine(line, px, py, pStrength, time) {
    const baseY = height * (0.08 + (line / (lineCount - 1)) * 0.84);
    context.beginPath();
    let started = false;
    for (let step = 0; step <= Math.floor(width); step += 2) {
      const x = step;
      const dx = (x - px) / width;
      const dy_base = (baseY - py) / height;
      const dist2d = Math.sqrt(dx * dx + dy_base * dy_base);
      const influence = Math.exp(-dist2d * dist2d * 18) * pStrength;
      const wave = reducedMotion ? 0 : Math.sin(x * 0.018 + time * 0.6 + line * 0.35) * 1.6;
      const wave2 = reducedMotion ? 0 : Math.sin(x * 0.009 + time * 0.35 + line * 0.18) * 0.9;
      const mouseLift = reducedMotion ? 0 : -Math.exp(-dist2d * dist2d * 14) * 22 * pStrength;
      const mouseWave = reducedMotion ? 0 : Math.sin(dx * 16 - time * 1.4 + line * 0.22) * 10 * influence;
      const mouseCrinkle = reducedMotion ? 0 : Math.cos(dx * 12 + time * 1.1 + line * 0.15) * 4 * influence;
      const sampleY = baseY + wave + wave2 + mouseLift + mouseWave + mouseCrinkle;
      const maskVal = sampleMask(x, sampleY);
      if (maskVal > 0.35) {
        if (!started) { context.moveTo(x, sampleY); started = true; }
        else context.lineTo(x, sampleY);
      } else {
        if (started) { context.stroke(); context.beginPath(); started = false; }
      }
    }
    if (started) context.stroke();
  }

  function draw(now) {
    rafId = null;
    if (!visible || document.hidden) return;
    if (now - lastFrameAt < 32) {
      rafId = requestAnimationFrame(draw);
      return;
    }
    lastFrameAt = now;
    context.clearRect(0, 0, width, height);
    const time = reducedMotion ? 0 : now * 0.001;
    const px = pointer.x * width;
    const py = pointer.y * height;
    const pStrength = pointer.strength;

    context.lineCap = "round";
    for (let line = lineCount - 1; line >= 0; line--) {
      const normY = line / (lineCount - 1);
      const depth = 1 - Math.abs(normY - 0.5) * 0.55;
      const mouseNearPy = Math.max(0, 1 - Math.abs(normY - pointer.y) * 3.2);
      const highlightBoost = pStrength * mouseNearPy * 0.55;
      const baseAlpha = 0.06 + normY * 0.18 + depth * 0.18;
      const highlightAlpha = highlightBoost * (1 - Math.abs(normY - pointer.y) * 1.5);
      const finalAlpha = Math.min(0.85, baseAlpha + highlightAlpha + 0.12);
      const brightness = 0.72 + highlightBoost * 0.28;
      const r = Math.round(213 * brightness + 42 * (1 - brightness));
      const g = Math.round(203 * brightness + 38 * (1 - brightness));
      const b = Math.round(190 * brightness + 34 * (1 - brightness));
      context.strokeStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
      context.lineWidth = 0.6 + normY * 0.4 + highlightBoost * 0.4;
      drawLine(line, px, py, pStrength, time);
    }

    pointer.strength *= 0.94;
    if (!reducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  }

  function start() {
    if (!visible || rafId || reducedMotion) return;
    rafId = requestAnimationFrame(draw);
  }

  resize();
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && reducedMotion) draw(performance.now());
      else if (visible) start();
      else { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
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
  stage.addEventListener("pointerleave", () => {
    pointer.strength = 0;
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
  const homeRect = document.querySelector("#home").getBoundingClientRect();
  document.body.classList.toggle("is-home-immersive", homeRect.bottom > window.innerHeight * 0.52 && homeRect.top < window.innerHeight * 0.48);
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
  } catch (error) {
  console.error("[boot] script failed:", error);
  }
}
