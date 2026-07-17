'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * CircuitBackground — a living network of nodes, connections and hexagons.
 *
 * The scene evokes "technology feeding productive development": glowing dots
 * drift through space and light up the circuit-like links they form with their
 * neighbours, threaded through the BDP hexagon motif. It reacts to the pointer
 * (gentle parallax) and, crucially, to the active panel:
 *
 *   · deeper sections rotate the whole field to a new viewpoint,
 *   · shift toward brighter institutional blues,
 *   · and grow denser, brighter connections — an illusion of progression.
 *
 * Everything is tuned for a steady 60fps: adaptive node counts, a capped DPR,
 * O(N²) link-building with hard limits, depth-of-field faked cheaply in the
 * point shader, and a hard pause whenever the tab is hidden.
 */

export type SceneTheme = 'light' | 'dark';

interface SceneRefs {
  progressRef: MutableRefObject<number>;
  sectionFloatRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  ctaGlowRef: MutableRefObject<number>;
}

// --- Box the nodes live in (world units) ---------------------------------
const BX = 20;
const BY = 12;
const BZ_NEAR = 4;
const BZ_FAR = -16;

// --- Per-section visual targets (index 0..4) ------------------------------
const S_BRIGHT = [0.55, 0.68, 0.82, 0.96, 1.12];
const S_GLOW = [0.16, 0.32, 0.52, 0.72, 0.92];
const S_THRESH = [4.2, 4.8, 5.4, 6.1, 6.8];
const S_ROT_X = [0.0, 0.1, -0.08, 0.14, -0.05];
const S_ROT_Y = [0.0, 0.2, -0.26, 0.34, -0.14];
const S_CAM_Z = [26, 25, 23.6, 22.6, 24];
const S_HEX = [0.12, 0.17, 0.24, 0.32, 0.42];

const ACCENTS: Record<SceneTheme, string[]> = {
  dark: ['#2f7fd0', '#2f9fe0', '#39c0ea', '#57d6f2', '#8ff2ff'],
  light: ['#004a8f', '#005baa', '#0378b4', '#008fb8', '#00a6cf'],
};

const NODE_PALETTE: Record<SceneTheme, string[]> = {
  // Mostly brand blues/cyans, with an occasional productive-green accent.
  dark: ['#3f93da', '#57cdf0', '#2f7fd0', '#8fe8ff', '#34d98a'],
  light: ['#004a8f', '#005baa', '#008fb8', '#0b6fa8', '#00963f'],
};

function pickCount(): number {
  if (typeof window === 'undefined') return 80;
  const w = window.innerWidth;
  const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
  if (w < 768) return cores <= 4 ? 40 : 54;
  if (w < 1280) return 72;
  return cores <= 4 ? 84 : 100;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function Scene({ theme, refs }: { theme: SceneTheme; refs: SceneRefs }) {
  const groupRef = useRef<THREE.Group>(null);
  const { gl, camera } = useThree();

  const count = useMemo(() => pickCount(), []);
  const maxConn = Math.min(300, Math.round(count * 2.6));

  // ----- Build node buffers + materials (rebuilt on theme change) ---------
  const scene = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const palette = NODE_PALETTE[theme].map((c) => new THREE.Color(c));
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * BX;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * BY;
      positions[i * 3 + 2] = lerp(BZ_FAR, BZ_NEAR, Math.random());
      velocities[i * 3] = (Math.random() * 2 - 1) * 0.35;
      velocities[i * 3 + 1] = (Math.random() * 2 - 1) * 0.28;
      velocities[i * 3 + 2] = (Math.random() * 2 - 1) * 0.18;
      // Weight toward blues; green appears rarely.
      const r = Math.random();
      const idx = r > 0.9 ? 4 : Math.floor(Math.random() * 4);
      tmp.copy(palette[idx]);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      sizes[i] = 3 + Math.random() * 4.5;
      seeds[i] = Math.random();
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    pointsGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    pointsGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const additive = theme === 'dark';
    const pointsMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 1 },
        uFocus: { value: 24 },
        uDofRange: { value: 17 },
        uGlow: { value: 0.2 },
        uBright: { value: 0.6 },
        uPixelRatio: { value: Math.min(2, gl.getPixelRatio()) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uSize;
        uniform float uFocus;
        uniform float uDofRange;
        uniform float uPixelRatio;
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aSeed;
        varying vec3 vColor;
        varying float vBlur;
        varying float vFade;
        void main() {
          vColor = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float dist = -mv.z;
          float blur = clamp(abs(dist - uFocus) / uDofRange, 0.0, 1.0);
          vBlur = blur;
          float tw = 0.72 + 0.28 * sin(uTime * 1.4 + aSeed * 6.2831);
          float size = aSize * uSize * (1.0 + blur * 1.7) * tw;
          gl_PointSize = size * uPixelRatio * (255.0 / dist);
          vFade = tw * (1.0 - 0.5 * blur) * smoothstep(4.0, 12.0, dist) * smoothstep(64.0, 30.0, dist);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uGlow;
        uniform float uBright;
        varying vec3 vColor;
        varying float vBlur;
        varying float vFade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float soft = mix(0.07, 0.44, vBlur);
          float alpha = smoothstep(0.5, 0.5 - soft - 0.05, d);
          float core = smoothstep(0.3, 0.0, d);
          vec3 col = vColor * (0.6 + 1.0 * core);
          alpha *= vFade * uBright * (0.6 + 0.7 * uGlow);
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    // Connections buffer (pre-allocated, updated each frame).
    const linePos = new Float32Array(maxConn * 2 * 3);
    const lineCol = new Float32Array(maxConn * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3).setUsage(THREE.DynamicDrawUsage));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3).setUsage(THREE.DynamicDrawUsage));
    lineGeo.setDrawRange(0, 0);
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      opacity: additive ? 1 : 0.6,
    });

    // Hexagons — the brand motif, scattered at depth.
    const hexCount = count < 60 ? 5 : 8;
    const hexes: THREE.LineLoop[] = [];
    for (let h = 0; h < hexCount; h++) {
      const r = 1.6 + Math.random() * 3.4;
      const pts: number[] = [];
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + Math.PI / 6;
        pts.push(Math.cos(ang) * r, Math.sin(ang) * r, 0);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: new THREE.Color(ACCENTS[theme][2]),
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        opacity: 0.15,
      });
      const loop = new THREE.LineLoop(geo, mat);
      loop.position.set(
        (Math.random() * 2 - 1) * BX * 0.9,
        (Math.random() * 2 - 1) * BY * 0.9,
        lerp(BZ_FAR, BZ_NEAR - 2, Math.random()),
      );
      loop.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      loop.userData.spin = (Math.random() * 2 - 1) * 0.12;
      loop.userData.axis = new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize();
      hexes.push(loop);
    }

    return { positions, velocities, pointsGeo, pointsMat, linePos, lineCol, lineGeo, lineMat, hexes };
  }, [count, theme, maxConn, gl]);

  // Dispose GPU resources when scene is rebuilt / unmounted.
  useEffect(() => {
    return () => {
      scene.pointsGeo.dispose();
      scene.pointsMat.dispose();
      scene.lineGeo.dispose();
      scene.lineMat.dispose();
      scene.hexes.forEach((h) => {
        h.geometry.dispose();
        (h.material as THREE.Material).dispose();
      });
    };
  }, [scene]);

  // Smoothed values that shouldn't jump when discrete inputs change.
  const glowSmooth = useRef(0.2);
  const accentA = useMemo(() => new THREE.Color(), []);
  const accentB = useMemo(() => new THREE.Color(), []);
  const accentCur = useMemo(() => new THREE.Color(), []);
  const targetRot = useRef(new THREE.Euler());

  useFrame((state, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const sf = refs.sectionFloatRef.current;
    const i0 = Math.floor(sf);
    const i1 = Math.min(S_BRIGHT.length - 1, i0 + 1);
    const f = sf - i0;

    const cta = refs.ctaGlowRef.current;

    const bright = lerp(S_BRIGHT[i0], S_BRIGHT[i1], f) + cta * 0.3;
    const glowTarget = lerp(S_GLOW[i0], S_GLOW[i1], f) + cta * 0.7;
    glowSmooth.current = lerp(glowSmooth.current, glowTarget, Math.min(1, dt * 3));
    const thresh = lerp(S_THRESH[i0], S_THRESH[i1], f);
    const hexOpacity = lerp(S_HEX[i0], S_HEX[i1], f) + cta * 0.15;

    // Accent color for this section blend.
    accentA.set(ACCENTS[theme][i0]);
    accentB.set(ACCENTS[theme][i1]);
    accentCur.copy(accentA).lerp(accentB, f);

    // ---- Point uniforms ----
    const mat = scene.pointsMat;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uGlow.value = glowSmooth.current;
    mat.uniforms.uBright.value = bright;

    // ---- Drift node positions ----
    const pos = scene.positions;
    const vel = scene.velocities;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      pos[ix] += vel[ix] * dt;
      pos[ix + 1] += vel[ix + 1] * dt;
      pos[ix + 2] += vel[ix + 2] * dt;
      if (pos[ix] > BX) pos[ix] = -BX;
      else if (pos[ix] < -BX) pos[ix] = BX;
      if (pos[ix + 1] > BY) pos[ix + 1] = -BY;
      else if (pos[ix + 1] < -BY) pos[ix + 1] = BY;
      if (pos[ix + 2] > BZ_NEAR) pos[ix + 2] = BZ_FAR;
      else if (pos[ix + 2] < BZ_FAR) pos[ix + 2] = BZ_NEAR;
    }
    scene.pointsGeo.attributes.position.needsUpdate = true;

    // ---- Rebuild connections ----
    const thr2 = thresh * thresh;
    const lp = scene.linePos;
    const lc = scene.lineCol;
    const additive = theme === 'dark';
    let n = 0;
    for (let i = 0; i < count && n < maxConn; i++) {
      const ax = pos[i * 3];
      const ay = pos[i * 3 + 1];
      const az = pos[i * 3 + 2];
      for (let j = i + 1; j < count && n < maxConn; j++) {
        const dx = ax - pos[j * 3];
        const dy = ay - pos[j * 3 + 1];
        const dz = az - pos[j * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > thr2) continue;
        const strength = 1 - Math.sqrt(d2) / thresh;
        const o = n * 6;
        lp[o] = ax; lp[o + 1] = ay; lp[o + 2] = az;
        lp[o + 3] = pos[j * 3]; lp[o + 4] = pos[j * 3 + 1]; lp[o + 5] = pos[j * 3 + 2];

        let r: number, g: number, b: number;
        if (additive) {
          const s = strength * (0.35 + 0.65 * glowSmooth.current) * bright;
          r = accentCur.r * s; g = accentCur.g * s; b = accentCur.b * s;
        } else {
          // Normal blending on light: fade from bg-ish (weak) to brand (strong).
          const s = Math.pow(strength, 1.3);
          r = lerp(0.86, accentCur.r, s);
          g = lerp(0.9, accentCur.g, s);
          b = lerp(0.96, accentCur.b, s);
        }
        lc[o] = r; lc[o + 1] = g; lc[o + 2] = b;
        lc[o + 3] = r; lc[o + 4] = g; lc[o + 5] = b;
        n++;
      }
    }
    scene.lineGeo.setDrawRange(0, n * 2);
    scene.lineGeo.attributes.position.needsUpdate = true;
    scene.lineGeo.attributes.color.needsUpdate = true;
    if (!additive) scene.lineMat.opacity = 0.35 + 0.4 * bright;

    // ---- Hexagons ----
    for (const h of scene.hexes) {
      h.rotateOnAxis(h.userData.axis, h.userData.spin * dt);
      (h.material as THREE.LineBasicMaterial).color.copy(accentCur);
      (h.material as THREE.LineBasicMaterial).opacity = hexOpacity;
    }

    // ---- Viewpoint: section rotation + pointer parallax ----
    const pointer = refs.pointerRef.current;
    const trx = lerp(S_ROT_X[i0], S_ROT_X[i1], f) - pointer.y * 0.12;
    const tryy = lerp(S_ROT_Y[i0], S_ROT_Y[i1], f) + pointer.x * 0.16;
    targetRot.current.set(trx, tryy, 0);
    if (groupRef.current) {
      groupRef.current.rotation.x = lerp(groupRef.current.rotation.x, targetRot.current.x, Math.min(1, dt * 2.2));
      groupRef.current.rotation.y = lerp(groupRef.current.rotation.y, targetRot.current.y, Math.min(1, dt * 2.2));
    }

    // ---- Camera dolly per section ----
    const camZ = lerp(S_CAM_Z[i0], S_CAM_Z[i1], f);
    camera.position.z = lerp(camera.position.z, camZ + pointer.y * 0.6, Math.min(1, dt * 1.6));
    camera.position.x = lerp(camera.position.x, pointer.x * 1.2, Math.min(1, dt * 1.6));
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef}>
      <points args={[scene.pointsGeo, scene.pointsMat]} frustumCulled={false} />
      <lineSegments args={[scene.lineGeo, scene.lineMat]} frustumCulled={false} />
      {scene.hexes.map((h, i) => (
        <primitive key={i} object={h} />
      ))}
    </group>
  );
}

export function CircuitBackground({ theme, refs }: { theme: SceneTheme; refs: SceneRefs }) {
  return (
    <div aria-hidden className="fixed inset-0 -z-10">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 60, position: [0, 0, 26], near: 0.1, far: 120 }}
        style={{ width: '100%', height: '100%' }}
      >
        <Scene theme={theme} refs={refs} />
      </Canvas>
    </div>
  );
}
