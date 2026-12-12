import { createHeroRipple } from "./HeroRipple.js";

const SCENE_CONFIG = {
  modelHeightRatio: 0.76,
  mobileModelHeightRatio: 0.67,
  idleFloatAmplitude: 0.035,
  pointerRotation: 0.15,
  pointerPitch: 0.11,
  backgroundParallax: 5,
  desktopParticles: 34,
  mobileParticles: 18,
  frameInterval: 1000 / 30
};

const hero = document.querySelector("#home");
const modelCanvas = document.querySelector("#hero-model");
const particleCanvas = document.querySelector("#hero-particles");
const rippleCanvas = document.querySelector("#hero-ripple");
const backdrop = document.querySelector(".hero-backdrop");
const status = document.querySelector("#hero-model-status");
const particleContext = particleCanvas?.getContext("2d");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

if (hero && modelCanvas && particleCanvas && backdrop && status && particleContext) {
  initializeHeroScene().catch((error) => {
    console.error("Hero scene failed to initialize.", error);
    status.textContent = "MODEL UNAVAILABLE / CHECK NETWORK";
  });
}

async function initializeHeroScene() {
  const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
    import("three"),
    import("three/addons/loaders/GLTFLoader.js"),
    import("three/addons/environments/RoomEnvironment.js")
  ]);
  let rippleEffect = null;
  try {
    rippleEffect = createHeroRipple(rippleCanvas);
  } catch (error) {
    console.error("The localized hero water ripple could not be initialized.", error);
    rippleCanvas?.remove();
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, 5.8);

  const renderer = new THREE.WebGLRenderer({
    canvas: modelCanvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power"
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const environmentGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = environmentGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  environmentGenerator.dispose();

  const ambientLight = new THREE.HemisphereLight("#f4e4d8", "#352a28", 1.8);
  const keyLight = new THREE.DirectionalLight("#fff1df", 3.1);
  const fillLight = new THREE.DirectionalLight("#d9c2db", 1.4);
  keyLight.position.set(-3.5, 4.5, 5);
  fillLight.position.set(4, -1.5, 3);
  scene.add(ambientLight, keyLight, fillLight);

  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
  const particles = [];
  let modelPivot = null;
  let modelSize = null;
  let mixer = null;
  let animationFrame = 0;
  let lastFrameAt = 0;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let pixelRatio = 1;
  let isVisible = false;
  let isDisposed = false;
  let lastReportedProgress = 0;
  let reducedMotion = reducedMotionQuery.matches;

  const isMobile = () => window.matchMedia("(max-width: 600px)").matches;

  function resize() {
    const bounds = hero.getBoundingClientRect();
    viewportWidth = Math.max(1, bounds.width);
    viewportHeight = Math.max(1, bounds.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.25 : 1.6);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewportWidth, viewportHeight, false);
    camera.aspect = viewportWidth / viewportHeight;
    camera.updateProjectionMatrix();

    particleCanvas.width = Math.round(viewportWidth * pixelRatio);
    particleCanvas.height = Math.round(viewportHeight * pixelRatio);
    particleCanvas.style.width = `${viewportWidth}px`;
    particleCanvas.style.height = `${viewportHeight}px`;
    particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    rippleEffect?.resize(viewportWidth, viewportHeight, pixelRatio);

    if (modelPivot && modelSize) {
      const verticalView = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const horizontalView = verticalView * camera.aspect;
      const targetHeight = verticalView * (isMobile() ? SCENE_CONFIG.mobileModelHeightRatio : SCENE_CONFIG.modelHeightRatio);
      const targetWidth = horizontalView * (isMobile() ? 0.78 : 0.64);
      const scale = Math.min(targetHeight / modelSize.y, targetWidth / modelSize.x);
      modelPivot.scale.setScalar(scale);
    }

    if (reducedMotion) renderFrame(performance.now(), true);
    else scheduleFrame();
  }

  function initializeParticles() {
    const count = isMobile() || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
      ? SCENE_CONFIG.mobileParticles
      : SCENE_CONFIG.desktopParticles;
    const colors = ["rgba(237,228,217,", "rgba(217,194,219,", "rgba(179,146,180,", "rgba(196,71,60,"];

    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: 0.12 + Math.random() * 0.76,
        y: 0.2 + Math.random() * 0.66,
        phase: Math.random() * Math.PI * 2,
        speed: 0.16 + Math.random() * 0.36,
        radius: 0.55 + Math.random() * 1.05,
        alpha: 0.18 + Math.random() * 0.34,
        color: colors[index % colors.length]
      });
    }
  }

  function drawAtmosphere(time) {
    particleContext.clearRect(0, 0, viewportWidth, viewportHeight);
    const phase = time * 0.12;

    particleContext.beginPath();
    particleContext.moveTo(viewportWidth * 0.12, viewportHeight * 0.67);
    particleContext.bezierCurveTo(
      viewportWidth * 0.25, viewportHeight * (0.32 + Math.sin(phase) * 0.025),
      viewportWidth * 0.43, viewportHeight * (0.82 + Math.sin(phase + 1) * 0.025),
      viewportWidth * 0.56, viewportHeight * 0.49
    );
    particleContext.bezierCurveTo(
      viewportWidth * 0.68, viewportHeight * (0.2 + Math.sin(phase + 2) * 0.02),
      viewportWidth * 0.81, viewportHeight * 0.74,
      viewportWidth * 0.91, viewportHeight * 0.34
    );
    particleContext.strokeStyle = "rgba(217,194,219,.17)";
    particleContext.lineWidth = 1;
    particleContext.stroke();

    particleContext.beginPath();
    particleContext.moveTo(viewportWidth * 0.08, viewportHeight * 0.43);
    particleContext.bezierCurveTo(
      viewportWidth * 0.28, viewportHeight * 0.74,
      viewportWidth * 0.34, viewportHeight * 0.23,
      viewportWidth * 0.52, viewportHeight * (0.55 + Math.sin(phase + 1.4) * 0.018)
    );
    particleContext.bezierCurveTo(
      viewportWidth * 0.72, viewportHeight * 0.86,
      viewportWidth * 0.78, viewportHeight * 0.28,
      viewportWidth * 0.94, viewportHeight * 0.6
    );
    particleContext.strokeStyle = "rgba(196,71,60,.13)";
    particleContext.stroke();

    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index];
      const x = particle.x * viewportWidth + Math.sin(time * particle.speed + particle.phase) * 8 + pointer.x * 7;
      const y = particle.y * viewportHeight + Math.cos(time * particle.speed * 0.8 + particle.phase) * 7 + pointer.y * 6;
      particleContext.beginPath();
      particleContext.ellipse(x, y, particle.radius, particle.radius * 0.78, particle.phase, 0, Math.PI * 2);
      particleContext.fillStyle = `${particle.color}${particle.alpha})`;
      particleContext.fill();
    }

    for (let index = 0; index < 3; index += 1) {
      const progress = (time * 0.035 + index / 3) % 1;
      const x = viewportWidth * (0.16 + progress * 0.68);
      const y = viewportHeight * (0.55 + Math.sin(progress * Math.PI * 2 + phase) * 0.19);
      particleContext.beginPath();
      particleContext.arc(x, y, 1.1 + (index % 2) * 0.45, 0, Math.PI * 2);
      particleContext.fillStyle = "rgba(237,228,217,.5)";
      particleContext.fill();
    }
  }

  function drawFrame(time, staticFrame = false) {
    const delta = lastFrameAt ? Math.min((time - lastFrameAt) / 1000, 0.05) : 0;
    lastFrameAt = time;
    const damping = 1 - Math.exp(-7 * delta);
    pointer.x += (pointer.targetX - pointer.x) * damping;
    pointer.y += (pointer.targetY - pointer.y) * damping;
    backdrop.style.setProperty("--hero-parallax-x", `${-pointer.x * SCENE_CONFIG.backgroundParallax}px`);
    backdrop.style.setProperty("--hero-parallax-y", `${-pointer.y * SCENE_CONFIG.backgroundParallax * 0.7}px`);
    drawAtmosphere(staticFrame ? 0 : time / 1000);
    rippleEffect?.update(time, staticFrame);

    if (modelPivot) {
      const seconds = staticFrame ? 0 : time / 1000;
      modelPivot.rotation.y = pointer.x * SCENE_CONFIG.pointerRotation + Math.sin(seconds * 0.2) * 0.012;
      modelPivot.rotation.x = -pointer.y * SCENE_CONFIG.pointerPitch + Math.sin(seconds * 0.16) * 0.008;
      modelPivot.position.y = Math.sin(seconds * 0.45) * SCENE_CONFIG.idleFloatAmplitude;
      modelPivot.position.z = Math.max(0, 1 - Math.hypot(pointer.x, pointer.y)) * 0.025;
      fillLight.intensity = 1.4 + (1 - Math.hypot(pointer.x, pointer.y)) * 0.25;
      fillLight.position.set(4 + pointer.x * 1.2, -1.5 - pointer.y, 3);
      if (mixer && delta) mixer.update(delta);
      renderer.render(scene, camera);
    }
  }

  function renderFrame(time, staticFrame = false) {
    drawFrame(time, staticFrame);
  }

  function scheduleFrame() {
    if (animationFrame || reducedMotion || !isVisible || document.hidden || isDisposed) return;
    animationFrame = requestAnimationFrame(animate);
  }

  function animate(time) {
    animationFrame = 0;
    if (!isVisible || document.hidden || reducedMotion || isDisposed) return;
    if (lastFrameAt && time - lastFrameAt < SCENE_CONFIG.frameInterval) {
      scheduleFrame();
      return;
    }
    drawFrame(time);
    scheduleFrame();
  }

  function handlePointerMove(event) {
    if (event.pointerType === "touch" || reducedMotion) return;
    const bounds = hero.getBoundingClientRect();
    pointer.targetX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
    pointer.targetY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
    rippleEffect?.addPoint(event);
    scheduleFrame();
  }

  function resetPointer() {
    pointer.targetX = 0;
    pointer.targetY = 0;
    rippleEffect?.endStroke();
    scheduleFrame();
  }

  function handleVisibilityChange() {
    if (document.hidden && animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (reducedMotion) {
      renderFrame(performance.now(), true);
    } else {
      scheduleFrame();
    }
  }

  const modelPivotReady = new Promise((resolve) => {
    const loader = new GLTFLoader();
    loader.load(
      "assets/main-model.glb",
      (gltf) => resolve(gltf),
      (event) => {
        if (!event.total) return;
        const progress = Math.round((event.loaded / event.total) * 100);
        if (progress >= lastReportedProgress + 5 || progress === 100) {
          lastReportedProgress = progress;
          status.textContent = `LOADING SPECIMEN / ${progress}%`;
        }
      },
      (error) => {
        console.error("Unable to load assets/main-model.glb.", error);
        status.textContent = "MODEL UNAVAILABLE / CHECK GLB";
        resolve(null);
      }
    );
  });

  initializeParticles();
  resize();
  hero.addEventListener("pointermove", handlePointerMove, { passive: true });
  hero.addEventListener("pointerleave", resetPointer, { passive: true });
  window.addEventListener("blur", resetPointer);
  document.addEventListener("visibilitychange", handleVisibilityChange);
  reducedMotionQuery.addEventListener("change", (event) => {
    reducedMotion = event.matches;
    if (reducedMotion) {
      pointer.targetX = 0;
      pointer.targetY = 0;
      rippleEffect?.clear();
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      renderFrame(performance.now(), true);
    } else {
      scheduleFrame();
    }
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(hero);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) scheduleFrame();
      else if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    }, { threshold: 0.05 }).observe(hero);
  } else {
    isVisible = true;
  }

  window.addEventListener("pagehide", () => {
    isDisposed = true;
    if (animationFrame) cancelAnimationFrame(animationFrame);
    rippleEffect?.dispose();
    renderer.dispose();
    scene.environment?.dispose();
  }, { once: true });

  const gltf = await modelPivotReady;
  if (!gltf) return;

  const model = gltf.scene;
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  modelSize = bounds.getSize(new THREE.Vector3());
  model.position.set(-center.x, -center.y, -center.z);
  modelPivot = new THREE.Group();
  modelPivot.add(model);
  scene.add(modelPivot);

  if (gltf.animations.length) {
    mixer = new THREE.AnimationMixer(model);
    gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
  }

  status.textContent = "OBJECT READY / SPECIMEN 001";
  resize();
}
