(() => {
  const tagName = "preloader-stars";
  if (customElements.get(tagName)) return;

  const colors = [
    [170, 157, 190],
    [202, 195, 207],
    [190, 151, 174]
  ];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  class PreloaderStars extends HTMLElement {
    constructor() {
      super();
      this.canvas = document.createElement("canvas");
      this.canvas.className = "preloader-stars__canvas";
      this.canvas.setAttribute("aria-hidden", "true");
      this.context = this.canvas.getContext("2d", { alpha: true });
      this.particles = [];
      this.width = 0;
      this.height = 0;
      this.animationFrame = 0;
      this.resizeFrame = 0;
      this.lastFrameTime = 0;
      this.isActive = false;
      this.motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.handleResize = this.handleResize.bind(this);
      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
      this.handleMotionChange = this.handleMotionChange.bind(this);
      this.animate = this.animate.bind(this);
      this.append(this.canvas);
    }

    connectedCallback() {
      if (this.isActive) return;
      this.isActive = true;
      window.addEventListener("resize", this.handleResize, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", this.handleResize, { passive: true });
      }
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
      if (this.motionPreference.addEventListener) {
        this.motionPreference.addEventListener("change", this.handleMotionChange);
      } else {
        this.motionPreference.addListener(this.handleMotionChange);
      }
      this.resizeCanvas();
      this.updateAnimation();
    }

    disconnectedCallback() {
      if (!this.isActive) return;
      this.isActive = false;
      window.removeEventListener("resize", this.handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", this.handleResize);
      }
      document.removeEventListener("visibilitychange", this.handleVisibilityChange);
      if (this.motionPreference.removeEventListener) {
        this.motionPreference.removeEventListener("change", this.handleMotionChange);
      } else {
        this.motionPreference.removeListener(this.handleMotionChange);
      }
      this.stopAnimation();
      if (this.resizeFrame) cancelAnimationFrame(this.resizeFrame);
    }

    handleResize() {
      if (this.resizeFrame) cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.resizeCanvas();
      });
    }

    handleVisibilityChange() {
      this.updateAnimation();
    }

    handleMotionChange() {
      this.updateAnimation();
    }

    resizeCanvas() {
      if (!this.context) return;
      const bounds = this.getBoundingClientRect();
      const width = Math.max(1, bounds.width || window.innerWidth);
      const height = Math.max(1, bounds.height || window.innerHeight);
      const scaleX = this.width ? width / this.width : 1;
      const scaleY = this.height ? height / this.height : 1;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

      this.width = width;
      this.height = height;
      this.canvas.width = Math.round(width * pixelRatio);
      this.canvas.height = Math.round(height * pixelRatio);
      this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      this.particles.forEach((particle) => {
        particle.x *= scaleX;
        particle.y *= scaleY;
      });

      const particleCount = clamp(Math.round(width * height / 38000), 14, 40);
      while (this.particles.length < particleCount) this.particles.push(this.createParticle());
      this.particles.length = particleCount;
      this.drawFrame(0, 0);
    }

    createParticle() {
      const color = colors[Math.floor(Math.random() * colors.length)];
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: .45 + Math.random() * .65,
        alpha: .035 + Math.random() * .065,
        twinkle: .01 + Math.random() * .035,
        frequency: .18 + Math.random() * .36,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - .5) * .8,
        driftY: (Math.random() - .5) * .65,
        color
      };
    }

    updateAnimation() {
      if (!this.isActive || this.motionPreference.matches || document.hidden || !this.context) {
        this.stopAnimation();
        this.drawFrame(0, 0);
        return;
      }
      if (!this.animationFrame) this.animationFrame = requestAnimationFrame(this.animate);
    }

    stopAnimation() {
      if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
      this.animationFrame = 0;
      this.lastFrameTime = 0;
    }

    animate(now) {
      this.animationFrame = 0;
      if (!this.isActive || this.motionPreference.matches || document.hidden) return;
      const delta = this.lastFrameTime ? Math.min((now - this.lastFrameTime) / 1000, .08) : 0;
      this.lastFrameTime = now;
      this.drawFrame(delta, now / 1000);
      this.animationFrame = requestAnimationFrame(this.animate);
    }

    drawFrame(delta, time) {
      if (!this.context) return;
      const context = this.context;
      context.clearRect(0, 0, this.width, this.height);

      this.particles.forEach((particle) => {
        particle.x += particle.driftX * delta;
        particle.y += particle.driftY * delta;
        if (particle.x < -2) particle.x = this.width + 2;
        if (particle.x > this.width + 2) particle.x = -2;
        if (particle.y < -2) particle.y = this.height + 2;
        if (particle.y > this.height + 2) particle.y = -2;

        const shimmer = (Math.sin(time * particle.frequency + particle.phase) + 1) / 2;
        const alpha = particle.alpha + particle.twinkle * shimmer;
        context.fillStyle = `rgba(${particle.color.join(",")},${alpha.toFixed(3)})`;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
    }
  }

  customElements.define(tagName, PreloaderStars);
})();
