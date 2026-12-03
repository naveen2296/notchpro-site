"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, RoundedBox, Text } from "@react-three/drei";
import { asset } from "@/lib/site";

// The hero: the NotchPro island as a real piece of glass. It refracts the giant wordmark and the light
// field behind it (like Apple's Liquid Glass), leans toward the pointer, floats, and lifts away as you
// scroll. `progress` (0–1) is written by the hero's ScrollTrigger, so scrolling never re-renders React.

const AURORA_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uFade;
vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0); m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
void main(){
  vec2 p = vUv * vec2(1.3, 0.75);
  float t = uTime * 0.035;
  vec2 q = vec2(snoise(p * 0.8 + vec2(t, -t * 0.7)), snoise(p * 0.8 + vec2(4.2 - t * 0.6, 1.3 + t)));
  vec2 r = vec2(snoise(p * 1.0 + q * 0.9 + vec2(1.7, 9.2) + t), snoise(p * 1.0 + q * 0.9 + vec2(8.3, 2.8) - t));
  float f = snoise(p * 0.6 + r * 0.8);
  vec3 bg = vec3(0.016, 0.02, 0.05);
  vec3 indigo = vec3(0.227, 0.157, 0.549);
  vec3 violet = vec3(0.561, 0.486, 1.0);
  vec3 teal = vec3(0.063, 0.471, 0.588);
  vec3 pink = vec3(1.0, 0.353, 0.784);
  vec3 cyan = vec3(0.431, 0.961, 1.0);
  vec3 col = mix(bg, indigo, smoothstep(-0.7, 0.9, f));
  col = mix(col, teal, smoothstep(0.05, 1.0, r.x) * 0.85);
  col = mix(col, violet, smoothstep(0.3, 1.1, q.x) * 0.5);
  col = mix(col, pink, smoothstep(0.4, 1.05, q.y * r.y + 0.3) * 0.6);
  col = mix(col, cyan, smoothstep(0.6, 1.1, r.y) * 0.35);
  float v = smoothstep(0.0, 0.7, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
  col = mix(bg, col, mix(1.0, v, uFade));
  gl_FragColor = vec4(col, 1.0);
}`;

function Backdrop() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { viewport, camera } = useThree();
  const vp = viewport.getCurrentViewport(camera, [0, 0, -6]);
  useFrame((_, dt) => {
    if (mat.current) mat.current.uniforms.uTime.value += dt;
  });
  const uniforms = useMemo(() => ({ uTime: { value: 20 }, uFade: { value: 0.6 } }), []);
  return (
    <mesh position={[0, 0, -6]} scale={[vp.width * 1.25, vp.height * 1.25, 1]}>
      <planeGeometry />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`} fragmentShader={AURORA_FRAG} />
    </mesh>
  );
}

function Wordmark({ progress }: { progress: React.RefObject<number> }) {
  const ref = useRef<THREE.Group>(null);
  const { viewport, camera } = useThree();
  const vp = viewport.getCurrentViewport(camera, [0, 0, -2.4]);
  // Sit in the upper half, clear of the headline below (higher on tall phone screens).
  const base = vp.height * (vp.width < vp.height ? 0.3 : 0.16);
  const portrait = vp.width < vp.height;
  const size = Math.min(vp.width * (portrait ? 0.21 : 0.175), 3.1);
  useFrame((_, dt) => {
    const p = progress.current ?? 0;
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, base + p * 1.4, 6, dt);
  });
  return (
    <group ref={ref} position={[0, base, -2.4]}>
      <Text font={asset("/fonts/inter-tight-800.woff")} fontSize={size} letterSpacing={-0.065} anchorX="center" anchorY="middle" color="#f4f4ff">
        NotchPro
      </Text>
    </group>
  );
}

function Island({ progress, mobile }: { progress: React.RefObject<number>; mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { viewport, camera } = useThree();
  const vp = viewport.getCurrentViewport(camera, [0, 0, 0]);
  const fit = Math.min(0.7, vp.width / 7.4);
  const base = vp.height * (vp.width < vp.height ? 0.29 : 0.13);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const p = progress.current ?? 0;
    const t = state.clock.elapsedTime;
    const px = state.pointer.x;
    const py = state.pointer.y;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, px * 0.42 + Math.sin(t * 0.35) * 0.08 + p * 0.9, 3.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.3 + Math.sin(t * 0.5) * 0.04 + p * 0.55, 3.5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -px * 0.06, 3, dt);
    g.position.x = THREE.MathUtils.damp(g.position.x, px * 0.25, 3, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, base + Math.sin(t * 0.8) * 0.05 + p * 2.6, 5, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, p * 1.2, 5, dt);
    const s = fit * (1 - p * 0.25);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 6, dt));
  });

  return (
    <group ref={group} position={[0, base, 0]}>
      <RoundedBox args={[4.4, 1.3, 0.85]} radius={0.42} smoothness={mobile ? 6 : 12}>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.4}
          samples={mobile ? 3 : 8}
          resolution={mobile ? 384 : 1024}
          transmission={1}
          thickness={0.55}
          roughness={0.02}
          ior={1.5}
          chromaticAberration={0.06}
          anisotropicBlur={0.06}
          distortion={0}
          distortionScale={0}
          temporalDistortion={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          attenuationDistance={3}
          attenuationColor="#d9d2ff"
          color="#f6f4ff"
          background={new THREE.Color("#05060f")}
        />
      </RoundedBox>
    </group>
  );
}

function Lights() {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 5, -9]} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#b9a9ff" rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[50, 2, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#8ff8ff" rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[50, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ff8ad8" rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={[50, 1, 1]} />
      </group>
    </Environment>
  );
}

export default function HeroScene({ progress }: { progress: React.RefObject<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // This component only ever renders in the browser (loaded with ssr: false).
  const [mobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    const vis = () => setVisible(!document.hidden && !!wrap.current && wrap.current.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, mobile ? 1.5 : 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 6.2], fov: 34 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.setClearColor("#05060f");
        }}
      >
        <Backdrop />
        <Wordmark progress={progress} />
        <Island progress={progress} mobile={mobile} />
        <Lights />
      </Canvas>
    </div>
  );
}
