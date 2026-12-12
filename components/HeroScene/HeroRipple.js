const RIPPLE_CONFIG = Object.freeze({
  strength: 0.68,
  radius: 28,
  speed: 1.15,
  frequency: 38,
  decay: 0.72,
  distortionAmount: 30
});

const MAX_TRAIL_SAMPLES = 240;

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uBackground;
  uniform sampler2D uTrail;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  uniform vec2 uTrailTexel;
  uniform float uTime;
  uniform float uStrength;
  uniform float uSpeed;
  uniform float uFrequency;
  uniform float uDistortionAmount;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv) {
    float viewportAspect = uResolution.x / uResolution.y;
    float imageAspect = uImageSize.x / uImageSize.y;
    vec2 crop = vec2(1.0);

    if (viewportAspect > imageAspect) {
      crop.y = imageAspect / viewportAspect;
    } else {
      crop.x = viewportAspect / imageAspect;
    }

    return (uv - 0.5) * crop + 0.5;
  }

  void main() {
    float mask = texture2D(uTrail, vUv).a;
    float left = texture2D(uTrail, vUv - vec2(uTrailTexel.x, 0.0)).a;
    float right = texture2D(uTrail, vUv + vec2(uTrailTexel.x, 0.0)).a;
    float below = texture2D(uTrail, vUv - vec2(0.0, uTrailTexel.y)).a;
    float above = texture2D(uTrail, vUv + vec2(0.0, uTrailTexel.y)).a;
    vec2 gradient = vec2(right - left, above - below);
    float active = smoothstep(0.025, 0.16, mask);
    float edge = clamp(length(gradient) * 2.8, 0.0, 1.0);
    float phase = uTime * uSpeed - (vUv.x + vUv.y * 0.63) * uFrequency;
    float pulse = 0.9 + 0.1 * sin(phase);
    vec2 normal = normalize(gradient + vec2(0.00001));
    float displacement = uDistortionAmount * active * (0.45 + edge * 0.55) * pulse;
    vec2 sourceUv = clamp(
      coverUv(vUv) + normal * displacement / uResolution,
      vec2(0.0),
      vec2(1.0)
    );
    vec3 refracted = texture2D(uBackground, sourceUv).rgb;
    refracted += vec3(0.012, 0.008, 0.004) * active * pulse;

    gl_FragColor = vec4(refracted, active * uStrength * pulse);
  }
`;

export function createHeroRipple(canvas) {
  if (!canvas) return null;

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "low-power"
  });
  if (!gl) {
    console.error("WebGL is unavailable; the hero water ripple is disabled.");
    canvas.remove();
    return null;
  }

  const trailCanvas = document.createElement("canvas");
  const trailContext = trailCanvas.getContext("2d", { alpha: true });
  if (!trailContext) {
    console.error("A 2D canvas is unavailable; the hero water ripple is disabled.");
    canvas.remove();
    return null;
  }

  const program = createProgram(gl);
  const positionBuffer = gl.createBuffer();
  const backgroundTexture = createTexture(gl);
  const trailTexture = createTexture(gl);
  if (!positionBuffer || !backgroundTexture || !trailTexture) {
    throw new Error("Unable to allocate WebGL resources for the hero water ripple.");
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1,
    1, -1,
    -1, 1,
    1, 1
  ]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const positionLocation = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    background: gl.getUniformLocation(program, "uBackground"),
    trail: gl.getUniformLocation(program, "uTrail"),
    resolution: gl.getUniformLocation(program, "uResolution"),
    imageSize: gl.getUniformLocation(program, "uImageSize"),
    trailTexel: gl.getUniformLocation(program, "uTrailTexel"),
    time: gl.getUniformLocation(program, "uTime"),
    strength: gl.getUniformLocation(program, "uStrength"),
    speed: gl.getUniformLocation(program, "uSpeed"),
    frequency: gl.getUniformLocation(program, "uFrequency"),
    distortionAmount: gl.getUniformLocation(program, "uDistortionAmount")
  };

  gl.uniform1i(uniforms.background, 0);
  gl.uniform1i(uniforms.trail, 1);
  gl.uniform1f(uniforms.strength, RIPPLE_CONFIG.strength);
  gl.uniform1f(uniforms.speed, RIPPLE_CONFIG.speed);
  gl.uniform1f(uniforms.frequency, RIPPLE_CONFIG.frequency);
  gl.uniform1f(uniforms.distortionAmount, RIPPLE_CONFIG.distortionAmount);
  gl.clearColor(0, 0, 0, 0);
  gl.disable(gl.BLEND);

  const image = new Image();
  const samples = [];
  const pointer = { x: 0, y: 0, time: 0, speed: 0, hasPosition: false };
  let pendingSample = null;
  let previousPoint = null;
  let breakBeforeNext = true;
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let lastSampleAt = 0;
  let lastFrameAt = 0;
  let trailEnergy = 0;
  let imageReady = false;
  let disposed = false;

  function resize(nextWidth, nextHeight, nextPixelRatio) {
    width = Math.max(1, nextWidth);
    height = Math.max(1, nextHeight);
    pixelRatio = Math.min(1.25, nextPixelRatio || 1);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.resolution, width, height);

    trailCanvas.width = Math.max(1, Math.round(width * pixelRatio));
    trailCanvas.height = Math.max(1, Math.round(height * pixelRatio));
    trailContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    gl.uniform2f(uniforms.trailTexel, 1 / trailCanvas.width, 1 / trailCanvas.height);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trailTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      trailCanvas.width,
      trailCanvas.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    clear();
  }

  function addPoint(event) {
    if (disposed || event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    const scaleX = canvas.clientWidth / Math.max(1, bounds.width);
    const scaleY = canvas.clientHeight / Math.max(1, bounds.height);
    const x = Math.max(0, Math.min(width, (event.clientX - bounds.left) * scaleX));
    const y = Math.max(0, Math.min(height, (event.clientY - bounds.top) * scaleY));
    const now = performance.now();
    const elapsed = pointer.hasPosition ? Math.max(1, now - pointer.time) : 1;
    const speed = pointer.hasPosition
      ? Math.hypot(x - pointer.x, y - pointer.y) * 1000 / elapsed
      : 0;
    const sample = { x, y, speed, breakBefore: breakBeforeNext };
    pointer.x = x;
    pointer.y = y;
    pointer.time = now;
    pointer.speed = speed;
    pointer.hasPosition = true;
    breakBeforeNext = false;

    const sampleInterval = 1000 / RIPPLE_CONFIG.frequency;
    if (!lastSampleAt || now - lastSampleAt >= sampleInterval) {
      if (pendingSample) samples.push(pendingSample);
      samples.push(sample);
      pendingSample = null;
      lastSampleAt = now;
    } else {
      pendingSample = sample;
    }

    while (samples.length > MAX_TRAIL_SAMPLES) {
      samples.shift();
      if (samples.length) samples[0].breakBefore = true;
    }
  }

  function endStroke() {
    if (pendingSample) {
      samples.push(pendingSample);
      pendingSample = null;
    }
    lastSampleAt = 0;
    breakBeforeNext = true;
    pointer.hasPosition = false;
  }

  function update(time, staticFrame = false) {
    if (disposed || !imageReady) return;
    if (staticFrame) {
      clear();
      return;
    }

    const delta = lastFrameAt ? Math.max(0, (time - lastFrameAt) / 1000) : 0;
    lastFrameAt = time;
    const sampleInterval = 1000 / RIPPLE_CONFIG.frequency;
    if (pendingSample && time - lastSampleAt >= sampleInterval) {
      samples.push(pendingSample);
      pendingSample = null;
      lastSampleAt = time;
    }

    let needsRender = trailEnergy > 0;
    const fade = 1 - Math.exp(-RIPPLE_CONFIG.decay * delta);
    if (trailEnergy > 0) {
      trailContext.save();
      trailContext.globalCompositeOperation = "destination-out";
      trailContext.globalAlpha = fade;
      trailContext.fillStyle = "#000";
      trailContext.shadowBlur = 0;
      trailContext.fillRect(0, 0, width, height);
      trailContext.restore();
      trailEnergy *= Math.exp(-RIPPLE_CONFIG.decay * delta);
    }

    for (let index = 0; index < samples.length; index += 1) {
      const sample = samples[index];
      if (sample.breakBefore) previousPoint = null;
      if (previousPoint) {
        drawSegment(previousPoint, sample);
        trailEnergy = 1;
        needsRender = true;
      }
      previousPoint = sample;
    }
    samples.length = 0;

    if (trailEnergy <= 0.008) {
      trailEnergy = 0;
      previousPoint = null;
      trailContext.clearRect(0, 0, width, height);
    }

    if (needsRender) {
      uploadTrail();
      render(time);
    }
  }

  function drawSegment(from, to) {
    const speed = Math.max(0, Math.min(1, to.speed / 1000));
    trailContext.save();
    trailContext.globalCompositeOperation = "source-over";
    trailContext.globalAlpha = 0.42 + speed * 0.16;
    trailContext.strokeStyle = "#fff";
    trailContext.lineWidth = Math.min(RIPPLE_CONFIG.radius * 0.72, 3 + speed * RIPPLE_CONFIG.radius * 0.48);
    trailContext.lineCap = "round";
    trailContext.lineJoin = "round";
    trailContext.shadowColor = "rgba(255,255,255,.8)";
    trailContext.shadowBlur = RIPPLE_CONFIG.radius * (0.18 + speed * 0.28);
    trailContext.beginPath();
    trailContext.moveTo(from.x, from.y);
    trailContext.lineTo(to.x, to.y);
    trailContext.stroke();
    trailContext.restore();
  }

  function render(time) {
    if (!imageReady || disposed) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, backgroundTexture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trailTexture);
    gl.uniform1f(uniforms.time, time / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function clear() {
    samples.length = 0;
    pendingSample = null;
    previousPoint = null;
    breakBeforeNext = true;
    pointer.hasPosition = false;
    trailEnergy = 0;
    trailContext.clearRect(0, 0, width, height);

    if (imageReady) {
      uploadTrail();
      render(performance.now());
    }
  }

  function uploadTrail() {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trailTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, trailCanvas);
  }

  image.onload = () => {
    if (disposed) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, backgroundTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform2f(uniforms.imageSize, image.naturalWidth, image.naturalHeight);
    imageReady = true;
    clear();
  };
  image.onerror = (error) => {
    console.error("Unable to load the hero background for the water ripple.", error);
    canvas.remove();
  };
  image.src = "assets/jada-background.png";

  return {
    addPoint,
    clear,
    dispose() {
      disposed = true;
      image.onload = null;
      image.onerror = null;
      gl.deleteTexture(backgroundTexture);
      gl.deleteTexture(trailTexture);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
    },
    endStroke,
    resize,
    update
  };
}

function createTexture(gl) {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0])
  );
  return texture;
}

function createProgram(gl) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create the hero ripple shader program.");

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || "Unknown WebGL program link error.";
    gl.deleteProgram(program);
    throw new Error(message);
  }

  return program;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create a hero ripple shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Unknown WebGL shader compilation error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }

  return shader;
}
