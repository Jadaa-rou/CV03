const PRELOADER_CONFIG = Object.freeze({
  progressDurationMs: 2500,
  revealDurationMs: 1900,
  characterDelayMs: 24,
  lineDelayMs: 90,
  leftTextDelayMs: 380,
  rightTextDelayMs: 680,
  sloganDelayMs: 1450
});

const preloaderRoot = document.querySelector("#preloader");
const preloaderPercent = document.querySelector("#preloader-percent");
const preloaderLoader = document.querySelector("#preloader-loader");
const discoverCursor = document.querySelector("#discover-cursor");
const preloaderTextGroups = [...document.querySelectorAll(".preloader-side")];
const preloaderSlogan = document.querySelector(".preloader-slogan");
const reducedPreloaderMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hiddenPageRegions = [...document.querySelectorAll("body > header, body > nav, body > main, body > .modal")];
const preloaderTimers = new Map();
const scrambleCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>!_.";
let resolvePreloaderEnter;
const preloaderEnterRequested = new Promise((resolve) => {
  resolvePreloaderEnter = resolve;
});
let preloaderEntryRequested = false;
let preloaderStarted = false;
let preloaderDisposed = false;
let progressFrame = 0;
const returningPortfolio = (() => {
  try {
    return sessionStorage.getItem("portfolio:returning") === "1";
  } catch {
    return false;
  }
})();

if (returningPortfolio) {
  try {
    sessionStorage.removeItem("portfolio:returning");
  } catch {
    // ignore restricted storage
  }
}

function scrollToReturnHash() {
  const hash = window.location.hash;
  if (!hash) return;
  const target = document.querySelector(hash);
  if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
}


function waitForPreloader(milliseconds) {
  return new Promise((resolve) => {
    if (preloaderDisposed) {
      resolve();
      return;
    }
    const timer = window.setTimeout(() => {
      preloaderTimers.delete(timer);
      resolve();
    }, milliseconds);
    preloaderTimers.set(timer, resolve);
  });
}

function setPageInert(inert) {
  hiddenPageRegions.forEach((element) => {
    element.inert = inert;
  });
}

function setPreloaderReady() {
  preloaderLoader.isComplete = true;
  preloaderRoot.classList.add("is-ready");
  preloaderRoot.removeAttribute("aria-hidden");
  discoverCursor.activate();
}

function setLoadingProgress(value) {
  const progress = Math.max(0, Math.min(100, Math.round(value)));
  preloaderPercent.textContent = String(progress);
  preloaderLoader.progress = progress;
  discoverCursor.setLoadingProgress(progress);
}

function scrambledText(text, resolvedCharacters) {
  return Array.from(text, (character, index) => {
    if (index < resolvedCharacters || character === " ") return character;
    return scrambleCharacters[Math.floor(Math.random() * scrambleCharacters.length)];
  }).join("");
}

async function resolveTextLine(line) {
  const finalText = line.dataset.final;
  line.classList.add("is-visible");
  for (let count = 0; count <= finalText.length; count += 1) {
    if (preloaderDisposed) return;
    line.textContent = scrambledText(finalText, count);
    await waitForPreloader(PRELOADER_CONFIG.characterDelayMs);
  }
  line.textContent = finalText;
  line.classList.add("is-resolved");
}

async function resolveTextGroup(group, initialDelay) {
  await waitForPreloader(initialDelay);
  const lines = [...group.querySelectorAll(".preloader-text")];
  for (let index = 0; index < lines.length; index += 1) {
    await resolveTextLine(lines[index]);
    if (index < lines.length - 1) await waitForPreloader(PRELOADER_CONFIG.lineDelayMs);
  }
}

function animateLoadingProgress(startedAt) {
  return new Promise((resolve) => {
    let lastProgress = -1;
    function update(now) {
      if (preloaderDisposed) {
        resolve();
        return;
      }
      const progress = Math.min(1, (now - startedAt) / PRELOADER_CONFIG.progressDurationMs);
      const percentage = Math.floor(progress * 100);
      if (percentage !== lastProgress) {
        setLoadingProgress(percentage);
        lastProgress = percentage;
      }
      if (progress === 1) {
        setLoadingProgress(100);
        progressFrame = 0;
        resolve();
        return;
      }
      progressFrame = window.requestAnimationFrame(update);
    }
    progressFrame = window.requestAnimationFrame(update);
  });
}

function finishPreloader() {
  if (preloaderDisposed || !preloaderRoot.isConnected) return;
  discoverCursor.deactivate();
  discoverCursor.removeEventListener("discover-activate", requestPreloaderEnter);
  discoverCursor.removeEventListener("click", requestPreloaderEnter);
  preloaderRoot.remove();
  document.body.classList.remove("is-loading");
  setPageInert(false);
  window.dispatchEvent(new Event("portfolio:preloader-complete"));
}

function requestPreloaderEnter() {
  if (!discoverCursor.isActive || preloaderDisposed || preloaderEntryRequested) return;
  preloaderEntryRequested = true;
  resolvePreloaderEnter();
}

discoverCursor.addEventListener("discover-activate", requestPreloaderEnter);
discoverCursor.addEventListener("click", requestPreloaderEnter);

async function runPreloader() {
  if (preloaderStarted || preloaderDisposed) return;
  preloaderStarted = true;

  if (returningPortfolio) {
    document.body.classList.remove("is-loading");
    setPageInert(false);
    preloaderRoot.remove();
    window.dispatchEvent(new Event("portfolio:preloader-complete"));
    window.setTimeout(scrollToReturnHash, 60);
    return;
  }

  setPageInert(true);
  preloaderRoot.classList.add("is-started");

  if (reducedPreloaderMotion) {
    preloaderTextGroups.forEach((group) => {
      group.querySelectorAll(".preloader-text").forEach((line) => {
        line.textContent = line.dataset.final;
        line.classList.add("is-visible", "is-resolved");
      });
    });
    preloaderSlogan.classList.add("is-visible");
    setLoadingProgress(100);
    setPreloaderReady();
    await preloaderEnterRequested;
    if (preloaderDisposed) return;
    preloaderRoot.classList.add("is-revealing");
    await waitForPreloader(40);
    finishPreloader();
    return;
  }

  const startedAt = performance.now();
  const textResolution = Promise.all([
    resolveTextGroup(preloaderTextGroups[0], PRELOADER_CONFIG.leftTextDelayMs),
    resolveTextGroup(preloaderTextGroups[1], PRELOADER_CONFIG.rightTextDelayMs),
    waitForPreloader(PRELOADER_CONFIG.sloganDelayMs).then(() => preloaderSlogan.classList.add("is-visible"))
  ]);
  await Promise.all([animateLoadingProgress(startedAt), textResolution]);
  if (preloaderDisposed) return;

  setPreloaderReady();
  await preloaderEnterRequested;
  if (preloaderDisposed) return;

  preloaderRoot.classList.add("is-revealing");
  await waitForPreloader(PRELOADER_CONFIG.revealDurationMs);
  finishPreloader();
}

function disposePreloader() {
  if (preloaderDisposed) return;
  preloaderDisposed = true;
  resolvePreloaderEnter();
  discoverCursor.deactivate();
  discoverCursor.removeEventListener("discover-activate", requestPreloaderEnter);
  discoverCursor.removeEventListener("click", requestPreloaderEnter);
  if (progressFrame) window.cancelAnimationFrame(progressFrame);
  preloaderTimers.forEach((resolve, timer) => {
    window.clearTimeout(timer);
    resolve();
  });
  preloaderTimers.clear();
}

window.addEventListener("pagehide", disposePreloader, { once: true });

if (document.readyState === "complete") {
  runPreloader();
} else {
  window.addEventListener("load", runPreloader, { once: true });
}
