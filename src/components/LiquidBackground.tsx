'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/components/a11y/A11yProvider';

/**
 * Animated "liquid gradient" background rendered with React Three Fiber.
 *
 * A full-screen plane runs an fBm noise shader that slowly morphs between the
 * BDP brand colors and reacts subtly to the pointer. It's purely decorative
 * (aria-hidden), capped at a modest DPR and paused when the tab is hidden or
 * when reduced motion is requested, so it stays cheap and 60fps-friendly.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 cA, cB, cC, cD;

  vec2 hash(vec2 p){
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(dot(hash(i + vec2(0.0,0.0)), f - vec2(0.0,0.0)),
                   dot(hash(i + vec2(1.0,0.0)), f - vec2(1.0,0.0)), u.x),
               mix(dot(hash(i + vec2(0.0,1.0)), f - vec2(0.0,1.0)),
                   dot(hash(i + vec2(1.0,1.0)), f - vec2(1.0,1.0)), u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.0; a *= 0.5; }
    return v;
  }
  void main(){
    vec2 uv = vUv;
    vec2 p = uv * 3.0;
    float t = uTime * 0.06;
    p += uMouse * 0.4;
    float n = fbm(p + vec2(t, -t * 0.7));
    float n2 = fbm(p * 1.7 + vec2(-t * 0.8, t) + n);
    vec3 col = mix(cD, cA, smoothstep(-0.2, 0.7, n));
    col = mix(col, cB, smoothstep(0.1, 0.9, n2));
    col = mix(col, cC, pow(smoothstep(0.4, 1.0, n * n2 + 0.2), 2.0) * 0.6);
    float vig = smoothstep(1.2, 0.2, length(uv - 0.5));
    col *= (0.6 + 0.4 * vig);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function LiquidPlane({ colors }: { colors: [string, string, string, string] }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const mouse = useRef(new THREE.Vector2(0, 0));
  const target = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      cA: { value: new THREE.Color(colors[0]) },
      cB: { value: new THREE.Color(colors[1]) },
      cC: { value: new THREE.Color(colors[2]) },
      cD: { value: new THREE.Color(colors[3]) },
    }),
    [colors],
  );

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    // Pointer in normalized device space, smoothed.
    const px = (state.pointer.x || 0);
    const py = (state.pointer.y || 0);
    target.current.set(px, py);
    mouse.current.lerp(target.current, Math.min(1, delta * 3));
    mat.uniforms.uTime.value += delta;
    mat.uniforms.uMouse.value.copy(mouse.current);
  });

  // Keep colors fresh across theme changes.
  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.cA.value.set(colors[0]);
    materialRef.current.uniforms.cB.value.set(colors[1]);
    materialRef.current.uniforms.cC.value.set(colors[2]);
    materialRef.current.uniforms.cD.value.set(colors[3]);
  }, [colors]);

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export function LiquidBackground({
  colors,
}: {
  colors: [string, string, string, string];
}) {
  const reduced = useReducedMotion();

  // Under reduced motion, render a static CSS gradient instead of WebGL.
  if (reduced) {
    return (
      <div
        aria-hidden
        className="fixed inset-0 -z-10"
        style={{
          background: `radial-gradient(1200px 800px at 15% -10%, ${colors[0]}, transparent 60%), radial-gradient(1000px 700px at 110% 10%, ${colors[1]}, transparent 55%), linear-gradient(160deg, ${colors[3]}, ${colors[2]})`,
        }}
      />
    );
  }

  return (
    <div aria-hidden className="fixed inset-0 -z-10">
      <Canvas
        dpr={[1, 1.6]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        frameloop="always"
        style={{ width: '100%', height: '100%' }}
      >
        <LiquidPlane colors={colors} />
      </Canvas>
    </div>
  );
}
