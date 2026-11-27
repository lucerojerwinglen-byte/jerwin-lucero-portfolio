"use client";

import { useEffect, useRef } from "react";

/**
 * The red banner's living mesh gradient. The fragment shader and the hover behaviour are
 * copied verbatim from marwieang.com at Jerwin's request (2026-11-27, ADR 0008); its
 * licence could not be confirmed (it appears to derive from a shader library).
 * Five colour points blend by inverse distance under a swirl and film grain; hovering the
 * banner speeds it up and deepens the swirl, leaving lets it settle.
 */

const FRAG = `
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform vec4 u_colors[5];
uniform float u_distortion; uniform float u_swirl; uniform float u_scale;
uniform float u_grainMixer; uniform float u_grainOverlay; uniform float u_opacity; uniform float u_dpr;
vec2 rotate(vec2 uv, float th) { return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv; }
float hash21(vec2 p) { p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1; p += dot(p, p + 19.19); return fract(p.x * p.y); }
float valueNoise(vec2 st) { vec2 i = floor(st); vec2 f = fract(st);
  float a = hash21(i); float b = hash21(i + vec2(1.0, 0.0)); float c = hash21(i + vec2(0.0, 1.0)); float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }
vec2 getPosition(int i, float t) { float a = float(i) * .37; float b = .6 + fract(float(i) / 3.) * .9; float c = .8 + fract(float(i + 1) / 4.);
  return .5 + .5 * vec2(sin(t * b + a), cos(t * c + a * 1.5)); }
void main() {
  vec2 xy = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 uv = (xy / u_res - .5) * vec2(1., -1.) * u_res / min(u_res.x, u_res.y) / u_scale + .5;
  vec2 grainUV = xy / u_dpr / 1.8;
  float grain = valueNoise(grainUV); float mixerGrain = .4 * u_grainMixer * (grain - .5);
  float t = .5 * (u_time + 41.5);
  float radius = smoothstep(0., 1., length(uv - .5)); float center = 1. - radius;
  for (int k = 1; k <= 2; k++) { float i = float(k);
    uv.x += u_distortion * center / i * sin(t + i * .4 * smoothstep(.0, 1., uv.y)) * cos(.2 * t + i * 2.4 * smoothstep(.0, 1., uv.y));
    uv.y += u_distortion * center / i * cos(t + i * 2. * smoothstep(.0, 1., uv.x)); }
  vec2 uvRotated = rotate(uv - .5, -3. * u_swirl * radius) + .5;
  vec3 color = vec3(0.); float opacity = 0.; float totalWeight = 0.;
  for (int i = 0; i < 5; i++) { vec2 pos = getPosition(i, t) + mixerGrain; float dist = pow(length(uvRotated - pos), 3.5);
    float weight = 1. / (dist + 1e-3); color += u_colors[i].rgb * u_colors[i].a * weight; opacity += u_colors[i].a * weight; totalWeight += weight; }
  color /= max(1e-4, totalWeight); opacity /= max(1e-4, totalWeight);
  float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.)); grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
  grainOverlay = pow(grainOverlay, 1.3); float grainOverlayV = grainOverlay * 2. - 1.;
  float grainOverlayStrength = pow(u_grainOverlay * abs(grainOverlayV), .8);
  color = mix(color, vec3(step(0., grainOverlayV)), .35 * grainOverlayStrength);
  opacity = clamp(opacity + .5 * grainOverlayStrength, 0., 1.);
  opacity *= u_opacity; gl_FragColor = vec4(color * opacity, opacity); }
`;

const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function Mesh({ colors, scale = 1.4 }: { colors: string[]; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!canvas || !host || !gl) return; // no WebGL: the CSS gradient underneath still shows

    const program = gl.createProgram()!;
    const attach = (type: number, source: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      gl.attachShader(program, sh);
    };
    attach(gl.VERTEX_SHADER, VERT);
    attach(gl.FRAGMENT_SHADER, FRAG);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform4fv(
      u("u_colors"),
      new Float32Array(
        colors.flatMap((c) => {
          const n = parseInt(c.slice(1), 16);
          return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
        }),
      ),
    );
    gl.uniform1f(u("u_scale"), scale);
    gl.uniform1f(u("u_opacity"), 1);
    const [uRes, uTime, uDpr, uDistortion, uSwirl, uGrainMixer, uGrainOverlay] = [
      "u_res",
      "u_time",
      "u_dpr",
      "u_distortion",
      "u_swirl",
      "u_grainMixer",
      "u_grainOverlay",
    ].map(u);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hovered = false;
    let stir = 0; // eases 0 -> 1 while hovered
    let time = 0;
    let last = performance.now();
    let frame = 0;
    let visible = true;

    const draw = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      stir += ((hovered ? 1 : 0) - stir) * Math.min(1, dt / 0.2);
      time += dt * lerp(0.8, 2.2, stir);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uDistortion, lerp(0.6, 0.8, stir));
      gl.uniform1f(uSwirl, lerp(0.7, 0.95, stir));
      gl.uniform1f(uGrainMixer, lerp(0.14, 0.18, stir));
      gl.uniform1f(uGrainOverlay, lerp(0.05, 0.06, stir));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!still && visible) frame = requestAnimationFrame(draw);
    };

    const enter = () => (hovered = true);
    const leave = () => (hovered = false);
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    // Only animate while on screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !still) {
        cancelAnimationFrame(frame);
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [colors, scale]);

  return <canvas ref={ref} className="mesh" aria-hidden="true" />;
}
