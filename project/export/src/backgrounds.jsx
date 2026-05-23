// Pure Heritage — animated background layers.
// Three components, each can be the page backdrop. Vanilla canvas / SVG / WebGL.
// React wrappers expose: <SparklesBg/>, <PathsBg/>, <ShaderBg/>, <CombinedBg/>.

const { useEffect, useRef, useMemo } = React;

/* ──────────────────────────────────────────────────────────────────
   1) Sparkles — golden dust particles that gently rise and twinkle.
   No external deps; runs on a single 2d canvas.
   ────────────────────────────────────────────────────────────────── */
function SparklesBg({ density = 140, minSize = 0.5, maxSize = 1.8, color = '#d4af6a', drift = 0.4 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf, particles = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }
    function seed() {
      particles = [];
      const n = Math.round(density * (w * h) / (1280 * 800));
      for (let i = 0; i < n; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: minSize + Math.random() * (maxSize - minSize),
          a: Math.random(),                    // alpha
          va: 0.4 + Math.random() * 1.8,       // alpha cycle speed
          vy: -drift * (0.25 + Math.random()), // upward drift
          vx: (Math.random() - 0.5) * 0.1,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(50, now - last) / 1000; last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.phase += dt * p.va;
        p.y += p.vy * dt * 60;
        p.x += p.vx * dt * 60;
        if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
        if (p.x < -4) p.x = w + 4;
        if (p.x > w + 4) p.x = -4;
        const alpha = (Math.sin(p.phase) * 0.5 + 0.5) * 0.85 + 0.1;

        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 6 * p.r;
        ctx.shadowColor = color;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      raf = requestAnimationFrame(tick);
    }

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [density, minSize, maxSize, color, drift]);

  return <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

/* ──────────────────────────────────────────────────────────────────
   2) Background Paths — flowing SVG strokes, drifting horizontally.
   ────────────────────────────────────────────────────────────────── */
function FloatingPaths({ position, color }) {
  const paths = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d:
      `M-${380 - i * 5 * position} -${189 + i * 6}` +
      `C-${380 - i * 5 * position} -${189 + i * 6} ` +
      `-${312 - i * 5 * position} ${216 - i * 6} ` +
      `${152 - i * 5 * position} ${343 - i * 6}` +
      `C${616 - i * 5 * position} ${470 - i * 6} ` +
      `${684 - i * 5 * position} ${875 - i * 6} ` +
      `${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.04,
    dur: 18 + (i % 5) * 3,
    delay: -(i * 0.6),
    opacityBase: 0.05 + i * 0.012,
  })), [position]);

  return (
    <svg
      className="paths-svg"
      viewBox="0 0 696 316"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', color }}
      fill="none"
      aria-hidden="true"
    >
      {paths.map((p) => (
        <path
          key={p.id}
          d={p.d}
          stroke="currentColor"
          strokeWidth={p.width}
          strokeOpacity={p.opacityBase}
          strokeLinecap="round"
          style={{
            strokeDasharray: '1000 1000',
            animation: `pathFlow ${p.dur}s linear ${p.delay}s infinite`,
          }}
        />
      ))}
    </svg>
  );
}

function PathsBg({ color = '#d4af6a' }) {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <FloatingPaths position={1} color={color} />
      <FloatingPaths position={-1} color={color} />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   3) Shader — WebGL plasma grid, retuned to black & gold.
   Adapted from a fragment-shader source supplied as inspiration,
   palette rebalanced to the brand colors.
   ────────────────────────────────────────────────────────────────── */
const vsSource = `
  attribute vec4 aVertexPosition;
  void main() { gl_Position = aVertexPosition; }
`;

const fsSource = `
  precision highp float;
  uniform vec2 iResolution;
  uniform float iTime;

  const float overallSpeed = 0.18;
  const float gridSmoothWidth = 0.015;
  const float axisWidth = 0.04;
  const float majorLineWidth = 0.018;
  const float minorLineWidth = 0.009;
  const float majorLineFrequency = 5.0;
  const float minorLineFrequency = 1.0;
  const float scale = 5.0;
  const vec4 lineColor = vec4(0.83, 0.69, 0.42, 1.0);  // gold
  const float minLineWidth = 0.008;
  const float maxLineWidth = 0.16;
  const float lineSpeed = 1.0 * overallSpeed;
  const float lineAmplitude = 1.0;
  const float lineFrequency = 0.2;
  const float warpSpeed = 0.2 * overallSpeed;
  const float warpFrequency = 0.5;
  const float warpAmplitude = 1.0;
  const float offsetFrequency = 0.5;
  const float offsetSpeed = 1.33 * overallSpeed;
  const float minOffsetSpread = 0.6;
  const float maxOffsetSpread = 2.0;
  const int linesPerGroup = 14;

  #define drawCircle(pos, radius, coord) smoothstep(radius + gridSmoothWidth, radius, length(coord - (pos)))
  #define drawSmoothLine(pos, halfWidth, t) smoothstep(halfWidth, 0.0, abs(pos - (t)))
  #define drawCrispLine(pos, halfWidth, t) smoothstep(halfWidth + gridSmoothWidth, halfWidth, abs(pos - (t)))

  float random(float t) {
    return (cos(t) + cos(t * 1.3 + 1.3) + cos(t * 1.4 + 1.4)) / 3.0;
  }

  float getPlasmaY(float x, float horizontalFade, float offset) {
    return random(x * lineFrequency + iTime * lineSpeed) * horizontalFade * lineAmplitude + offset;
  }

  void main() {
    vec2 fragCoord = gl_FragCoord.xy;
    vec2 uv = fragCoord.xy / iResolution.xy;
    vec2 space = (fragCoord - iResolution.xy / 2.0) / iResolution.x * 2.0 * scale;

    float horizontalFade = 1.0 - (cos(uv.x * 6.28) * 0.5 + 0.5);
    float verticalFade = 1.0 - (cos(uv.y * 6.28) * 0.5 + 0.5);

    space.y += random(space.x * warpFrequency + iTime * warpSpeed) * warpAmplitude * (0.5 + horizontalFade);
    space.x += random(space.y * warpFrequency + iTime * warpSpeed + 2.0) * warpAmplitude * horizontalFade;

    vec4 lines = vec4(0.0);
    vec4 bgColor1 = vec4(0.02, 0.018, 0.025, 1.0);   // deep near-black
    vec4 bgColor2 = vec4(0.08, 0.058, 0.025, 1.0);   // warm charcoal

    for(int l = 0; l < linesPerGroup; l++) {
      float normalizedLineIndex = float(l) / float(linesPerGroup);
      float offsetTime = iTime * offsetSpeed;
      float offsetPosition = float(l) + space.x * offsetFrequency;
      float rand = random(offsetPosition + offsetTime) * 0.5 + 0.5;
      float halfWidth = mix(minLineWidth, maxLineWidth, rand * horizontalFade) / 2.0;
      float offset = random(offsetPosition + offsetTime * (1.0 + normalizedLineIndex)) * mix(minOffsetSpread, maxOffsetSpread, horizontalFade);
      float linePosition = getPlasmaY(space.x, horizontalFade, offset);
      float line = drawSmoothLine(linePosition, halfWidth, space.y) / 2.0 + drawCrispLine(linePosition, halfWidth * 0.15, space.y);

      float circleX = mod(float(l) + iTime * lineSpeed, 25.0) - 12.0;
      vec2 circlePosition = vec2(circleX, getPlasmaY(circleX, horizontalFade, offset));
      float circle = drawCircle(circlePosition, 0.01, space) * 4.0;

      line = line + circle;
      lines += line * lineColor * rand * 0.6;
    }

    vec4 fragColor = mix(bgColor1, bgColor2, uv.x);
    fragColor *= verticalFade * 1.3 + 0.15;
    fragColor.a = 1.0;
    fragColor += lines;

    gl_FragColor = fragColor;
  }
`;

function ShaderBg() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('shader err', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aVertexPosition');
    const uRes = gl.getUniformLocation(prog, 'iResolution');
    const uTime = gl.getUniformLocation(prog, 'iTime');

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.floor(r.width * dpr);
      canvas.height = Math.floor(r.height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener('resize', resize);
    resize();

    const start = performance.now();
    let raf;
    function frame() {
      const t = (performance.now() - start) / 1000;
      gl.clearColor(0.027, 0.024, 0.039, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(aPos);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

/* ──────────────────────────────────────────────────────────────────
   4) Combined — the signature variant. Shader at low opacity + paths
   tracing through it + a sparser layer of gold sparkles.
   ────────────────────────────────────────────────────────────────── */
function CombinedBg() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.55 }}>
        <ShaderBg />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5, mixBlendMode: 'screen' }}>
        <PathsBg color="#d4af6a" />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.6 }}>
        <SparklesBg density={90} maxSize={1.6} />
      </div>
    </div>
  );
}

/* Vignette overlay — applied on top of every variant to keep edges dark. */
function Vignette() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background:
          'radial-gradient(ellipse at center, transparent 30%, rgba(7,6,10,0.65) 75%, rgba(7,6,10,0.95) 100%)',
      }}
    />
  );
}

function BackgroundStage({ variant }) {
  return (
    <div className="bg-stage" aria-hidden="true">
      {variant === 'sparkles' && <SparklesBg density={180} />}
      {variant === 'paths' && <PathsBg />}
      {variant === 'shader' && <ShaderBg />}
      {variant === 'combined' && <CombinedBg />}
      <Vignette />
    </div>
  );
}

Object.assign(window, { SparklesBg, PathsBg, ShaderBg, CombinedBg, BackgroundStage });
