"use client";

import { useEffect, useRef } from "react";

// A living mesh gradient in the icon's colours, drawn by a small WebGL shader (no libraries).
// It follows the pointer a little, pauses when off screen or in a background tab, and draws a single still
// frame for people who prefer reduced motion. Without WebGL, the CSS fallback behind the canvas shows instead.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_fade;

vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv * vec2(u_res.x / u_res.y, 1.0);
  float t = u_time * 0.045;
  vec2 m = (u_mouse - 0.5) * 0.35;

  vec2 q = vec2(snoise(p * 0.55 + vec2(t, -t * 0.7)), snoise(p * 0.55 + vec2(4.2 - t * 0.6, 1.3 + t)));
  vec2 r = vec2(snoise(p * 0.75 + q * 0.85 + vec2(1.7, 9.2) + t * 1.1 + m), snoise(p * 0.75 + q * 0.85 + vec2(8.3, 2.8) - t + m));
  float f = snoise(p * 0.5 + r * 0.7);

  vec3 bg     = vec3(0.020, 0.024, 0.059);
  vec3 indigo = vec3(0.227, 0.157, 0.549);
  vec3 violet = vec3(0.561, 0.486, 1.000);
  vec3 teal   = vec3(0.063, 0.471, 0.588);
  vec3 pink   = vec3(1.000, 0.353, 0.784);
  vec3 cyan   = vec3(0.431, 0.961, 1.000);

  vec3 col = mix(bg, indigo, smoothstep(-0.7, 0.9, f));
  col = mix(col, teal, smoothstep(0.05, 1.0, r.x) * 0.85);
  col = mix(col, violet, smoothstep(0.3, 1.1, q.x) * 0.45);
  col = mix(col, pink, smoothstep(0.4, 1.05, q.y * r.y + 0.3) * 0.55);
  col = mix(col, cyan, smoothstep(0.6, 1.1, r.y) * 0.3);

  float d = distance(uv, u_mouse);
  col += cyan * 0.07 * smoothstep(0.45, 0.0, d);

  // Fade into the page: darker at the bottom and the edges.
  float v = smoothstep(0.0, 0.75, uv.y);
  col = mix(bg, col, mix(1.0, v, u_fade));
  col *= 0.86 + 0.14 * smoothstep(1.2, 0.2, length((uv - 0.5) * vec2(1.4, 1.0)));

  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}`;

export function ShaderGradient({ className, fade = 1 }: { className?: string; fade?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uFade = gl.getUniformLocation(prog, "u_fade");
    gl.uniform1f(uFade, fade);

    // Half resolution: the gradient is soft anyway, and it keeps laptops cool.
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
    const resize = () => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uRes, w, h);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const mouse = { x: 0.5, y: 0.6, tx: 0.5, ty: 0.6 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    const start = performance.now() - 20000;
    const draw = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => {
      if (visible && !document.hidden) draw(now);
      raf = requestAnimationFrame(loop);
    };
    if (reduced) draw(performance.now());
    else raf = requestAnimationFrame(loop);
    canvas.style.opacity = "1";

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [fade]);

  return (
    <div className={className} aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 20% 30%, rgba(58,40,140,.8), transparent 70%), radial-gradient(50% 45% at 80% 35%, rgba(16,120,150,.7), transparent 70%), radial-gradient(40% 35% at 60% 70%, rgba(255,90,200,.35), transparent 70%), #05060f",
        }}
      />
      <canvas ref={ref} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
