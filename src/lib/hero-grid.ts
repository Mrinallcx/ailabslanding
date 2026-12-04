/**
 * Hero background — WebGL port of Base.org VideoShaderCanvas.
 * Hover magnifies/colorizes grid lines near the cursor (no dark overlay).
 */

const LINE_FRAGMENT_SHADER = `
precision mediump float;

#define TRAIL_MAX 8

varying vec2 vUv;
uniform sampler2D u_texture;
uniform vec2 u_resolutionPixels;
uniform float u_resolution;
uniform float u_scale;
uniform float u_contrast;
uniform float u_vertical;
uniform float u_invert;
uniform vec3 u_fgColor;
uniform float u_fgAlpha;
uniform vec3 u_bgColor;
uniform float u_color;
uniform float u_blankSpots;
uniform float u_showGaps;
uniform float u_gapCell;
uniform float u_capRoundness;
uniform float u_lineColorCount;
uniform vec3 u_lineColors[4];
uniform vec2 u_mouseTrail[TRAIL_MAX];
uniform int u_mouseTrailCount;
uniform float u_viewAspect;
uniform float u_mouseRadius;
uniform float u_mouseStrength;

float lumOf(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float mouseInfluenceAt(vec2 uv) {
  float influence = 0.0;
  for (int i = 0; i < TRAIL_MAX; i++) {
    float fi = float(i);
    float useSegment = 1.0 - step(float(u_mouseTrailCount), fi);
    vec2 d = uv - u_mouseTrail[i];
    d.x *= u_viewAspect;
    float dist = length(d);
    float t = 1.0 - smoothstep(0.0, u_mouseRadius, dist);
    float wi = exp(-0.42 * fi);
    influence = max(influence, t * t * wi * useSegment);
  }
  return influence * u_mouseStrength;
}

float sampleLum(vec2 uv) {
  vec4 t = texture2D(u_texture, uv);
  float lum = lumOf(t.rgb);
  lum = clamp((lum - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  if (u_invert > 0.5) lum = 1.0 - lum;
  lum = min(1.0, lum + mouseInfluenceAt(uv) * 0.42);
  return lum;
}

vec2 lumToThickness(float lum) {
  float halfThickness;
  float blankBand = 0.0;
  if (u_blankSpots > 0.5) {
    if (lum < 0.20) {
      halfThickness = 0.0;
      blankBand = 1.0;
    } else if (lum < 0.40) {
      halfThickness = 0.0625;
    } else if (lum < 0.60) {
      halfThickness = 0.25;
    } else if (lum < 0.80) {
      halfThickness = 0.375;
    } else {
      halfThickness = 0.5;
    }
  } else {
    if (lum < 0.25) halfThickness = 0.0625;
    else if (lum < 0.5) halfThickness = 0.25;
    else if (lum < 0.75) halfThickness = 0.375;
    else halfThickness = 0.5;
  }
  halfThickness *= u_scale;
  return vec2(halfThickness, blankBand);
}

vec2 sampleCellThickness(vec2 cellId, vec2 cellCount, vec2 cellSize) {
  vec2 c = clamp(cellId, vec2(0.0), max(cellCount - vec2(1.0), vec2(0.0)));
  vec2 cc = (c + 0.5) * cellSize;
  return lumToThickness(sampleLum(cc));
}

bool thicknessMatches(vec2 a, vec2 b) {
  if (a.y > 0.5 && b.y > 0.5) return true;
  if (a.y > 0.5 || b.y > 0.5) return false;
  return abs(a.x - b.x) < 0.001;
}

int lumToThicknessTier(float lum) {
  if (u_blankSpots > 0.5) {
    if (lum < 0.20) return -1;
    if (lum < 0.40) return 0;
    if (lum < 0.60) return 1;
    if (lum < 0.80) return 2;
    return 3;
  }
  if (lum < 0.25) return 0;
  if (lum < 0.5) return 1;
  if (lum < 0.75) return 2;
  return 3;
}

vec3 lineColorForTier(int tier) {
  if (tier < 0) return u_fgColor;
  if (u_lineColorCount < 0.5) return u_fgColor;
  if (float(tier) >= u_lineColorCount) return u_fgColor;
  if (tier == 0) return u_lineColors[0];
  if (tier == 1) return u_lineColors[1];
  if (tier == 2) return u_lineColors[2];
  return u_lineColors[3];
}

void main() {
  vec2 cellCount = u_resolutionPixels * u_resolution;
  vec2 cellSize = 1.0 / max(cellCount, vec2(1.0));
  vec2 cell = floor(vUv / cellSize);
  vec2 cellCenter = (cell + 0.5) * cellSize;

  float lum = sampleLum(cellCenter);
  vec2 thickBlank = lumToThickness(lum);
  float halfThickness = thickBlank.x;
  float blankBand = thickBlank.y;

  vec2 inCell = (vUv - cell * cellSize) / cellSize;
  float acrossSigned = mix(inCell.y, inCell.x, u_vertical) - 0.5;
  float across = abs(acrossSigned);

  float inLine;
  if (u_showGaps > 0.5) {
    vec2 dPrev = mix(vec2(-1.0, 0.0), vec2(0.0, -1.0), u_vertical);
    vec2 dNext = mix(vec2(1.0, 0.0), vec2(0.0, 1.0), u_vertical);
    vec2 t0 = sampleCellThickness(cell, cellCount, cellSize);
    vec2 tPrev = sampleCellThickness(cell + dPrev, cellCount, cellSize);
    vec2 tNext = sampleCellThickness(cell + dNext, cellCount, cellSize);
    bool samePrev = thicknessMatches(t0, tPrev);
    bool sameNext = thicknessMatches(t0, tNext);

    float gap = u_gapCell;
    float y0 = samePrev ? 0.0 : gap * 0.5;
    float y1 = sameNext ? 1.0 : 1.0 - gap * 0.5;
    float along = mix(inCell.x, inCell.y, u_vertical);
    float R = max(t0.x, 1e-4);
    float rho = R * clamp(u_capRoundness, 0.0, 1.0);
    float sr = acrossSigned;

    float cross = smoothstep(t0.x + 0.02, t0.x, across);

    float loRect = samePrev ? 0.0 : (y0 + rho);
    float hiRect = sameNext ? 1.0 : (y1 - rho);
    float rectInk = 0.0;
    if (loRect <= hiRect + 1e-4 && along >= loRect && along <= hiRect) {
      rectInk = cross;
    }

    float bottomInk = 0.0;
    if (!samePrev && t0.x > 1e-4 && t0.y < 0.5 && rho > 1e-5) {
      if (along >= y0 && along <= y0 + rho) {
        float central = smoothstep(R - rho + 0.02, R - rho, across);
        vec2 cR = vec2(R - rho, y0 + rho);
        float dR = length(vec2(sr, along) - cR);
        float rightF =
          smoothstep(rho + 0.02, rho, dR) * step(R - rho - 1e-4, sr);
        vec2 cL = vec2(-(R - rho), y0 + rho);
        float dL = length(vec2(sr, along) - cL);
        float leftF =
          smoothstep(rho + 0.02, rho, dL) * (1.0 - step(-(R - rho) + 1e-4, sr));
        bottomInk = max(max(central, rightF), leftF) * cross;
      }
    }

    float topInk = 0.0;
    if (!sameNext && t0.x > 1e-4 && t0.y < 0.5 && rho > 1e-5) {
      if (along <= y1 && along >= y1 - rho) {
        float centralT = smoothstep(R - rho + 0.02, R - rho, across);
        vec2 cRt = vec2(R - rho, y1 - rho);
        float dRt = length(vec2(sr, along) - cRt);
        float rightT =
          smoothstep(rho + 0.02, rho, dRt) * step(R - rho - 1e-4, sr);
        vec2 cLt = vec2(-(R - rho), y1 - rho);
        float dLt = length(vec2(sr, along) - cLt);
        float leftT =
          smoothstep(rho + 0.02, rho, dLt) * (1.0 - step(-(R - rho) + 1e-4, sr));
        topInk = max(max(centralT, rightT), leftT) * cross;
      }
    }

    inLine = max(max(rectInk, bottomInk), topInk);
    if (t0.y > 0.5) {
      inLine = 0.0;
    }
  } else {
    inLine = smoothstep(halfThickness + 0.02, halfThickness, across);
    if (blankBand > 0.5) {
      inLine = 0.0;
    }
  }

  int tier = lumToThicknessTier(lum);
  vec3 baseLine = lineColorForTier(tier);
  vec3 lineColor = baseLine;

  vec3 bgColor = u_bgColor;
  vec3 outColor = mix(bgColor, lineColor, inLine * u_fgAlpha);
  gl_FragColor = vec4(outColor, 1.0);
}
`;

const QUAD_VERTEX_SHADER = `
attribute vec2 a_position;
attribute vec2 a_uv;
varying vec2 vUv;

void main() {
  vUv = a_uv;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const HERO_OPTIONS = {
  resolution: 0.07,
  scale: 0.66,
  contrast: 3.1,
  vertical: true,
  blankSpots: true,
  showGaps: true,
  gapCell: 0.045,
  capRoundness: 0.44,
  fgColor: [35 / 255, 35 / 255, 255 / 255] as const,
  bgColor: [1, 1, 1] as const,
  lineColors: [
    [168 / 255, 168 / 255, 255 / 255], // light blue — thin outer lines
    [107 / 255, 107 / 255, 255 / 255], // medium-light blue
    [59 / 255, 59 / 255, 255 / 255], // medium blue
    [35 / 255, 35 / 255, 255 / 255], // LCX brand blue — thickest center
  ] as const,
};

const MOUSE_HOVER = {
  radius: 0.18,
  strength: 1,
  trailSegments: 10,
  trailLag: 0.18,
};

const TRAIL_MAX = 8;
const VIDEO_SRC = "/videos/lines-small_16x9.webm";

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function createQuad(gl: WebGLRenderingContext): WebGLBuffer | null {
  const buffer = gl.createBuffer();
  if (!buffer) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([
      -1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, -1, 1, 0, 1, 1, -1, 1, 0, 1, 1,
      1, 1,
    ]),
    gl.STATIC_DRAW,
  );

  return buffer;
}

function bindQuad(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  buffer: WebGLBuffer,
): void {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const pos = gl.getAttribLocation(program, "a_position");
  const uv = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 16, 8);
}

export function initHeroGrid(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
): () => void {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  });

  if (!gl) return () => {};
  const context = gl;

  const lineProgram = createProgram(
    context,
    QUAD_VERTEX_SHADER,
    LINE_FRAGMENT_SHADER,
  );
  const quad = createQuad(context);

  if (!lineProgram || !quad) return () => {};
  const lineProg = lineProgram;
  const quadBuffer = quad;

  const video = document.createElement("video");
  video.src = VIDEO_SRC;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("aria-hidden", "true");
  video.style.display = "none";
  section.appendChild(video);

  const texture = context.createTexture();
  const trail = Array.from({ length: TRAIL_MAX }, () => ({ x: 0.5, y: 0.5 }));
  const trailData = new Float32Array(TRAIL_MAX * 2);
  const trailCount = Math.min(MOUSE_HOVER.trailSegments, TRAIL_MAX);
  let pointer: { x: number; y: number } | null = null;
  let width = 0;
  let height = 0;
  let frameId = 0;
  let ready = false;
  let lineOpacity = 0;
  let reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const uniforms = {
    texture: context.getUniformLocation(lineProg, "u_texture"),
    resolutionPixels: context.getUniformLocation(lineProg, "u_resolutionPixels"),
    resolution: context.getUniformLocation(lineProg, "u_resolution"),
    scale: context.getUniformLocation(lineProg, "u_scale"),
    contrast: context.getUniformLocation(lineProg, "u_contrast"),
    vertical: context.getUniformLocation(lineProg, "u_vertical"),
    invert: context.getUniformLocation(lineProg, "u_invert"),
    fgColor: context.getUniformLocation(lineProg, "u_fgColor"),
    fgAlpha: context.getUniformLocation(lineProg, "u_fgAlpha"),
    bgColor: context.getUniformLocation(lineProg, "u_bgColor"),
    color: context.getUniformLocation(lineProg, "u_color"),
    blankSpots: context.getUniformLocation(lineProg, "u_blankSpots"),
    showGaps: context.getUniformLocation(lineProg, "u_showGaps"),
    gapCell: context.getUniformLocation(lineProg, "u_gapCell"),
    capRoundness: context.getUniformLocation(lineProg, "u_capRoundness"),
    lineColorCount: context.getUniformLocation(lineProg, "u_lineColorCount"),
    lineColors: [
      context.getUniformLocation(lineProg, "u_lineColors[0]"),
      context.getUniformLocation(lineProg, "u_lineColors[1]"),
      context.getUniformLocation(lineProg, "u_lineColors[2]"),
      context.getUniformLocation(lineProg, "u_lineColors[3]"),
    ],
    mouseTrail: context.getUniformLocation(lineProg, "u_mouseTrail[0]"),
    mouseTrailCount: context.getUniformLocation(lineProg, "u_mouseTrailCount"),
    viewAspect: context.getUniformLocation(lineProg, "u_viewAspect"),
    mouseRadius: context.getUniformLocation(lineProg, "u_mouseRadius"),
    mouseStrength: context.getUniformLocation(lineProg, "u_mouseStrength"),
  };

  context.bindTexture(context.TEXTURE_2D, texture);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);

  function resize(): void {
    const rect = section.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width * dpr));
    height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    context.viewport(0, 0, width, height);
  }

  function isPointerInSection(clientX: number, clientY: number): boolean {
    const rect = section.getBoundingClientRect();
    return (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    );
  }

  function pointerToUv(clientX: number, clientY: number): { x: number; y: number } {
    const rect = section.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / Math.max(rect.width, 1),
      y: 1 - (clientY - rect.top) / Math.max(rect.height, 1),
    };
  }

  function updateTrail(): void {
    const lag = Math.min(0.98, Math.max(0.02, MOUSE_HOVER.trailLag));
    if (pointer) {
      const uv = pointerToUv(pointer.x, pointer.y);
      trail[0].x = uv.x;
      trail[0].y = uv.y;
    }

    for (let i = 1; i < trailCount; i++) {
      trail[i].x += (trail[i - 1].x - trail[i].x) * lag;
      trail[i].y += (trail[i - 1].y - trail[i].y) * lag;
    }

    for (let i = trailCount; i < TRAIL_MAX; i++) {
      trail[i].x = trail[trailCount - 1].x;
      trail[i].y = trail[trailCount - 1].y;
    }
  }

  function draw(): void {
    if (!ready || video.readyState < 2) {
      context.clearColor(1, 1, 1, 1);
      context.clear(context.COLOR_BUFFER_BIT);
      return;
    }

    context.bindTexture(context.TEXTURE_2D, texture);
    context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, true);
    context.texImage2D(
      context.TEXTURE_2D,
      0,
      context.RGBA,
      context.RGBA,
      context.UNSIGNED_BYTE,
      video,
    );
    context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false);

    context.useProgram(lineProg);
    bindQuad(context, lineProg, quadBuffer);

    for (let i = 0; i < TRAIL_MAX; i++) {
      trailData[i * 2] = trail[i].x;
      trailData[i * 2 + 1] = trail[i].y;
    }

    context.activeTexture(context.TEXTURE0);
    context.bindTexture(context.TEXTURE_2D, texture);
    context.uniform1i(uniforms.texture, 0);
    context.uniform2f(uniforms.resolutionPixels, width, height);
    context.uniform1f(uniforms.resolution, HERO_OPTIONS.resolution);
    context.uniform1f(uniforms.scale, HERO_OPTIONS.scale);
    context.uniform1f(uniforms.contrast, HERO_OPTIONS.contrast);
    context.uniform1f(uniforms.vertical, HERO_OPTIONS.vertical ? 1 : 0);
    context.uniform1f(uniforms.invert, 0);
    context.uniform3fv(uniforms.fgColor, HERO_OPTIONS.fgColor);
    context.uniform1f(uniforms.fgAlpha, 1);
    context.uniform3fv(uniforms.bgColor, HERO_OPTIONS.bgColor);
    context.uniform1f(uniforms.color, 0);
    context.uniform1f(uniforms.blankSpots, HERO_OPTIONS.blankSpots ? 1 : 0);
    context.uniform1f(uniforms.showGaps, HERO_OPTIONS.showGaps ? 1 : 0);
    context.uniform1f(uniforms.gapCell, HERO_OPTIONS.gapCell);
    context.uniform1f(uniforms.capRoundness, HERO_OPTIONS.capRoundness);
    context.uniform1f(uniforms.lineColorCount, HERO_OPTIONS.lineColors.length);

    HERO_OPTIONS.lineColors.forEach((color, index) => {
      const loc = uniforms.lineColors[index];
      if (loc) context.uniform3fv(loc, color);
    });

    if (uniforms.mouseTrail) {
      context.uniform2fv(uniforms.mouseTrail, trailData);
    }
    context.uniform1i(
      uniforms.mouseTrailCount,
      pointer ? trailCount : 0,
    );
    context.uniform1f(uniforms.viewAspect, width / Math.max(height, 1));
    context.uniform1f(uniforms.mouseRadius, MOUSE_HOVER.radius);
    context.uniform1f(uniforms.mouseStrength, MOUSE_HOVER.strength);

    context.drawArrays(context.TRIANGLES, 0, 6);
    canvas.style.opacity = String(lineOpacity);
  }

  let tabVisible = document.visibilityState !== "hidden";

  function scheduleFrame(): void {
    if (!reducedMotion && tabVisible) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick(): void {
    if (ready && lineOpacity < 1) lineOpacity = Math.min(1, lineOpacity + 0.04);
    updateTrail();
    draw();
    scheduleFrame();
  }

  const onVisibilityChange = () => {
    tabVisible = document.visibilityState !== "hidden";
    if (tabVisible && !reducedMotion && frameId === 0) {
      scheduleFrame();
    }
    if (!tabVisible && frameId !== 0) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (isPointerInSection(event.clientX, event.clientY)) {
      pointer = { x: event.clientX, y: event.clientY };
    } else {
      pointer = null;
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (isPointerInSection(event.clientX, event.clientY)) {
      pointer = { x: event.clientX, y: event.clientY };
    }
  };

  const onResize = () => {
    resize();
    draw();
  };

  const onVideoReady = () => {
    ready = true;
    void video.play().catch(() => {});
  };

  resize();
  video.addEventListener("loadeddata", onVideoReady);
  video.addEventListener("canplay", onVideoReady);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  canvas.style.opacity = "0";
  canvas.style.transition = "opacity 0.4s ease-in-out";
  void video.load();

  if (reducedMotion) {
    const onReady = () => {
      ready = true;
      lineOpacity = 1;
      updateTrail();
      draw();
    };
    video.addEventListener("loadeddata", onReady, { once: true });
  } else {
    scheduleFrame();
  }

  return () => {
    document.removeEventListener("visibilitychange", onVisibilityChange);
    cancelAnimationFrame(frameId);
    video.removeEventListener("loadeddata", onVideoReady);
    video.removeEventListener("canplay", onVideoReady);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("resize", onResize);
    video.pause();
    video.remove();
    context.deleteProgram(lineProg);
    context.deleteBuffer(quadBuffer);
    context.deleteTexture(texture);
  };
}
