let circularLoaderInstance = 0;

class CircularLoader extends HTMLElement {
  static get observedAttributes() {
    return ["progress", "complete", "size", "animation-duration", "color-theme"];
  }

  connectedCallback() {
    if (this.mounted) return;
    this.mounted = true;
    const id = `circular-loader-${++circularLoaderInstance}`;
    this.innerHTML = `
      <svg class="circular-loader-art" viewBox="0 0 600 600" aria-hidden="true">
        <defs>
          <linearGradient id="${id}-surface" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="var(--loader-lavender)"/>
            <stop offset=".27" stop-color="var(--loader-pink)"/>
            <stop offset=".49" stop-color="var(--loader-magenta)"/>
            <stop offset=".53" stop-color="var(--loader-peach)"/>
            <stop offset=".78" stop-color="var(--loader-champagne)"/>
            <stop offset="1" stop-color="var(--loader-cream)"/>
          </linearGradient>
          <radialGradient id="${id}-shade" cx=".5" cy=".5" r=".72">
            <stop offset=".68" stop-color="#000" stop-opacity="0"/>
            <stop offset="1" stop-color="#100c13" stop-opacity=".26"/>
          </radialGradient>
        </defs>
        <g class="loader-ring-scale">
          <circle class="loader-disc" cx="300" cy="300" r="230" fill="url(#${id}-surface)"/>
          <circle class="loader-disc-shade" cx="300" cy="300" r="230" fill="url(#${id}-shade)"/>
          <circle class="loader-rim" cx="300" cy="300" r="230"/>
          <circle class="loader-orbit" cx="300" cy="300" r="240"/>
        </g>
      </svg>
    `;
    this.setAttribute("role", "img");
    this.setAttribute("aria-label", "Abstract circular loading artwork");
    this.applyConfiguration();
    this.updateProgress();
    this.updateCompletion();
  }

  attributeChangedCallback(name) {
    if (!this.mounted) return;
    if (name === "progress") this.updateProgress();
    if (name === "complete") this.updateCompletion();
    if (name === "size" || name === "animation-duration" || name === "color-theme") this.applyConfiguration();
  }

  get progress() {
    return Number(this.getAttribute("progress") || 0);
  }

  set progress(value) {
    const normalized = Math.max(0, Math.min(100, Number(value) || 0));
    this.setAttribute("progress", String(normalized));
  }

  get isComplete() {
    return this.hasAttribute("complete");
  }

  set isComplete(value) {
    this.toggleAttribute("complete", Boolean(value));
  }

  get size() {
    return this.getAttribute("size") || "min(48vmin, 620px)";
  }

  set size(value) {
    this.setAttribute("size", value);
  }

  get animationDuration() {
    return this.getAttribute("animation-duration") || "24s";
  }

  set animationDuration(value) {
    this.setAttribute("animation-duration", value);
  }

  get colorTheme() {
    return this.getAttribute("color-theme") || "dich";
  }

  set colorTheme(value) {
    this.setAttribute("color-theme", value);
  }

  applyConfiguration() {
    if (this.hasAttribute("size")) this.style.setProperty("--loader-size", this.getAttribute("size"));
    else this.style.removeProperty("--loader-size");
    if (this.hasAttribute("animation-duration")) {
      this.style.setProperty("--loader-rotation-duration", this.getAttribute("animation-duration"));
    } else {
      this.style.removeProperty("--loader-rotation-duration");
    }
    this.dataset.colorTheme = this.colorTheme;
  }

  updateProgress() {
    const progress = this.progress / 100;
    this.style.setProperty("--loader-progress", String(progress));
    this.style.setProperty("--loader-ring-scale", String(.1 + progress * .9));
    this.style.setProperty("--loader-orbit-opacity", String(Math.max(0, Math.min(1, (progress - .18) / .54))));
  }

  updateCompletion() {
    this.classList.toggle("is-complete", this.isComplete);
  }
}

customElements.define("circular-loader", CircularLoader);
