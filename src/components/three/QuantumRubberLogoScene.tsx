import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { rubberAudio } from '../../audio/QuantumRubberAudioEngine';

export interface QuantumRubberLogoSceneProps {
  sculptMode: boolean;
  resetSignal: number;
  waveSignal: number;
  supernovaSignal: number;
  warping: boolean;
  onEnergyChange: (energyPct: number) => void;
  onStretchComplete: (peakEnergy: number, wasSculpt: boolean) => void;
  onSupernovaStart: () => void;
  onSupernovaEnd: () => void;
}

/* ============================================================================
   1. CUSTOM GLSL QUANTUM WORMHOLE / NEBULA BACKDROP SHADER
============================================================================ */
const QUANTUM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const QUANTUM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uBurst;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= 1.55;
    vec2 p = uv - uPointer * 0.14;

    float r = length(p);
    float angle = atan(p.y, p.x);

    float e = clamp(uEnergy + uBurst * 0.9, 0.0, 1.8);
    float spiral = sin(angle * 4.0 + r * (5.5 + e * 4.5) - uTime * (1.2 + e * 2.5));
    float rings = sin(r * 11.0 - uTime * (1.8 + e * 3.5)) * 0.5 + 0.5;
    float nebula = noise(p * 2.4 + vec2(uTime * 0.14, -uTime * 0.1));
    float nebula2 = noise(p * 4.8 - vec2(uTime * 0.22, uTime * 0.16));

    vec3 deepVoid = vec3(0.025, 0.035, 0.065);
    vec3 quantumTeal = vec3(0.04, 0.68, 0.78);
    vec3 solarOrange = vec3(0.99, 0.51, 0.14);
    vec3 plasmaViolet = vec3(0.60, 0.22, 0.94);

    float coreGlow = exp(-r * 1.45);
    float ringBand = smoothstep(0.35, 1.0, rings) * exp(-abs(r - 0.85) * 2.1);

    vec3 col = deepVoid;
    col += quantumTeal * (0.18 + 0.26 * nebula) * coreGlow * (1.35 + uBurst * 1.4);
    col += plasmaViolet * (0.14 + 0.30 * nebula2) * (0.35 + 0.65 * e) * smoothstep(1.9, 0.2, r);
    col += solarOrange * (0.12 + 0.62 * e) * ringBand * (0.55 + 0.45 * spiral);
    col += vec3(0.15, 0.88, 0.96) * pow(max(0.0, spiral), 3.0) * exp(-r * 1.8) * (0.22 + 0.55 * e);

    // Supernova core flash wave
    col += vec3(0.95, 0.97, 1.0) * uBurst * exp(-r * 2.4) * 0.85;

    col *= smoothstep(2.4, 0.32, r);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function QuantumBackdrop({
  energyRef,
  burstRef,
}: {
  energyRef: React.MutableRefObject<number>;
  burstRef: React.MutableRefObject<number>;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: 0 },
      uBurst: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    matRef.current.uniforms.uEnergy.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uEnergy.value,
      energyRef.current,
      0.08
    );
    matRef.current.uniforms.uBurst.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uBurst.value,
      burstRef.current,
      0.16
    );
    matRef.current.uniforms.uPointer.value.lerp(
      new THREE.Vector2(state.pointer.x, state.pointer.y),
      0.06
    );
  });

  return (
    <mesh position={[0, 0, -5.5]} scale={[24, 15, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={QUANTUM_VERTEX}
        fragmentShader={QUANTUM_FRAGMENT}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ============================================================================
   2. ORBITING QUANTUM GYROSCOPE RINGS
============================================================================ */
function QuantumGyroRings({
  energyRef,
  burstRef,
  warping,
}: {
  energyRef: React.MutableRefObject<number>;
  burstRef: React.MutableRefObject<number>;
  warping: boolean;
}) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const boost = 1 + energyRef.current * 5.0 + burstRef.current * 14.0 + (warping ? 8 : 0);
    if (ring1.current) {
      ring1.current.rotation.z += dt * 0.28 * boost;
      ring1.current.rotation.x = Math.sin(performance.now() * 0.0005) * 0.25 + 0.35;
    }
    if (ring2.current) {
      ring2.current.rotation.y -= dt * 0.36 * boost;
      ring2.current.rotation.x += dt * 0.14 * boost;
    }
    if (ring3.current) {
      ring3.current.rotation.z -= dt * 0.18 * boost;
      ring3.current.rotation.y += dt * 0.22 * boost;
    }
  });

  return (
    <group position={[0, 0.32, -0.35]} scale={0.9}>
      <mesh ref={ring1}>
        <torusGeometry args={[2.68, 0.018, 16, 128]} />
        <meshBasicMaterial color="#17B9CC" transparent opacity={0.55} />
      </mesh>
      <mesh ref={ring2} rotation={[1.1, 0.4, 0]}>
        <torusGeometry args={[3.05, 0.014, 16, 128]} />
        <meshBasicMaterial color="#F98121" transparent opacity={0.44} />
      </mesh>
      <mesh ref={ring3} rotation={[-0.75, 0.9, 0.2]}>
        <torusGeometry args={[3.42, 0.011, 16, 128]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.34} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   3. HIGH-RES MARIO-64 SOFT-BODY RUBBER MEDALLION + 4500+ NANO-PARTICLES WOW
============================================================================ */
function buildRubberMedallionGeometry() {
  const radius = 2.02;
  const geom = new THREE.SphereGeometry(radius, 84, 68);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i);
    const oz = pos.getZ(i);

    const radial = Math.sqrt(ox * ox + oy * oy) / radius;

    const rimSwell = Math.exp(-Math.pow((radial - 0.86) / 0.14, 2)) * 0.11;
    const centerPuff = Math.exp(-radial * radial * 1.4) * 0.12;
    const zScale = 0.34 + rimSwell + centerPuff;
    const nz = oz * zScale;

    pos.setXYZ(i, ox, oy, nz);

    const uvScale = 0.432;
    const u = oz >= 0 ? 0.5 + (ox / radius) * uvScale : 0.5 - (ox / radius) * uvScale;
    const v = 0.5 + (oy / radius) * uvScale;
    uv.setXY(i, THREE.MathUtils.clamp(u, 0.01, 0.99), THREE.MathUtils.clamp(v, 0.01, 0.99));
  }

  geom.computeVertexNormals();
  return geom;
}

/** Circular glowing soft sprite texture for nano-particles */
function createNanoParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.68, 'rgba(120,235,255,0.38)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface SupernovaState {
  phase: 'idle' | 'exploding' | 'reassembling';
  elapsed: number;
  reassembleSoundPlayed: boolean;
}

function RubberBoutiqueLogo({
  sculptMode,
  resetSignal,
  waveSignal,
  supernovaSignal,
  warping,
  energyRef,
  burstRef,
  onEnergyChange,
  onStretchComplete,
  onSupernovaStart,
  onSupernovaEnd,
}: {
  sculptMode: boolean;
  resetSignal: number;
  waveSignal: number;
  supernovaSignal: number;
  warping: boolean;
  energyRef: React.MutableRefObject<number>;
  burstRef: React.MutableRefObject<number>;
  onEnergyChange: (energyPct: number) => void;
  onStretchComplete: (peakEnergy: number, wasSculpt: boolean) => void;
  onSupernovaStart: () => void;
  onSupernovaEnd: () => void;
}) {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const grabHaloRef = useRef<THREE.Mesh>(null);
  const nanoPointsRef = useRef<THREE.Points>(null);
  const shockRing1Ref = useRef<THREE.Mesh>(null);
  const shockRing2Ref = useRef<THREE.Mesh>(null);

  const nanoTexture = useMemo(() => createNanoParticleTexture(), []);

  // Build soft-body geometry & physics buffers once
  const { geometry, restPos, targetPos, vel } = useMemo(() => {
    const geom = buildRubberMedallionGeometry();
    const arr = geom.attributes.position.array as Float32Array;
    return {
      geometry: geom,
      restPos: new Float32Array(arr),
      targetPos: new Float32Array(arr),
      vel: new Float32Array(arr.length),
    };
  }, []);

  // Build 4,600+ Nano-Particle Cloud geometry sampled from the logo vertices
  const nanoData = useMemo(() => {
    const srcPos = geometry.attributes.position;
    const srcUv = geometry.attributes.uv;
    const stride = 1; // Use nearly all ~5,800 vertices for dense ultra-crisp nano-cloud!
    const indices: number[] = [];
    for (let i = 0; i < srcPos.count; i += stride) {
      // Keep front-facing & rim vertices heavily represented for brilliant color clarity
      if (srcPos.getZ(i) >= -0.18 || i % 2 === 0) {
        indices.push(i);
      }
    }

    const count = indices.length;
    const positions = new Float32Array(count * 3);
    const homePos = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);

    const quantumPalette = [
      new THREE.Color('#F98121'),
      new THREE.Color('#17B9CC'),
      new THREE.Color('#F5C451'),
      new THREE.Color('#A855F7'),
      new THREE.Color('#FFFFFF'),
    ];

    for (let k = 0; k < count; k++) {
      const idx = indices[k];
      const x = srcPos.getX(idx);
      const y = srcPos.getY(idx);
      const z = srcPos.getZ(idx);
      positions[k * 3] = x;
      positions[k * 3 + 1] = y;
      positions[k * 3 + 2] = z;
      homePos[k * 3] = x;
      homePos[k * 3 + 1] = y;
      homePos[k * 3 + 2] = z;
      uvs[k * 2] = srcUv.getX(idx);
      uvs[k * 2 + 1] = srcUv.getY(idx);

      const fallbackCol = quantumPalette[k % quantumPalette.length];
      colors[k * 3] = fallbackCol.r;
      colors[k * 3 + 1] = fallbackCol.g;
      colors[k * 3 + 2] = fallbackCol.b;
    }

    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return {
      geometry: pGeom,
      indices,
      count,
      homePos,
      velocities,
      uvs,
    };
  }, [geometry]);

  // Load high-res logo texture AND sample real RGB pixels onto every nano-particle!
  const logoTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/assets/logo-boutique-1024.jpg', (loadedTex) => {
      try {
        const img = loadedTex.image as HTMLImageElement;
        const sampleSize = 256;
        const canvas = document.createElement('canvas');
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext('2d');
        if (!ctx || !img) return;
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

        const colorAttr = nanoData.geometry.attributes.color as THREE.BufferAttribute;
        const colArr = colorAttr.array as Float32Array;
        const accentCyan = new THREE.Color('#22D3EE');
        const accentOrange = new THREE.Color('#FF922B');

        for (let k = 0; k < nanoData.count; k++) {
          const u = nanoData.uvs[k * 2];
          const v = 1.0 - nanoData.uvs[k * 2 + 1];
          const px = Math.min(sampleSize - 1, Math.max(0, Math.floor(u * sampleSize)));
          const py = Math.min(sampleSize - 1, Math.max(0, Math.floor(v * sampleSize)));
          const off = (py * sampleSize + px) * 4;

          let r = imgData[off] / 255;
          let g = imgData[off + 1] / 255;
          let b = imgData[off + 2] / 255;

          // Brighten dark silhouette particles with luminous quantum cyan/orange energy
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum < 0.22) {
            const c = k % 3 === 0 ? accentOrange : accentCyan;
            r = THREE.MathUtils.lerp(r, c.r, 0.72);
            g = THREE.MathUtils.lerp(g, c.g, 0.72);
            b = THREE.MathUtils.lerp(b, c.b, 0.72);
          } else {
            // Subtle incandescent lift for WOW additive brilliance
            r = Math.min(1, r * 1.15);
            g = Math.min(1, g * 1.12);
            b = Math.min(1, b * 1.1);
          }

          colArr[k * 3] = r;
          colArr[k * 3 + 1] = g;
          colArr[k * 3 + 2] = b;
        }
        colorAttr.needsUpdate = true;
      } catch {
        // Keep quantum fallback palette if canvas sampling is unavailable
      }
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    return tex;
  }, [nanoData]);

  // Grab, capacitor & supernova state refs
  const isGrabbingRef = useRef(false);
  const grabOriginLocalRef = useRef(new THREE.Vector3());
  const grabCurrentLocalRef = useRef(new THREE.Vector3());
  const dragPlaneRef = useRef(new THREE.Plane());
  const raycasterRef = useRef(new THREE.Raycaster());
  const peakStretchRef = useRef(0);
  const chargeRef = useRef(0); // Cumulative Quantum Capacitor 0..1
  const lastReportedEnergyRef = useRef(-1);
  const activePhysicsRef = useRef(true);
  const sculptModeRef = useRef(sculptMode);
  sculptModeRef.current = sculptMode;

  const supernovaRef = useRef<SupernovaState>({
    phase: 'idle',
    elapsed: 0,
    reassembleSoundPlayed: false,
  });

  // Launch the 4,600+ Nano-Particle Supernova Explosion!
  const triggerSupernova = useRef(() => {
    if (supernovaRef.current.phase !== 'idle') return;
    supernovaRef.current = {
      phase: 'exploding',
      elapsed: 0,
      reassembleSoundPlayed: false,
    };

    const srcArr = geometry.attributes.position.array as Float32Array;
    const pPosAttr = nanoData.geometry.attributes.position as THREE.BufferAttribute;
    const pPos = pPosAttr.array as Float32Array;

    // Seed each nano-particle from the CURRENT deformed rubber position!
    for (let k = 0; k < nanoData.count; k++) {
      const idx = nanoData.indices[k] * 3;
      const x = srcArr[idx];
      const y = srcArr[idx + 1];
      const z = srcArr[idx + 2];

      pPos[k * 3] = x;
      pPos[k * 3 + 1] = y;
      pPos[k * 3 + 2] = z;

      // Also restore medallion target to clean rest shape so it reassembles crisp
      const len = Math.sqrt(x * x + y * y + z * z) || 0.001;
      const speed = 3.2 + Math.random() * 6.8;
      const swirlAngle = Math.atan2(y, x) + Math.PI * 0.42;

      nanoData.velocities[k * 3] =
        (x / len) * speed + Math.cos(swirlAngle) * (1.2 + Math.random() * 2.2);
      nanoData.velocities[k * 3 + 1] =
        (y / len) * speed + Math.sin(swirlAngle) * (1.2 + Math.random() * 2.2);
      nanoData.velocities[k * 3 + 2] = (z / len) * speed * 0.9 + (Math.random() - 0.35) * 4.5;
    }
    pPosAttr.needsUpdate = true;

    // Reset medallion buffers underneath
    for (let i = 0; i < restPos.length; i++) {
      targetPos[i] = restPos[i];
      srcArr[i] = restPos[i];
      vel[i] = 0;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();

    burstRef.current = 1.0;
    energyRef.current = 1.0;
    rubberAudio.playSupernovaExplosion();
    onSupernovaStart();
  });

  // Keep trigger callback synchronized with latest props
  useEffect(() => {
    triggerSupernova.current = () => {
      if (supernovaRef.current.phase !== 'idle') return;
      supernovaRef.current = {
        phase: 'exploding',
        elapsed: 0,
        reassembleSoundPlayed: false,
      };

      const srcArr = geometry.attributes.position.array as Float32Array;
      const pPosAttr = nanoData.geometry.attributes.position as THREE.BufferAttribute;
      const pPos = pPosAttr.array as Float32Array;

      for (let k = 0; k < nanoData.count; k++) {
        const idx = nanoData.indices[k] * 3;
        const x = srcArr[idx];
        const y = srcArr[idx + 1];
        const z = srcArr[idx + 2];

        pPos[k * 3] = x;
        pPos[k * 3 + 1] = y;
        pPos[k * 3 + 2] = z;

        const len = Math.sqrt(x * x + y * y + z * z) || 0.001;
        const speed = 3.2 + Math.random() * 6.8;
        const swirlAngle = Math.atan2(y, x) + Math.PI * 0.42;

        nanoData.velocities[k * 3] =
          (x / len) * speed + Math.cos(swirlAngle) * (1.2 + Math.random() * 2.2);
        nanoData.velocities[k * 3 + 1] =
          (y / len) * speed + Math.sin(swirlAngle) * (1.2 + Math.random() * 2.2);
        nanoData.velocities[k * 3 + 2] = (z / len) * speed * 0.9 + (Math.random() - 0.35) * 4.5;
      }
      pPosAttr.needsUpdate = true;

      for (let i = 0; i < restPos.length; i++) {
        targetPos[i] = restPos[i];
        srcArr[i] = restPos[i];
        vel[i] = 0;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();

      burstRef.current = 1.0;
      energyRef.current = 1.0;
      rubberAudio.playSupernovaExplosion();
      onSupernovaStart();
    };
  }, [geometry, nanoData, restPos, targetPos, vel, burstRef, energyRef, onSupernovaStart]);

  // External manual supernova button trigger
  useEffect(() => {
    if (supernovaSignal === 0) return;
    chargeRef.current = 1.0;
    energyRef.current = 1.0;
    onEnergyChange(100);
    triggerSupernova.current();
  }, [supernovaSignal, energyRef, onEnergyChange]);

  // Reset / Super BOING! trigger
  useEffect(() => {
    if (resetSignal === 0 || supernovaRef.current.phase !== 'idle') return;
    for (let i = 0; i < restPos.length; i += 3) {
      const dx = (geometry.attributes.position.array as Float32Array)[i] - restPos[i];
      const dy = (geometry.attributes.position.array as Float32Array)[i + 1] - restPos[i + 1];
      const dz = (geometry.attributes.position.array as Float32Array)[i + 2] - restPos[i + 2];
      targetPos[i] = restPos[i];
      targetPos[i + 1] = restPos[i + 1];
      targetPos[i + 2] = restPos[i + 2];
      vel[i] -= dx * 8.0;
      vel[i + 1] -= dy * 8.0;
      vel[i + 2] -= dz * 8.0 + 1.8;
    }
    activePhysicsRef.current = true;
    chargeRef.current = Math.min(1, chargeRef.current + 0.28);
    energyRef.current = chargeRef.current;
    if (chargeRef.current >= 0.995) {
      triggerSupernova.current();
    } else {
      rubberAudio.playBoing(1.2);
    }
  }, [resetSignal, geometry, restPos, targetPos, vel, energyRef]);

  // Quantum Jelly Wave trigger (adds +35% Quantum Charge and triggers Supernova at 100%!)
  useEffect(() => {
    if (waveSignal === 0 || supernovaRef.current.phase !== 'idle') return;
    for (let i = 0; i < restPos.length; i += 3) {
      const rx = restPos[i];
      const ry = restPos[i + 1];
      const r = Math.sqrt(rx * rx + ry * ry);
      vel[i] += Math.sin(ry * 2.5) * 4.5;
      vel[i + 1] += Math.cos(rx * 2.5) * 4.5;
      vel[i + 2] += Math.cos(r * 3.2) * 7.5;
    }
    activePhysicsRef.current = true;
    chargeRef.current = Math.min(1, chargeRef.current + 0.36);
    energyRef.current = chargeRef.current;
    if (chargeRef.current >= 0.995) {
      triggerSupernova.current();
    } else {
      rubberAudio.playBoing(0.95);
    }
  }, [waveSignal, restPos, vel, energyRef]);

  // Global pointer move / up listeners
  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerMove = (e: PointerEvent) => {
      if (!isGrabbingRef.current || !meshRef.current || supernovaRef.current.phase !== 'idle') {
        return;
      }
      const rect = dom.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycasterRef.current.setFromCamera(ndc, camera);
      const hitWorld = new THREE.Vector3();
      if (raycasterRef.current.ray.intersectPlane(dragPlaneRef.current, hitWorld)) {
        const localPt = meshRef.current.worldToLocal(hitWorld.clone());
        const diff = localPt.clone().sub(grabOriginLocalRef.current);
        const maxLen = 2.4;
        if (diff.length() > maxLen) {
          diff.setLength(maxLen);
        }
        grabCurrentLocalRef.current.copy(grabOriginLocalRef.current).add(diff);

        const stretchNorm = THREE.MathUtils.clamp(diff.length() / 1.55, 0, 1);
        peakStretchRef.current = Math.max(peakStretchRef.current, stretchNorm);

        // Live preview of capacitor + current stretch energy (climbs smoothly to 100%!)
        const liveLevel = Math.min(1, chargeRef.current + stretchNorm * 0.65);
        energyRef.current = liveLevel;
        rubberAudio.playStretch(liveLevel);
      }
    };

    const handlePointerUp = () => {
      if (!isGrabbingRef.current) return;
      isGrabbingRef.current = false;
      dom.style.cursor = 'grab';

      const peak = peakStretchRef.current;
      const posArr = geometry.attributes.position.array as Float32Array;

      // Commit stretch energy into Quantum Capacitor!
      const nextCharge = Math.min(1, chargeRef.current + peak * 0.65);
      chargeRef.current = nextCharge;
      energyRef.current = nextCharge;

      if (peak > 0.14) {
        onStretchComplete(Math.round(nextCharge * 100), sculptModeRef.current);
      }
      peakStretchRef.current = 0;

      // Hit 100% after interaction -> EXPLODE INTO NANO-PARTICLES!
      if (nextCharge >= 0.995) {
        onEnergyChange(100);
        triggerSupernova.current();
        return;
      }

      if (sculptModeRef.current) {
        for (let i = 0; i < posArr.length; i++) {
          targetPos[i] = posArr[i];
          vel[i] *= 0.25;
        }
        rubberAudio.playBoing(Math.max(0.35, peak * 0.6));
      } else {
        rubberAudio.playBoing(Math.max(0.45, peak * 1.15));
      }

      activePhysicsRef.current = true;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [camera, gl, geometry, targetPos, vel, energyRef, onStretchComplete, onEnergyChange]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!meshRef.current || supernovaRef.current.phase !== 'idle') return;

    const hitWorld = e.point.clone();
    const hitLocal = meshRef.current.worldToLocal(hitWorld.clone());
    grabOriginLocalRef.current.copy(hitLocal);
    grabCurrentLocalRef.current.copy(hitLocal);

    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    dragPlaneRef.current.setFromNormalAndCoplanarPoint(camDir.negate(), hitWorld);

    isGrabbingRef.current = true;
    peakStretchRef.current = 0;
    activePhysicsRef.current = true;
    gl.domElement.style.cursor = 'grabbing';
    rubberAudio.playGrab();
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.032);
    const t = state.clock.elapsedTime;
    const sn = supernovaRef.current;

    // Gentle living hover + excited micro-vibration as charge nears 100%
    if (groupRef.current) {
      const chargeShake =
        sn.phase === 'idle' && chargeRef.current > 0.72
          ? (chargeRef.current - 0.72) * 0.14
          : 0;
      const burstShake = sn.phase === 'exploding' && sn.elapsed < 0.35 ? 0.12 * (1 - sn.elapsed / 0.35) : 0;

      const targetRotY = state.pointer.x * 0.28;
      const targetRotX = -state.pointer.y * 0.22;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.06);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.06);
      groupRef.current.position.x = (Math.random() - 0.5) * (chargeShake + burstShake);
      groupRef.current.position.y =
        Math.sin(t * 1.45) * 0.08 + 0.32 + (Math.random() - 0.5) * (chargeShake + burstShake);

      const targetScale = warping ? 1.38 : 0.88;
      const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08);
      groupRef.current.scale.setScalar(nextScale);
    }

    // Grab halo indicator
    if (grabHaloRef.current) {
      grabHaloRef.current.visible = isGrabbingRef.current && sn.phase === 'idle';
      if (grabHaloRef.current.visible) {
        grabHaloRef.current.position.copy(grabCurrentLocalRef.current);
        grabHaloRef.current.position.z += 0.16;
        grabHaloRef.current.scale.setScalar(1 + Math.sin(t * 14) * 0.12);
      }
    }

    // =========================================================================
    // SUPERNOVA NANO-PARTICLE EXPLOSION & MAGNETIC REASSEMBLY ANIMATION
    // =========================================================================
    if (sn.phase !== 'idle') {
      sn.elapsed += dt;
      burstRef.current = Math.max(0, 1 - sn.elapsed * 1.15);

      if (meshRef.current) meshRef.current.visible = false;
      if (nanoPointsRef.current) nanoPointsRef.current.visible = true;

      // Expanding dual shockwave rings
      if (shockRing1Ref.current) {
        const p1 = Math.min(1, sn.elapsed / 1.05);
        shockRing1Ref.current.visible = p1 < 1;
        shockRing1Ref.current.scale.setScalar(0.6 + p1 * 5.6);
        (shockRing1Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - p1) * 0.9;
      }
      if (shockRing2Ref.current) {
        const p2 = Math.min(1, Math.max(0, (sn.elapsed - 0.1) / 1.25));
        shockRing2Ref.current.visible = p2 > 0 && p2 < 1;
        shockRing2Ref.current.scale.setScalar(0.4 + p2 * 6.5);
        (shockRing2Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - p2) * 0.72;
      }

      const pPosAttr = nanoData.geometry.attributes.position as THREE.BufferAttribute;
      const pPos = pPosAttr.array as Float32Array;
      const pVel = nanoData.velocities;
      const home = nanoData.homePos;

      if (sn.phase === 'exploding') {
        // Swirling quantum expansion with smooth cosmic drag
        const drag = Math.exp(-1.55 * dt);
        for (let k = 0; k < nanoData.count; k++) {
          const i3 = k * 3;
          const px = pPos[i3];
          const py = pPos[i3 + 1];

          // Subtle vortex swirl while drifting in zero-G
          pVel[i3] = pVel[i3] * drag - py * 0.75 * dt;
          pVel[i3 + 1] = pVel[i3 + 1] * drag + px * 0.75 * dt;
          pVel[i3 + 2] = pVel[i3 + 2] * drag;

          pPos[i3] += pVel[i3] * dt;
          pPos[i3 + 1] += pVel[i3 + 1] * dt;
          pPos[i3 + 2] += pVel[i3 + 2] * dt;
        }
        pPosAttr.needsUpdate = true;

        // Transition into Magnetic Reassembly at 2.15s
        if (sn.elapsed >= 2.15) {
          sn.phase = 'reassembling';
          sn.elapsed = 0;
          if (!sn.reassembleSoundPlayed) {
            sn.reassembleSoundPlayed = true;
            rubberAudio.playNanoReassemble();
          }
        }
      } else if (sn.phase === 'reassembling') {
        const progress = Math.min(1, sn.elapsed / 1.45);
        const pullK = 5.5 + progress * 16.0;
        const swirlFade = 1 - progress;

        for (let k = 0; k < nanoData.count; k++) {
          const i3 = k * 3;
          const dx = home[i3] - pPos[i3];
          const dy = home[i3 + 1] - pPos[i3 + 1];
          const dz = home[i3 + 2] - pPos[i3 + 2];

          pPos[i3] += (dx * pullK - dy * 2.2 * swirlFade) * dt;
          pPos[i3 + 1] += (dy * pullK + dx * 2.2 * swirlFade) * dt;
          pPos[i3 + 2] += dz * pullK * dt;
        }
        pPosAttr.needsUpdate = true;

        // Drain energy bar gracefully during reassembly
        chargeRef.current = Math.max(0, 1 - progress);
        energyRef.current = chargeRef.current;

        if (progress >= 1) {
          // Snap back into the solid glossy 3D rubber logo with a triumphant BOING!
          sn.phase = 'idle';
          sn.elapsed = 0;
          chargeRef.current = 0;
          energyRef.current = 0;
          burstRef.current = 0;

          if (meshRef.current) meshRef.current.visible = true;
          if (nanoPointsRef.current) nanoPointsRef.current.visible = false;
          if (shockRing1Ref.current) shockRing1Ref.current.visible = false;
          if (shockRing2Ref.current) shockRing2Ref.current.visible = false;

          // Inject a juicy reassembly jelly wobble!
          for (let i = 0; i < restPos.length; i += 3) {
            vel[i + 2] = 5.2;
          }
          activePhysicsRef.current = true;
          rubberAudio.playBoing(1.1);
          onSupernovaEnd();
        }
      }
    } else {
      if (meshRef.current) meshRef.current.visible = true;
      if (nanoPointsRef.current) nanoPointsRef.current.visible = false;
      if (shockRing1Ref.current) shockRing1Ref.current.visible = false;
      if (shockRing2Ref.current) shockRing2Ref.current.visible = false;

      // Per-vertex soft-body spring integration
      if (activePhysicsRef.current || isGrabbingRef.current) {
        const posAttr = geometry.attributes.position;
        const posArr = posAttr.array as Float32Array;
        const gx = grabOriginLocalRef.current.x;
        const gy = grabOriginLocalRef.current.y;
        const gz = grabOriginLocalRef.current.z;

        const pullX = grabCurrentLocalRef.current.x - gx;
        const pullY = grabCurrentLocalRef.current.y - gy;
        const pullZ = grabCurrentLocalRef.current.z - gz;
        const pullMag = Math.sqrt(pullX * pullX + pullY * pullY + pullZ * pullZ);

        const stiffness = 175.0;
        const damping = 7.4;
        const falloffSigmaSq = 2 * 0.88 * 0.88;

        let totalDisplacement = 0;
        let totalVelocity = 0;

        for (let i = 0; i < posArr.length; i += 3) {
          let tx = targetPos[i];
          let ty = targetPos[i + 1];
          let tz = targetPos[i + 2];

          if (isGrabbingRef.current && pullMag > 0.001) {
            const rx = tx - gx;
            const ry = ty - gy;
            const rz = tz - gz;
            const distSq = rx * rx + ry * ry + rz * rz;
            const weight = Math.exp(-distSq / falloffSigmaSq);

            const twist = weight * pullX * 0.16;
            tx += pullX * weight - ry * twist;
            ty += pullY * weight + rx * twist;
            tz += (pullZ * 0.7 + pullMag * 0.44) * weight;
          }

          const cx = posArr[i];
          const cy = posArr[i + 1];
          const cz = posArr[i + 2];

          const dx = tx - cx;
          const dy = ty - cy;
          const dz = tz - cz;

          const vx = (vel[i] + dx * stiffness * dt) * Math.exp(-damping * dt);
          const vy = (vel[i + 1] + dy * stiffness * dt) * Math.exp(-damping * dt);
          const vz = (vel[i + 2] + dz * stiffness * dt) * Math.exp(-damping * dt);

          vel[i] = vx;
          vel[i + 1] = vy;
          vel[i + 2] = vz;

          posArr[i] = cx + vx * dt;
          posArr[i + 1] = cy + vy * dt;
          posArr[i + 2] = cz + vz * dt;

          totalDisplacement += Math.abs(posArr[i] - restPos[i]) + Math.abs(posArr[i + 1] - restPos[i + 1]);
          totalVelocity += Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
        }

        posAttr.needsUpdate = true;
        geometry.computeVertexNormals();

        if (!isGrabbingRef.current && totalVelocity < 0.08 && totalDisplacement < 0.15) {
          activePhysicsRef.current = false;
        }
      }
    }

    const pct = Math.round(energyRef.current * 100);
    if (pct !== lastReportedEnergyRef.current) {
      lastReportedEnergyRef.current = pct;
      onEnergyChange(pct);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Solid High-Res Soft-Body Rubber Medallion */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerDown={handlePointerDown}
        onPointerOver={() => {
          if (!isGrabbingRef.current && supernovaRef.current.phase === 'idle') {
            gl.domElement.style.cursor = 'grab';
          }
        }}
        onPointerOut={() => {
          if (!isGrabbingRef.current) gl.domElement.style.cursor = 'auto';
        }}
      >
        <meshPhysicalMaterial
          map={logoTexture}
          roughness={0.2}
          metalness={0.04}
          clearcoat={0.96}
          clearcoatRoughness={0.1}
          sheen={0.5}
          sheenRoughness={0.35}
          sheenColor="#FFB878"
        />
      </mesh>

      {/* 4,600+ Pixel-Colored Glowing Nano-Particles (Supernova Explosion!) */}
      <points ref={nanoPointsRef} geometry={nanoData.geometry} visible={false}>
        <pointsMaterial
          size={0.145}
          map={nanoTexture}
          vertexColors
          transparent
          opacity={0.96}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Dual Quantum Shockwave Rings */}
      <mesh ref={shockRing1Ref} visible={false}>
        <ringGeometry args={[0.88, 1.0, 72]} />
        <meshBasicMaterial
          color="#17B9CC"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={shockRing2Ref} visible={false}>
        <ringGeometry args={[0.82, 0.94, 72]} />
        <meshBasicMaterial
          color="#F98121"
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Tactile Quantum Pinch Halo when grabbing */}
      <mesh ref={grabHaloRef} visible={false}>
        <ringGeometry args={[0.24, 0.31, 32]} />
        <meshBasicMaterial color="#17B9CC" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   4. EXPORTED FULL-BLEED CANVAS SCENE
============================================================================ */
export const QuantumRubberLogoScene: React.FC<QuantumRubberLogoSceneProps> = (props) => {
  const energyRef = useRef(0);
  const burstRef = useRef(0);

  return (
    <div className="relative h-full w-full touch-none select-none">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.0, 7.6], fov: 42 }}>
        <color attach="background" args={['#05070D']} />

        <QuantumBackdrop energyRef={energyRef} burstRef={burstRef} />

        {/* Studio Soft-Body Silicone Lighting */}
        <ambientLight intensity={0.62} />
        <directionalLight position={[4, 6, 7]} intensity={2.1} color="#FFF8EE" castShadow />
        <pointLight position={[-4.5, 2.5, 4.5]} intensity={2.2} color="#17B9CC" />
        <pointLight position={[4.5, -2.5, 3.8]} intensity={1.9} color="#F98121" />

        <Environment resolution={256}>
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#FFFFFF"
            scale={6}
            position={[0, 4, 5]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#17B9CC"
            scale={[6, 3, 1]}
            position={[-5, 1, 3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#F98121"
            scale={[5, 3, 1]}
            position={[5, -1, 3]}
            target={[0, 0, 0]}
          />
        </Environment>

        <QuantumGyroRings energyRef={energyRef} burstRef={burstRef} warping={props.warping} />

        <RubberBoutiqueLogo
          sculptMode={props.sculptMode}
          resetSignal={props.resetSignal}
          waveSignal={props.waveSignal}
          supernovaSignal={props.supernovaSignal}
          warping={props.warping}
          energyRef={energyRef}
          burstRef={burstRef}
          onEnergyChange={props.onEnergyChange}
          onStretchComplete={props.onStretchComplete}
          onSupernovaStart={props.onSupernovaStart}
          onSupernovaEnd={props.onSupernovaEnd}
        />

        <Sparkles
          count={140}
          scale={[10, 7, 6]}
          size={2.6}
          speed={0.45}
          color="#5EEAD4"
          opacity={0.55}
        />
        <Sparkles
          count={75}
          scale={[8, 6, 5]}
          size={3.2}
          speed={0.55}
          color="#F98121"
          opacity={0.5}
        />
      </Canvas>
    </div>
  );
};
