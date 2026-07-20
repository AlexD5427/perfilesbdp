'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * CircuitBackground — a calm, deep field of small blue orbs that swim in random
 * directions, weave connections, and respond to the pointer as if it exerted a
 * gentle gravity. It is deliberately understated: the orbs are small, softly
 * lit, and fade smoothly in/out near the field edges so nothing ever pops.
 *
 * Reactivity:
 *   · Pointer / touch — orbs within reach drift toward the cursor (gravity).
 *   · Panel change — the camera glides (ease-in/out) to one of four fixed
 *     viewpoints and settles there while the orbs keep moving; a subtle pointer
 *     parallax rides on top.
 *   · Depth of field — orbs near the camera are crisp; distant ones soften and
 *     dim. The focal band tracks the camera distance, so it stays correct from
 *     every viewpoint.
 *
 * Only blues are used (many variations). Tuned for ~60fps: adaptive counts,
 * capped DPR, O(N²) links with a hard cap, cheap shader DOF, tab-hidden pause.
 */

export type SceneTheme = 'light' | 'dark';

interface SceneRefs {
  progressRef: MutableRefObject<number>;
  sectionFloatRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  ctaGlowRef: MutableRefObject<number>;
}

// --- Box the nodes live in (world units) ---------------------------------
const BX = 22;
const BY = 13;
const BZ_NEAR = 5;
const BZ_FAR = -18;
const EDGE = 4; // soft fade band near the box walls

// --- Per-section visual targets (subtle) ----------------------------------
const S_BRIGHT = [0.6, 0.7, 0.8, 0.9, 1.0];
const S_GLOW = [0.22, 0.34, 0.46, 0.6, 0.78];
const S_THRESH = [4.4, 4.8, 5.2, 5.7, 6.2];

// --- Four distinct, well-composed camera viewpoints -----------------------
interface Pose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
}
const POSES: Pose[] = [
  { pos: new THREE.Vector3(0, 0, 25), look: new THREE.Vector3(0, 0, 0) },
  { pos: new THREE.Vector3(-9, 4, 21), look: new THREE.Vector3(2, -0.6, -3) },
  { pos: new THREE.Vector3(9, -4, 21), look: new THREE.Vector3(-2, 0.8, -3) },
  { pos: new THREE.Vector3(0, 6.5, 26), look: new THREE.Vector3(0, -1.6, -4) },
];
// Map the five panels onto the four viewpoints (the closing panel returns home).
const PANEL_TO_POSE = [0, 1, 2, 3, 0];

// Blue-only palettes (many variations), per theme.
const ACCENTS: Record<SceneTheme, string[]> = {
  dark: ['#3f9fe0', '#57c6f0', '#2f7fd0', '#7fdcff', '#4ab0ea'],
  light: ['#004a8f', '#0a63a8', '#0378b4', '#1f7fc4', '#2f8fd0'],
};
const NODE_BLUES: Record<SceneTheme, string[]> = {
  dark: ['#2f7fd0', '#3f9fe0', '#57c6f0', '#7fdcff', '#1f5fa8'],
  light: ['#003a72', '#004a8f', '#0a63a8', '#1f7fc4', '#2f8fd0'],
};

function pickCount(): number {
  if (typeof window === 'undefined') return 90;
  const w = window.innerWidth;
  const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
  if (w < 768) return cores <= 4 ? 48 : 64;
  if (w < 1280) return 84;
  return cores <= 4 ? 96 : 118;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function Scene({ theme, active, refs }: { theme: SceneTheme; active: number; refs: SceneRefs }) {
  const { gl, camera } = useThree();

  const count = useMemo(() => pickCount(), []);
  const maxConn = Math.min(320, Math.round(count * 2.4));

  // ----- Build node buffers + materials (rebuilt on theme change) ---------
  const scene = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const baseVel = new Float32Array(count * 3);
    const gravVel = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const palette = NODE_BLUES[theme].map((c) => new THREE.Color(c));
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * BX;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * BY;
      positions[i * 3 + 2] = lerp(BZ_FAR, BZ_NEAR, Math.random());
      baseVel[i * 3] = (Math.random() * 2 - 1) * 0.5;
      baseVel[i * 3 + 1] = (Math.random() * 2 - 1) * 0.4;
      baseVel[i * 3 + 2] = (Math.random() * 2 - 1) * 0.28;
      tmp.copy(palette[Math.floor(Math.random() * palette.length)]);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      // Small orbs.
      sizes[i] = 1.3 + Math.random() * 1.9;
      seeds[i] = Math.random();
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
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
        uDofNear: { value: 18 },
        uDofFar: { value: 40 },
        uGlow: { value: 0.25 },
        uBright: { value: 0.6 },
        uBX: { value: BX },
        uBY: { value: BY },
        uBZnear: { value: BZ_NEAR },
        uBZfar: { value: BZ_FAR },
        uEdge: { value: EDGE },
        uPixelRatio: { value: Math.min(1.75, gl.getPixelRatio()) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime, uSize, uDofNear, uDofFar, uPixelRatio;
        uniform float uBX, uBY, uBZnear, uBZfar, uEdge;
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
          float blur = smoothstep(uDofNear, uDofFar, dist);
          vBlur = blur;
          float tw = 0.7 + 0.3 * sin(uTime * 1.3 + aSeed * 6.2831);
          float size = aSize * uSize * (1.0 + blur * 0.65) * tw;
          gl_PointSize = size * uPixelRatio * (155.0 / dist);
          // Soft edge fade so orbs never pop when they wrap around the box.
          float fx = smoothstep(0.0, uEdge, uBX - abs(position.x));
          float fy = smoothstep(0.0, uEdge, uBY - abs(position.y));
          float fz = smoothstep(0.0, uEdge, position.z - uBZfar) *
                     smoothstep(0.0, uEdge, uBZnear - position.z);
          float edge = clamp(fx * fy * fz, 0.0, 1.0);
          vFade = tw * (1.0 - 0.72 * blur) * edge;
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
          // A compact bright core with a faint halo — reads as a small, techy
          // orb rather than a big translucent disc, even at large point sizes.
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.32 + 0.12 * vBlur, 0.0, d);
          float halo = smoothstep(0.5, 0.16, d);
          vec3 col = vColor * (0.6 + 0.8 * core);
          float alpha = (core * 0.92 + halo * 0.16) * vFade * uBright * (0.55 + 0.6 * uGlow);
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
      opacity: additive ? 0.9 : 0.5,
    });

    // A few brand hexagons drifting deep, blue and faint.
    const hexCount = count < 70 ? 4 : 6;
    const hexes: THREE.LineLoop[] = [];
    for (let h = 0; h < hexCount; h++) {
      const r = 1.4 + Math.random() * 2.8;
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
        opacity: 0.12,
      });
      const loop = new THREE.LineLoop(geo, mat);
      loop.position.set(
        (Math.random() * 2 - 1) * BX * 0.85,
        (Math.random() * 2 - 1) * BY * 0.85,
        lerp(BZ_FAR, BZ_NEAR - 3, Math.random()),
      );
      loop.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      loop.userData.spin = (Math.random() * 2 - 1) * 0.1;
      loop.userData.axis = new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize();
      hexes.push(loop);
    }

    return { positions, baseVel, gravVel, pointsGeo, pointsMat, linePos, lineCol, lineGeo, lineMat, hexes };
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

  // ---- Camera tween state ------------------------------------------------
  const basePos = useMemo(() => POSES[0].pos.clone(), []);
  const curLook = useMemo(() => POSES[0].look.clone(), []);
  const fromPos = useMemo(() => POSES[0].pos.clone(), []);
  const fromLook = useMemo(() => POSES[0].look.clone(), []);
  const tween = useRef({ start: 0, dur: 1.15, active: false });
  // Smoothed values that shouldn't jump when discrete inputs change.
  const glowSmooth = useRef(0.25);
  // Precompute per-section accent colors once per theme (avoids parsing hex
  // strings every frame).
  const accentColors = useMemo(() => ACCENTS[theme].map((c) => new THREE.Color(c)), [theme]);
  const accentCur = useMemo(() => new THREE.Color(), []);
  const attractor = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector3(), []);

  // Kick off a camera glide whenever the active panel changes.
  useEffect(() => {
    fromPos.copy(basePos);
    fromLook.copy(curLook);
    tween.current.start = -1; // initialised on next frame using the clock
    tween.current.active = true;
  }, [active, basePos, curLook, fromPos, fromLook]);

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
    const glowTarget = lerp(S_GLOW[i0], S_GLOW[i1], f) + cta * 0.6;
    glowSmooth.current = lerp(glowSmooth.current, glowTarget, Math.min(1, dt * 3));
    const thresh = lerp(S_THRESH[i0], S_THRESH[i1], f);

    accentCur.copy(accentColors[i0]).lerp(accentColors[i1], f);

    // ---- Point uniforms ----
    const themeBrightMul = theme === 'light' ? 0.8 : 1;
    const mat = scene.pointsMat;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uGlow.value = glowSmooth.current;
    mat.uniforms.uBright.value = bright * themeBrightMul;

    // ---- Camera tween to the active pose ----
    const target = POSES[PANEL_TO_POSE[active] ?? 0];
    if (tween.current.active) {
      if (tween.current.start < 0) tween.current.start = t;
      const p = Math.min(1, (t - tween.current.start) / tween.current.dur);
      const e = easeInOut(p);
      basePos.lerpVectors(fromPos, target.pos, e);
      curLook.lerpVectors(fromLook, target.look, e);
      if (p >= 1) tween.current.active = false;
    } else {
      basePos.copy(target.pos);
      curLook.copy(target.look);
    }

    // ---- Pointer parallax + gravity attractor ----
    const pointer = refs.pointerRef.current;
    camera.position.set(
      basePos.x + pointer.x * 0.9,
      basePos.y - pointer.y * 0.7,
      basePos.z,
    );
    camera.lookAt(curLook);

    // Dynamic depth of field tracks the camera distance to the field centre.
    const camDist = camera.position.length();
    mat.uniforms.uDofNear.value = camDist - 6;
    mat.uniforms.uDofFar.value = camDist + 17;

    // World-space attractor along the pointer ray (for gravity).
    ndc.set(pointer.x, -pointer.y, 0.5).unproject(camera);
    ndc.sub(camera.position).normalize();
    attractor.copy(camera.position).addScaledVector(ndc, camDist);

    // ---- Drift + gravity ----
    const pos = scene.positions;
    const bv = scene.baseVel;
    const gv = scene.gravVel;
    const R = 8;
    const R2 = R * R;
    const decay = Math.exp(-2.2 * dt); // gravity impulse fades back to drift
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const dx = attractor.x - pos[ix];
      const dy = attractor.y - pos[ix + 1];
      const dz = attractor.z - pos[ix + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < R2) {
        const d = Math.sqrt(d2) + 0.6;
        const fpull = (1 - Math.sqrt(d2) / R) * 6.0 * dt;
        gv[ix] += (dx / d) * fpull;
        gv[ix + 1] += (dy / d) * fpull;
        gv[ix + 2] += (dz / d) * fpull * 0.5;
      }
      gv[ix] *= decay;
      gv[ix + 1] *= decay;
      gv[ix + 2] *= decay;

      pos[ix] += (bv[ix] + gv[ix]) * dt;
      pos[ix + 1] += (bv[ix + 1] + gv[ix + 1]) * dt;
      pos[ix + 2] += (bv[ix + 2] + gv[ix + 2]) * dt;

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
          const s = strength * (0.3 + 0.7 * glowSmooth.current) * bright;
          r = accentCur.r * s; g = accentCur.g * s; b = accentCur.b * s;
        } else {
          const s = Math.pow(strength, 1.35);
          r = lerp(0.84, accentCur.r, s);
          g = lerp(0.89, accentCur.g, s);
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
    if (!additive) scene.lineMat.opacity = 0.3 + 0.32 * bright;

    // ---- Hexagons ----
    for (const h of scene.hexes) {
      h.rotateOnAxis(h.userData.axis, h.userData.spin * dt);
      (h.material as THREE.LineBasicMaterial).color.copy(accentCur);
      (h.material as THREE.LineBasicMaterial).opacity = 0.1 + 0.06 * bright;
    }
  });

  return (
    <group>
      <points args={[scene.pointsGeo, scene.pointsMat]} frustumCulled={false} />
      <lineSegments args={[scene.lineGeo, scene.lineMat]} frustumCulled={false} />
      {scene.hexes.map((h, i) => (
        <primitive key={i} object={h} />
      ))}
    </group>
  );
}

export function CircuitBackground({
  theme,
  active,
  refs,
}: {
  theme: SceneTheme;
  active: number;
  refs: SceneRefs;
}) {
  return (
    <div aria-hidden className="fixed inset-0 -z-10">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 60, position: [0, 0, 25], near: 0.1, far: 140 }}
        style={{ width: '100%', height: '100%' }}
      >
        <Scene theme={theme} active={active} refs={refs} />
      </Canvas>
    </div>
  );
}
