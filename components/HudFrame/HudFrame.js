(() => {
  const tagName = "hud-frame";
  if (customElements.get(tagName)) return;

  const svgNamespace = "http://www.w3.org/2000/svg";
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const format = (value) => Number(value.toFixed(2));

  class HudFrame extends HTMLElement {
    constructor() {
      super();
      this.svg = document.createElementNS(svgNamespace, "svg");
      this.svg.setAttribute("class", "hud-frame__svg");
      this.svg.setAttribute("aria-hidden", "true");
      this.append(this.svg);
      this.resizeFrame = 0;
      this.handleResize = this.handleResize.bind(this);
      this.render = this.render.bind(this);
    }

    connectedCallback() {
      this.render();
      window.addEventListener("resize", this.handleResize, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", this.handleResize, { passive: true });
      }
    }

    disconnectedCallback() {
      window.removeEventListener("resize", this.handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", this.handleResize);
      }
      if (this.resizeFrame) cancelAnimationFrame(this.resizeFrame);
    }

    handleResize() {
      if (this.resizeFrame) cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.render();
      });
    }

    render() {
      const width = Math.max(1, this.clientWidth || document.documentElement.clientWidth || window.innerWidth);
      const height = Math.max(1, this.clientHeight || window.innerHeight);
      const rim = clamp(Math.min(width, height) * 0.024, 8, 20);
      const x = (value) => format(value);
      const points = [
        [rim * 1.65, rim],
        [width * 0.402, rim],
        [width * 0.414, rim * 1.62],
        [width * 0.586, rim * 1.62],
        [width * 0.598, rim],
        [width - rim * 1.65, rim],
        [width - rim, rim * 1.65],
        [width - rim, height * 0.292],
        [width - rim * 1.78, height * 0.316],
        [width - rim * 1.78, height * 0.626],
        [width - rim, height * 0.65],
        [width - rim, height - rim * 1.65],
        [width - rim * 1.65, height - rim],
        [width * 0.79, height - rim],
        [width * 0.78, height - rim * 1.52],
        [width * 0.742, height - rim * 1.52],
        [width * 0.732, height - rim],
        [width * 0.235, height - rim],
        [width * 0.224, height - rim * 1.42],
        [width * 0.197, height - rim * 1.42],
        [width * 0.186, height - rim],
        [rim * 1.65, height - rim],
        [rim, height - rim * 1.65],
        [rim, height * 0.658],
        [rim * 1.78, height * 0.635],
        [rim * 1.78, height * 0.351],
        [rim, height * 0.326],
        [rim, rim * 1.65]
      ];
      const contour = `M${x(points[0][0])} ${x(points[0][1])} ${points.slice(1).map(([px, py]) => `L${x(px)} ${x(py)}`).join(" ")} Z`;
      const outer = `M0 0 H${x(width)} V${x(height)} H0 Z`;

      this.svg.setAttribute("viewBox", `0 0 ${x(width)} ${x(height)}`);
      this.svg.replaceChildren();
      this.svg.append(this.createPath("hud-frame__shell", `${outer} ${contour}`, { "fill-rule": "evenodd" }));
      this.svg.append(this.createPath("hud-frame__edge", contour));

      const details = [
        `M${x(rim * 0.45)} ${x(rim * 0.55)} V${x(rim * 1.35)} H${x(rim * 1.45)}`,
        `M${x(width - rim * 0.45)} ${x(rim * 0.55)} V${x(rim * 1.35)} H${x(width - rim * 1.45)}`,
        `M${x(rim * 0.45)} ${x(height - rim * 0.55)} V${x(height - rim * 1.35)} H${x(rim * 1.45)}`,
        `M${x(width - rim * 0.45)} ${x(height - rim * 0.55)} V${x(height - rim * 1.35)} H${x(width - rim * 1.45)}`,
        `M${x(rim * 0.45)} ${x(height * 0.435)} H${x(rim * 1.16)}`,
        `M${x(rim * 0.45)} ${x(height * 0.455)} H${x(rim * 0.92)}`,
        `M${x(width - rim * 0.45)} ${x(height * 0.565)} H${x(width - rim * 1.16)}`,
        `M${x(width - rim * 0.45)} ${x(height * 0.585)} H${x(width - rim * 0.92)}`
      ].join(" ");
      this.svg.append(this.createPath("hud-frame__detail", details));
      this.svg.append(this.createPath(
        "hud-frame__accent",
        `M${x(rim * 0.46)} ${x(height * 0.79)} H${x(rim * 1.05)} M${x(width - rim * 0.46)} ${x(height * 0.215)} H${x(width - rim * 1.05)}`
      ));

      const label = document.createElementNS(svgNamespace, "text");
      label.setAttribute("class", "hud-frame__label");
      label.setAttribute("x", x(width / 2));
      label.setAttribute("y", x(rim * 1.13));
      label.textContent = "ROU // FRAME SYSTEM";
      this.svg.append(label);
    }

    createPath(className, d, attributes = {}) {
      const path = document.createElementNS(svgNamespace, "path");
      path.setAttribute("class", className);
      path.setAttribute("d", d);
      Object.entries(attributes).forEach(([name, value]) => path.setAttribute(name, value));
      return path;
    }
  }

  customElements.define(tagName, HudFrame);
})();
