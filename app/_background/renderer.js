// bg.webp を空に見立て、その上に雲を流し、色を移ろわせる WebGL レンダラー。

const IMAGE_URL = '/bg.webp';
const FRAME_INTERVAL = 1000 / 30;
const MAX_PIXEL_RATIO = 1.5;
const MAX_PIXELS = 1_600_000;
const FADE_MS = 700;

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = vec2(aPosition.x, -aPosition.y) * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uCover;
uniform float uImageAspect;
uniform float uTime;

// ---- 調整用 ----
const float FLOW_SECONDS = 26.0;            // 空の模様が 1 回流れきるまでの秒数
const vec2 DRIFT = vec2(0.050, 0.030);      // 空の模様が流れる向きと距離
const float SWIRL = 0.045;                  // 空の模様の渦の強さ
const vec2 FAR_WIND = vec2(0.022, 0.004);   // 奥の雲の速さ (1 秒あたり、画面の高さ = 1)
const vec2 NEAR_WIND = vec2(0.048, 0.008);  // 手前の雲の速さ
const float FAR_COVER = 0.50;               // 奥の雲の量 (大きいほど多い)
const float NEAR_COVER = 0.53;              // 手前の雲の量
const vec3 CLOUD_LIGHT = vec3(0.985, 0.980, 0.995);
const vec3 CLOUD_SHADE = vec3(0.735, 0.720, 0.870);
const float COLOR_SECONDS = 60.0;           // 紫 → 桃 → 紫 → 水色 の 1 周の秒数
const float COLOR_SPREAD = 0.70;            // 場所ごとの色のずれ (大きいほど色が混ざる)
const float COLOR_STRENGTH = 0.70;          // 桃・水色への寄せ具合 (0 で紫のまま)
const vec3 DEEP_PURPLE = vec3(0.51, 0.50, 0.73); // 元画像のいちばん濃い色
const vec3 DEEP_PINK = vec3(0.80, 0.56, 0.71);
const vec3 DEEP_BLUE = vec3(0.45, 0.66, 0.82);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// ノイズの等高線に沿う流れ。湧き出しがないので雲がつぶれない
vec2 swirl(vec2 p) {
  const float e = 0.2;
  float dx = noise(p + vec2(e, 0.0)) - noise(p - vec2(e, 0.0));
  float dy = noise(p + vec2(0.0, e)) - noise(p - vec2(0.0, e));
  return vec2(dy, -dx) / (2.0 * e);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.53;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    amplitude *= 0.5;
  }
  return value;
}

// 四方に光の伸びる星。升目ごとに 1 つ置き、ばらばらの間隔で瞬かせる
float stars(vec2 p) {
  p *= 6.0;
  vec2 cell = floor(p);
  float seed = hash(cell + 3.7);
  vec2 d = p - cell - 0.25 - 0.5 * vec2(hash(cell + 11.3), hash(cell + 27.1));
  float size = mix(0.10, 0.22, hash(cell + 41.9));
  float beam = max(0.0, 1.0 - length(d) / size) * max(0.0, 1.0 - abs(d.x * d.y) / (size * size * 0.03));
  float twinkle = pow(0.5 + 0.5 * sin(uTime * mix(0.5, 1.1, seed) + seed * 40.0), 3.0);
  return step(0.45, seed) * beam * twinkle;
}

vec3 sampleImage(vec2 uv) {
  uv = 1.0 - abs(1.0 - mod(uv, 2.0)); // 画像の外側は折り返す
  return texture2D(uImage, uv).rgb;
}

void main() {
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  vec2 p = uv * vec2(uImageAspect, 1.0);

  // 空: 半周期ずらした 2 枚を交互に見せ、歪みをためずに流し続ける
  vec2 flow = DRIFT + SWIRL * swirl(p * 2.2 + uTime * 0.015);
  float phase = uTime / FLOW_SECONDS + noise(p * 1.7) * 0.6;
  float phaseA = fract(phase);
  float phaseB = fract(phase + 0.5);
  vec3 color = mix(
    sampleImage(uv - flow * (phaseA - 0.5)),
    sampleImage(uv - flow * (phaseB - 0.5)),
    abs(phaseA * 2.0 - 1.0)
  );
  float sky = clamp((0.90 - dot(color, vec3(0.299, 0.587, 0.114))) / 0.25, 0.0, 1.0);
  color += stars(p) * sky * 0.9;

  // 雲: 奥と手前で速さを変える
  vec2 billow = vec2(noise(p * 3.0 + uTime * 0.03), noise(p * 3.0 - uTime * 0.03 + 5.2)) * 0.22;

  float far = fbm((p - FAR_WIND * uTime) * vec2(2.2, 3.4) + billow + 13.0);
  color = mix(color, CLOUD_LIGHT, smoothstep(1.0 - FAR_COVER, 1.22 - FAR_COVER, far) * 0.55);

  vec2 n = (p - NEAR_WIND * uTime) * vec2(1.7, 3.0) + billow * 1.6;
  float near = fbm(n);
  float shade = clamp((fbm(n + vec2(-0.20, -0.36)) - near) * 2.6 + 0.42, 0.0, 1.0); // 左上から光
  color = mix(
    color,
    mix(CLOUD_LIGHT, CLOUD_SHADE, shade),
    smoothstep(1.0 - NEAR_COVER, 1.12 - NEAR_COVER, near) * 0.92
  );

  // 濃い所ほど強く色を移し、白い所は白いまま残す
  float depth = clamp((0.97 - dot(color, vec3(0.299, 0.587, 0.114))) / 0.45, 0.0, 1.0);
  float hue = uTime / COLOR_SECONDS + (noise(p * 0.9 + uTime * 0.02) - 0.5) * COLOR_SPREAD;
  float wave = sin(hue * 6.2831853);
  color += depth * COLOR_STRENGTH * (
    (DEEP_PINK - DEEP_PURPLE) * smoothstep(0.0, 1.0, wave) +
    (DEEP_BLUE - DEEP_PURPLE) * smoothstep(0.0, 1.0, -wave)
  );

  gl_FragColor = vec4(color, 1.0);
}
`;

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}

function isLinked(gl, program) {
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return true;

  console.warn(
    '背景の WebGL シェーダーを準備できませんでした',
    gl.getAttachedShaders(program).map((shader) => gl.getShaderInfoLog(shader))
  );
  return false;
}

// WebGL が使えない環境では null を返す (後ろの CSS 背景がそのまま見える)
export function createBackgroundRenderer(host) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const parallelCompile = gl.getExtension('KHR_parallel_shader_compile');
  const program = createProgram(gl);

  canvas.style.cssText = `display:block;width:100%;height:100%;opacity:0;transition:opacity ${FADE_MS}ms ease`;
  host.append(canvas);

  let coverLocation;
  let timeLocation;
  let imageAspect = 0; // 0 の間はシェーダーと画像の準備待ち
  let active = false;
  let lost = false;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let prepareTimer = 0;

  const draw = () => {
    gl.uniform1f(timeLocation, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!imageAspect || !clientWidth || !clientHeight) return;

    const ratio = Math.min(
      window.devicePixelRatio,
      MAX_PIXEL_RATIO,
      Math.sqrt(MAX_PIXELS / (clientWidth * clientHeight))
    );
    canvas.width = Math.round(clientWidth * ratio);
    canvas.height = Math.round(clientHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);

    // background-size: cover と同じ切り抜き
    const aspect = clientWidth / clientHeight;
    gl.uniform2f(
      coverLocation,
      Math.min(1, aspect / imageAspect),
      Math.min(1, imageAspect / aspect)
    );
    draw();
  };

  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    const delta = now - lastTime;
    if (delta < FRAME_INTERVAL - 2) return;
    lastTime = now;
    // タブが裏にいた時間は飛ばし、続きから動かす
    elapsed += Math.min(delta, 100) / 1000;
    draw();
  };

  const update = () => {
    const playing = active && !lost && imageAspect > 0;
    canvas.style.opacity = playing ? '1' : '0';
    cancelAnimationFrame(frame);
    if (!playing) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const image = new Image();
  image.onload = () => {
    if (lost) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    imageAspect = image.naturalWidth / image.naturalHeight;
    gl.uniform1f(gl.getUniformLocation(program, 'uImageAspect'), imageAspect);
    resize();
    update();
  };

  // 完了前に結果を聞くと画面が止まるので、裏でのコンパイルが済むまで待つ
  const prepare = () => {
    if (lost) return;
    if (
      parallelCompile &&
      !gl.getProgramParameter(program, parallelCompile.COMPLETION_STATUS_KHR)
    ) {
      prepareTimer = setTimeout(prepare, 30);
      return;
    }
    if (!isLinked(gl, program)) return;

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    coverLocation = gl.getUniformLocation(program, 'uCover');
    timeLocation = gl.getUniformLocation(program, 'uTime');
    image.src = IMAGE_URL;
  };
  prepare();

  const handleContextLost = () => {
    lost = true;
    update();
  };
  canvas.addEventListener('webglcontextlost', handleContextLost);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  return {
    setActive(next) {
      active = next;
      update();
    },
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(prepareTimer);
      image.onload = null;
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
