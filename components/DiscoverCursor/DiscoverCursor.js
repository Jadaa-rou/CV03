class DiscoverCursor extends HTMLElement {
  static get observedAttributes() {
    return ["diameter", "background-color", "text-size", "max-movement", "smoothing", "animation-duration"];
  }

  constructor() {
    super();
    this.initialized = false;
    this.frame = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.currentX = 0;
    this.currentY = 0;
    this.lastFrameTime = 0;
    this.idleReturnTimer = 0;
    this.pointerX = null;
    this.pointerY = null;
    this.loaderElement = null;
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerOut = this.handlePointerOut.bind(this);
    this.handleViewportChange = this.handleViewportChange.bind(this);
    this.animateMovement = this.animateMovement.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    this.innerHTML = `
      <span class="discover-cursor__core">
        <span class="discover-cursor__disc">
          <span class="discover-cursor__label" aria-hidden="true">DISCOVER</span>
        </span>
      </span>
    `;
    this.setAttribute("aria-label", "Discover — enter portfolio");
    this.setAttribute("aria-hidden", "true");
    this.setAttribute("role", "button");
    this.tabIndex = -1;
    this.applyConfiguration();
    this.setLoadingProgress(0);
    this.addEventListener("keydown", this.handleKeyDown);
    this.addEventListener("click", this.handleClick);
  }

  disconnectedCallback() {
    this.deactivate();
    this.removeEventListener("keydown", this.handleKeyDown);
    this.removeEventListener("click", this.handleClick);
  }

  attributeChangedCallback() {
    if (this.initialized) this.applyConfiguration();
  }

  get isActive() {
    return this.dataset.active === "true";
  }

  setLoadingProgress(value) {
    const progress = Math.max(0, Math.min(100, Number(value) || 0)) / 100;
    const coreScale = .1 + progress * .9;
    const labelOpacity = Math.max(0, Math.min(1, (coreScale - .82) / .16));
    this.style.setProperty("--discover-core-scale", String(coreScale));
    this.style.setProperty("--discover-label-opacity", String(labelOpacity));
    if (!this.isActive) this.dataset.loading = "true";
  }

  get maxMovement() {
    const value = Number.parseFloat(this.getAttribute("max-movement"));
    return this.hasAttribute("max-movement") && Number.isFinite(value)
      ? Math.max(0, value)
      : 25;
  }

  set maxMovement(value) {
    const movement = Number.parseFloat(value);
    this.setAttribute("max-movement", `${movement}px`);
  }

  get diameter() {
    return this.getAttribute("diameter") || "";
  }

  set diameter(value) {
    this.setAttribute("diameter", value);
  }

  get textSize() {
    return this.getAttribute("text-size") || "";
  }

  set textSize(value) {
    this.setAttribute("text-size", value);
  }

  get smoothing() {
    const value = Number(this.getAttribute("smoothing"));
    return this.hasAttribute("smoothing") && Number.isFinite(value)
      ? Math.max(.01, Math.min(1, value))
      : .16;
  }

  set smoothing(value) {
    this.setAttribute("smoothing", String(value));
  }

  applyConfiguration() {
    const attributes = [
      ["diameter", "--discover-diameter"],
      ["background-color", "--discover-background"],
      ["text-size", "--discover-text-size"],
      ["animation-duration", "--discover-animation-duration"]
    ];
    attributes.forEach(([attribute, property]) => {
      if (this.hasAttribute(attribute)) {
        this.style.setProperty(property, this.getAttribute(attribute));
      } else {
        this.style.removeProperty(property);
      }
    });
  }

  activate() {
    if (this.isActive) return;
    this.dataset.loading = "false";
    this.dataset.active = "true";
    this.removeAttribute("aria-hidden");
    this.tabIndex = 0;
    this.loaderElement = document.querySelector("#preloader-loader");
    this.updateArtworkCenter();
    window.addEventListener("resize", this.handleViewportChange, { passive: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
    document.addEventListener("pointerout", this.handlePointerOut);
    window.addEventListener("blur", this.handlePointerOut);
  }

  deactivate() {
    window.removeEventListener("pointermove", this.handlePointerMove);
    document.removeEventListener("pointerout", this.handlePointerOut);
    window.removeEventListener("resize", this.handleViewportChange);
    window.removeEventListener("blur", this.handlePointerOut);
    this.clearIdleReturn();
    if (this.frame) window.cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.currentX = 0;
    this.currentY = 0;
    this.lastFrameTime = 0;
    this.pointerX = null;
    this.pointerY = null;
    this.renderPosition();
    this.dataset.loading = "false";
    this.dataset.active = "false";
    this.setAttribute("aria-hidden", "true");
    this.tabIndex = -1;
  }

  handlePointerMove(event) {
    if (!this.isActive) return;
    if (event.pointerType === "touch") {
      this.clearIdleReturn();
      this.returnToRest();
      return;
    }
    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.updateTargetFromPointer();
    this.scheduleIdleReturn();
  }

  handlePointerOut(event) {
    if (event.type === "blur" || !event.relatedTarget) {
      this.clearIdleReturn();
      this.returnToRest();
    }
  }

  handleViewportChange() {
    this.updateArtworkCenter();
    if (this.pointerX !== null && this.pointerY !== null) this.updateTargetFromPointer();
  }

  updateArtworkCenter() {
    if (!this.loaderElement) return;
    const bounds = this.loaderElement.getBoundingClientRect();
    this.artworkCenterX = bounds.left + bounds.width / 2;
    this.artworkCenterY = bounds.top + bounds.height / 2;
    this.style.setProperty("--discover-center-x", `${this.artworkCenterX}px`);
    this.style.setProperty("--discover-center-y", `${this.artworkCenterY}px`);
  }

  updateTargetFromPointer() {
    if (!this.loaderElement) return;
    const bounds = this.loaderElement.getBoundingClientRect();
    const deltaX = this.pointerX - this.artworkCenterX;
    const deltaY = this.pointerY - this.artworkCenterY;
    const distance = Math.hypot(deltaX, deltaY);
    const artworkRadius = bounds.width * .4;
    const discoverRadius = this.getBoundingClientRect().width / 2;
    const movementLimit = Math.min(this.maxMovement, Math.max(0, artworkRadius - discoverRadius));
    const movement = Math.min(movementLimit, distance / 250 * this.maxMovement);
    const ratio = distance > 0 ? movement / distance : 0;
    this.targetX = deltaX * ratio;
    this.targetY = deltaY * ratio;
    this.requestMovementFrame();
  }

  returnToRest() {
    this.pointerX = null;
    this.pointerY = null;
    this.targetX = 0;
    this.targetY = 0;
    this.requestMovementFrame();
  }

  scheduleIdleReturn() {
    this.clearIdleReturn();
    this.idleReturnTimer = window.setTimeout(() => {
      this.idleReturnTimer = 0;
      this.returnToRest();
    }, 700);
  }

  clearIdleReturn() {
    if (!this.idleReturnTimer) return;
    window.clearTimeout(this.idleReturnTimer);
    this.idleReturnTimer = 0;
  }

  requestMovementFrame() {
    if (!this.isActive || this.frame) return;
    this.frame = window.requestAnimationFrame(this.animateMovement);
  }

  animateMovement() {
    const now = performance.now();
    this.frame = 0;
    if (!this.isActive) return;
    const smoothing = this.smoothing;
    const elapsed = this.lastFrameTime ? Math.min(64, now - this.lastFrameTime) : 1000 / 60;
    const interpolation = 1 - Math.pow(1 - smoothing, elapsed / (1000 / 60));
    this.lastFrameTime = now;
    this.currentX += (this.targetX - this.currentX) * interpolation;
    this.currentY += (this.targetY - this.currentY) * interpolation;
    if (Math.abs(this.targetX - this.currentX) < .1) this.currentX = this.targetX;
    if (Math.abs(this.targetY - this.currentY) < .1) this.currentY = this.targetY;
    this.renderPosition();
    if (this.currentX !== this.targetX || this.currentY !== this.targetY) {
      this.frame = window.requestAnimationFrame(this.animateMovement);
    } else {
      this.lastFrameTime = 0;
    }
  }

  renderPosition() {
    this.style.setProperty("--discover-x", `${this.currentX.toFixed(2)}px`);
    this.style.setProperty("--discover-y", `${this.currentY.toFixed(2)}px`);
  }

  handleClick(event) {
    if (!this.isActive) return;
    event.preventDefault();
    this.dispatchEvent(new CustomEvent("discover-activate", { bubbles: true }));
  }

  handleKeyDown(event) {
    if (!this.isActive || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    this.dispatchEvent(new CustomEvent("discover-activate", { bubbles: true }));
  }
}

customElements.define("discover-cursor", DiscoverCursor);
