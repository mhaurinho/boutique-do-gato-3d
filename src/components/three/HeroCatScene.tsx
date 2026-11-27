import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  MeshReflectorMaterial,
  Sparkles,
} from '@react-three/drei';
import * as THREE from 'three';

/* ============================================================================
   CUSTOM GLSL SHADER: Volumetric Feline Aura Backdrop
   Reacts to mouse coordinates and "purr" impulse when the cat is petted.
============================================================================ */
const auraVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const auraFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPurr;
  varying vec2 vUv;

  // Smooth 2D noise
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

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * 2.0 - 1.0;

    float t = uTime * 0.18;
    float n1 = fbm(p * 1.4 + vec2(t, -t * 0.6) + uMouse * 0.25);
    float n2 = fbm(p * 2.3 - vec2(t * 0.8, t * 0.4) + n1 * 0.8);

    // Brand colors: Obsidian, Teal (#0899AA), Warm Orange (#F98121)
    vec3 colObsidian = vec3(0.035, 0.047, 0.065);
    vec3 colTeal = vec3(0.031, 0.600, 0.667);
    vec3 colOrange = vec3(0.976, 0.506, 0.129);
    vec3 colGold = vec3(1.0, 0.78, 0.45);

    // Radial glows
    float distCenter = length(p - vec2(0.22, 0.0));
    float distMouse = length(p - uMouse * 0.65);

    float tealRibbon = smoothstep(0.28, 0.82, n1) * 0.42;
    float orangeRibbon = smoothstep(0.45, 0.88, n2) * 0.46;

    vec3 color = colObsidian;
    color = mix(color, colTeal * 0.55, tealRibbon * smoothstep(1.5, 0.1, distCenter));
    color += colOrange * orangeRibbon * 0.42 * smoothstep(1.35, 0.15, distCenter);
    color += colGold * exp(-distMouse * 3.2) * (0.14 + uPurr * 0.35);

    // Purr concentric ripple
    float ripple = sin(distCenter * 22.0 - uTime * 7.0) * 0.5 + 0.5;
    color += mix(colOrange, colTeal, 0.4) * ripple * exp(-distCenter * 2.5) * uPurr * 0.45;

    // Vignette
    float vig = smoothstep(1.45, 0.35, length(p));
    color *= (0.45 + 0.55 * vig);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function AuraShaderBackdrop({ purrStrength }: { purrStrength: React.MutableRefObject<number> }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { pointer } = useThree();
  const smoothMouse = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPurr: { value: 0 },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    smoothMouse.current.lerp(pointer, Math.min(1, delta * 3.5));
    matRef.current.uniforms.uMouse.value.copy(smoothMouse.current);
    matRef.current.uniforms.uPurr.value = purrStrength.current;
  });

  return (
    <mesh position={[0, 0.3, -4.5]} scale={[18, 11, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={auraVertexShader}
        fragmentShader={auraFragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ============================================================================
   PURR SHOCKWAVE RINGS (3D visual feedback when petting the cat)
============================================================================ */
function PurrRings({ purrStrength }: { purrStrength: React.MutableRefObject<number> }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = purrStrength.current;
    if (ring1.current) {
      const cycle1 = (t * 1.4) % 1;
      const scale = 1.15 + cycle1 * 2.1;
      ring1.current.scale.set(scale, scale, 1);
      const mat = ring1.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - cycle1) * p * 0.75);
    }
    if (ring2.current) {
      const cycle2 = (t * 1.4 + 0.5) % 1;
      const scale = 1.15 + cycle2 * 2.1;
      ring2.current.scale.set(scale, scale, 1);
      const mat = ring2.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - cycle2) * p * 0.65);
    }
  });

  return (
    <group position={[0, -0.88, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ring1}>
        <ringGeometry args={[0.92, 0.98, 64]} />
        <meshBasicMaterial color="#F98121" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2}>
        <ringGeometry args={[0.92, 0.98, 64]} />
        <meshBasicMaterial color="#17B9CC" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   SCULPTED LUXURY CAT (Procedural PBR 3D Sculpture)
   Tracks cursor with head & pupils, blinks naturally, wags sinuous tail,
   and purrs with joy when clicked!
============================================================================ */
function SculptedLuxuryCat({
  onPet,
  purrStrength,
  coatTheme,
}: {
  onPet: () => void;
  purrStrength: React.MutableRefObject<number>;
  coatTheme: 'onyx' | 'porcelain' | 'amber';
}) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const charmRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const { pointer } = useThree();

  // Sinuous cat tail geometry via CatmullRomCurve3
  const tailGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.52, -0.35),
      new THREE.Vector3(0.32, -0.58, -0.68),
      new THREE.Vector3(0.68, -0.25, -0.62),
      new THREE.Vector3(0.84, 0.25, -0.36),
      new THREE.Vector3(0.72, 0.68, -0.18),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.085, 16, false);
  }, []);

  // Theme materials
  const coatConfig = useMemo(() => {
    if (coatTheme === 'porcelain') {
      return {
        body: '#F3EEE6',
        chest: '#FFFFFF',
        innerEar: '#F4A99A',
        eyeGlow: '#0899AA',
        roughness: 0.2,
        metalness: 0.08,
      };
    }
    if (coatTheme === 'amber') {
      return {
        body: '#D9752B',
        chest: '#FCE8D5',
        innerEar: '#F5B5A0',
        eyeGlow: '#17B9CC',
        roughness: 0.34,
        metalness: 0.12,
      };
    }
    // Default signature "Onyx Obsidian" like the Boutique do Gato seal cat
    return {
      body: '#171C24',
      chest: '#232B37',
      innerEar: '#F98121',
      eyeGlow: '#17B9CC',
      roughness: 0.22,
      metalness: 0.28,
    };
  }, [coatTheme]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Decay purr smoothly
    purrStrength.current = THREE.MathUtils.lerp(purrStrength.current, 0, delta * 0.9);
    const purr = purrStrength.current;

    // Gentle breathing + purr vibration
    if (rootRef.current) {
      const breath = Math.sin(t * 1.9) * 0.015;
      const purrVib = Math.sin(t * 36) * 0.006 * purr;
      rootRef.current.scale.set(1 + breath + purrVib, 1 + breath * 1.15, 1 + breath);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        pointer.x * 0.22 - 0.18,
        delta * 2.4
      );
    }

    // Head tracks pointer smoothly + tilts affectionately when petted
    if (headRef.current) {
      const targetRotY = THREE.MathUtils.clamp(pointer.x * 0.45, -0.5, 0.5);
      const targetRotX = THREE.MathUtils.clamp(-pointer.y * 0.28, -0.25, 0.28) - purr * 0.14;
      const targetRotZ = Math.sin(t * 2.5) * 0.03 + purr * 0.16;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetRotY, delta * 5);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetRotX, delta * 5);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetRotZ, delta * 4);
    }

    // Ear twitching
    const earTwitch = Math.sin(t * 1.1) > 0.96 ? Math.sin(t * 25) * 0.12 : 0;
    if (leftEarRef.current) {
      leftEarRef.current.rotation.z = 0.26 + earTwitch + purr * 0.08;
    }
    if (rightEarRef.current) {
      rightEarRef.current.rotation.z = -0.26 - earTwitch * 0.5 - purr * 0.08;
    }

    // Blinking naturally or happy squint during purr
    const blinkCycle = t % 4.6;
    const isBlinking = blinkCycle > 4.44 && blinkCycle < 4.58;
    const eyeScaleY = purr > 0.25 ? 0.22 : isBlinking ? 0.08 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, delta * 18);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, delta * 18);
    }

    // Graceful tail sway
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * (1.8 + purr * 3.0)) * (0.12 + purr * 0.1);
      tailRef.current.rotation.y = Math.cos(t * 1.2) * 0.08;
    }

    // Gold collar pendant glint
    if (charmRef.current) {
      charmRef.current.rotation.y = Math.sin(t * 2.2) * 0.35;
    }
  });

  const bodyMatProps = {
    color: coatConfig.body,
    roughness: coatConfig.roughness,
    metalness: coatConfig.metalness,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
  };

  return (
    <group
      ref={rootRef}
      position={[0, -0.1, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onPet();
      }}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Main Torso (Seated elegant silhouette) */}
      <mesh position={[0, -0.16, -0.05]} scale={[0.72, 0.98, 0.78]} castShadow receiveShadow>
        <sphereGeometry args={[0.72, 48, 48]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>

      {/* Chest Fluff Accent */}
      <mesh position={[0, -0.04, 0.34]} scale={[0.42, 0.56, 0.28]} castShadow>
        <sphereGeometry args={[0.68, 32, 32]} />
        <meshPhysicalMaterial
          color={coatConfig.chest}
          roughness={0.35}
          metalness={0.1}
          clearcoat={0.4}
        />
      </mesh>

      {/* Haunches / Lower Seated Base */}
      <mesh position={[-0.3, -0.54, -0.12]} scale={[0.42, 0.36, 0.52]} castShadow>
        <sphereGeometry args={[0.65, 32, 32]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>
      <mesh position={[0.3, -0.54, -0.12]} scale={[0.42, 0.36, 0.52]} castShadow>
        <sphereGeometry args={[0.65, 32, 32]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>

      {/* Front Legs */}
      <mesh position={[-0.2, -0.45, 0.34]} rotation={[0.08, 0, 0.04]} castShadow>
        <capsuleGeometry args={[0.115, 0.54, 16, 24]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>
      <mesh position={[0.2, -0.45, 0.34]} rotation={[0.08, 0, -0.04]} castShadow>
        <capsuleGeometry args={[0.115, 0.54, 16, 24]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>

      {/* Paws */}
      <mesh position={[-0.2, -0.78, 0.45]} scale={[1.08, 0.55, 1.35]} castShadow>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>
      <mesh position={[0.2, -0.78, 0.45]} scale={[1.08, 0.55, 1.35]} castShadow>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>

      {/* Signature Teal Boutique Collar + Gold Medallion */}
      <group position={[0, 0.45, 0.06]} rotation={[0.14, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.37, 0.055, 20, 48]} />
          <meshStandardMaterial color="#0899AA" roughness={0.28} metalness={0.35} />
        </mesh>
        {/* Gold Tag Pendant */}
        <mesh ref={charmRef} position={[0, -0.14, 0.4]} castShadow>
          <cylinderGeometry args={[0.105, 0.105, 0.035, 32]} />
          <meshStandardMaterial
            color="#F98121"
            emissive="#F98121"
            emissiveIntensity={hovered ? 0.55 : 0.22}
            roughness={0.18}
            metalness={0.92}
          />
        </mesh>
      </group>

      {/* Head Group (Tracks Cursor!) */}
      <group ref={headRef} position={[0, 0.92, 0.14]}>
        {/* Cranium */}
        <mesh scale={[1.06, 0.94, 0.98]} castShadow>
          <sphereGeometry args={[0.47, 48, 48]} />
          <meshPhysicalMaterial {...bodyMatProps} />
        </mesh>

        {/* Cheekbones / Muzzle */}
        <mesh position={[-0.14, -0.12, 0.36]} scale={[1.0, 0.78, 0.72]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshPhysicalMaterial {...bodyMatProps} />
        </mesh>
        <mesh position={[0.14, -0.12, 0.36]} scale={[1.0, 0.78, 0.72]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshPhysicalMaterial {...bodyMatProps} />
        </mesh>

        {/* Nose (Sculpted Rose Gold / Orange Accent) */}
        <mesh position={[0, -0.05, 0.48]} rotation={[0, 0, Math.PI]} scale={[1.1, 0.8, 0.75]}>
          <coneGeometry args={[0.065, 0.085, 3]} />
          <meshStandardMaterial color="#F98121" roughness={0.25} metalness={0.5} />
        </mesh>

        {/* Left Ear */}
        <group ref={leftEarRef} position={[-0.29, 0.43, 0.02]} rotation={[0.06, -0.18, 0.26]}>
          <mesh castShadow>
            <coneGeometry args={[0.18, 0.42, 4]} />
            <meshPhysicalMaterial {...bodyMatProps} />
          </mesh>
          <mesh position={[0, -0.02, 0.055]} scale={[0.58, 0.68, 0.4]}>
            <coneGeometry args={[0.16, 0.36, 4]} />
            <meshStandardMaterial
              color={coatConfig.innerEar}
              emissive={coatConfig.innerEar}
              emissiveIntensity={0.2}
              roughness={0.45}
            />
          </mesh>
        </group>

        {/* Right Ear */}
        <group ref={rightEarRef} position={[0.29, 0.43, 0.02]} rotation={[0.06, 0.18, -0.26]}>
          <mesh castShadow>
            <coneGeometry args={[0.18, 0.42, 4]} />
            <meshPhysicalMaterial {...bodyMatProps} />
          </mesh>
          <mesh position={[0, -0.02, 0.055]} scale={[0.58, 0.68, 0.4]}>
            <coneGeometry args={[0.16, 0.36, 4]} />
            <meshStandardMaterial
              color={coatConfig.innerEar}
              emissive={coatConfig.innerEar}
              emissiveIntensity={0.2}
              roughness={0.45}
            />
          </mesh>
        </group>

        {/* Luminous Teal Eyes + Vertical Feline Slit Pupils */}
        <group ref={leftEyeRef} position={[-0.185, 0.07, 0.405]} rotation={[0, -0.22, 0.08]}>
          <mesh scale={[1.15, 0.92, 0.55]}>
            <sphereGeometry args={[0.095, 24, 24]} />
            <meshStandardMaterial
              color={coatConfig.eyeGlow}
              emissive={coatConfig.eyeGlow}
              emissiveIntensity={1.35}
              roughness={0.08}
            />
          </mesh>
          <mesh position={[0, 0, 0.048]} scale={[0.32, 0.85, 0.3]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshBasicMaterial color="#050709" />
          </mesh>
          <mesh position={[0.03, 0.03, 0.062]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        <group ref={rightEyeRef} position={[0.185, 0.07, 0.405]} rotation={[0, 0.22, -0.08]}>
          <mesh scale={[1.15, 0.92, 0.55]}>
            <sphereGeometry args={[0.095, 24, 24]} />
            <meshStandardMaterial
              color={coatConfig.eyeGlow}
              emissive={coatConfig.eyeGlow}
              emissiveIntensity={1.35}
              roughness={0.08}
            />
          </mesh>
          <mesh position={[0, 0, 0.048]} scale={[0.32, 0.85, 0.3]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshBasicMaterial color="#050709" />
          </mesh>
          <mesh position={[0.03, 0.03, 0.062]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Fine Metallic Gold Whiskers */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.22, -0.1, 0.38]}>
            {[-0.14, 0, 0.14].map((angle, idx) => (
              <mesh
                key={idx}
                position={[side * 0.16, idx * 0.035 - 0.035, 0]}
                rotation={[0, -side * 0.2, side * angle + Math.PI / 2]}
              >
                <cylinderGeometry args={[0.0045, 0.002, 0.34, 8]} />
                <meshStandardMaterial color="#F8C078" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Animated Sinuous Tail */}
      <mesh ref={tailRef} geometry={tailGeometry} castShadow>
        <meshPhysicalMaterial {...bodyMatProps} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   ORBITAL LUXURY RINGS & FLOATING GEMS AROUND THE CAT
============================================================================ */
function OrbitalDecor() {
  const orbit1 = useRef<THREE.Group>(null);
  const orbit2 = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (orbit1.current) {
      orbit1.current.rotation.z = t * 0.22;
      orbit1.current.rotation.x = 1.2 + Math.sin(t * 0.4) * 0.08;
    }
    if (orbit2.current) {
      orbit2.current.rotation.z = -t * 0.16;
      orbit2.current.rotation.y = t * 0.12;
    }
  });

  return (
    <group position={[0, 0.12, 0]}>
      <group ref={orbit1} rotation={[1.38, 0.16, 0.12]}>
        <mesh>
          <torusGeometry args={[1.48, 0.007, 16, 120]} />
          <meshStandardMaterial
            color="#F98121"
            emissive="#F98121"
            emissiveIntensity={0.7}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[1.48, 0, 0]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial color="#F98121" emissive="#F98121" emissiveIntensity={1.5} />
        </mesh>
      </group>

      <group ref={orbit2} rotation={[1.46, -0.22, -0.18]}>
        <mesh>
          <torusGeometry args={[1.76, 0.0055, 16, 120]} />
          <meshStandardMaterial
            color="#17B9CC"
            emissive="#17B9CC"
            emissiveIntensity={0.65}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[-1.76, 0, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color="#17B9CC" emissive="#17B9CC" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
   MAIN EXPORTED HERO CANVAS COMPONENT
============================================================================ */
interface HeroCatSceneProps {
  coatTheme: 'onyx' | 'porcelain' | 'amber';
  purrCount: number;
  onPet: () => void;
}

export const HeroCatScene: React.FC<HeroCatSceneProps> = ({ coatTheme, purrCount, onPet }) => {
  const purrStrength = useRef(0);

  // Trigger purr wave whenever purrCount increments (from click on cat or UI button)
  const lastCount = useRef(purrCount);
  if (purrCount !== lastCount.current) {
    lastCount.current = purrCount;
    purrStrength.current = 1.0;
  }

  return (
    <div className="relative h-full w-full select-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 4.6], fov: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      >
        <color attach="background" args={['#090C10']} />

        {/* Custom GLSL Volumetric Shader Background */}
        <AuraShaderBackdrop purrStrength={purrStrength} />

        {/* Studio Lighting */}
        <ambientLight intensity={0.45} />
        <spotLight
          position={[4, 6, 5]}
          angle={0.42}
          penumbra={0.9}
          intensity={2.8}
          color="#FFE3C2"
          castShadow
        />
        <pointLight position={[-4, 2.5, 2.5]} intensity={2.1} color="#17B9CC" />
        <pointLight position={[3.2, -0.5, 2.8]} intensity={1.7} color="#F98121" />

        {/* Procedural Studio Environment Reflections (no external HDR fetch needed) */}
        <Environment resolution={256}>
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#FFA252"
            scale={6}
            position={[3, 4, 2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#17B9CC"
            scale={[6, 3, 1]}
            position={[-4, 2, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.5}
            color="#FFFFFF"
            scale={4}
            position={[0, 5, -3]}
            target={[0, 0, 0]}
          />
        </Environment>

        {/* Sculpted Cat + Orbital Halo on Pedestal — framed to right of editorial headline */}
        <group position={[0.92, -0.08, 0]}>
          <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.22}>
            <SculptedLuxuryCat
              onPet={() => {
                purrStrength.current = 1.0;
                onPet();
              }}
              purrStrength={purrStrength}
              coatTheme={coatTheme}
            />
          </Float>

          <OrbitalDecor />
          <PurrRings purrStrength={purrStrength} />

          {/* Glowing Pedestal */}
          <mesh position={[0, -1.04, 0]} receiveShadow>
            <cylinderGeometry args={[1.18, 1.32, 0.16, 64]} />
            <meshStandardMaterial color="#121821" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.955, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.08, 1.15, 64]} />
            <meshBasicMaterial color="#F98121" transparent opacity={0.85} />
          </mesh>

          <ContactShadows
            position={[0, -0.95, 0]}
            opacity={0.7}
            scale={5}
            blur={2.1}
            far={2.5}
            color="#000000"
          />

          {/* Reflective Obsidian Floor */}
          <mesh position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[18, 18]} />
            <MeshReflectorMaterial
              blur={[300, 100]}
              resolution={512}
              mixBlur={1}
              mixStrength={25}
              roughness={0.65}
              depthScale={1.0}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#0B1017"
              metalness={0.5}
              mirror={0.35}
            />
          </mesh>
        </group>

        {/* Floating Golden & Teal Sparkles */}
        <Sparkles count={70} scale={[7, 4.5, 4]} size={2.2} speed={0.35} color="#FFA252" opacity={0.65} />
        <Sparkles count={45} scale={[7, 4.5, 4]} size={1.8} speed={0.25} color="#17B9CC" opacity={0.55} />
      </Canvas>
    </div>
  );
};
