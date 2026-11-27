import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  Sparkles,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';

export type CatFinishTheme = 'natural' | 'onyx' | 'gold';

/* ============================================================================
   CUSTOM GLSL SHADER: Volumetric Feline Studio Backdrop
   Reacts gently to mouse movement & purr pulse without cluttering the cat.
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
    vec2 p = vUv * 2.0 - 1.0;
    float t = uTime * 0.14;

    float n1 = fbm(p * 1.35 + vec2(t, -t * 0.5) + uMouse * 0.18);
    float n2 = fbm(p * 2.1 - vec2(t * 0.7, t * 0.35) + n1 * 0.75);

    vec3 colObsidian = vec3(0.032, 0.043, 0.062);
    vec3 colTeal = vec3(0.031, 0.600, 0.667);
    vec3 colOrange = vec3(0.976, 0.506, 0.129);
    vec3 colGold = vec3(1.0, 0.80, 0.52);

    // Center the luminous halo right behind the cat on the right side
    float distCat = length(p - vec2(0.32, 0.02));
    float distMouse = length(p - uMouse * 0.55);

    vec3 color = colObsidian;
    color += colTeal * 0.28 * smoothstep(1.3, 0.15, distCat) * smoothstep(0.25, 0.85, n1);
    color += colOrange * 0.26 * smoothstep(1.15, 0.1, distCat) * smoothstep(0.42, 0.92, n2);
    color += colGold * exp(-distMouse * 3.4) * (0.08 + uPurr * 0.25);

    // Soft purr energy wave behind the cat
    float ripple = sin(distCat * 20.0 - uTime * 6.5) * 0.5 + 0.5;
    color += mix(colOrange, colTeal, 0.45) * ripple * exp(-distCat * 2.8) * uPurr * 0.38;

    // Cinematic vignette
    float vig = smoothstep(1.5, 0.3, length(p));
    color *= (0.48 + 0.52 * vig);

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
    smoothMouse.current.lerp(pointer, Math.min(1, delta * 3));
    matRef.current.uniforms.uMouse.value.copy(smoothMouse.current);
    matRef.current.uniforms.uPurr.value = purrStrength.current;
  });

  return (
    <mesh position={[0, 0.2, -5.2]} scale={[20, 12, 1]}>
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
   PURR SHOCKWAVE RINGS ON PEDESTAL FLOOR
============================================================================ */
function PurrFloorRings({ purrStrength }: { purrStrength: React.MutableRefObject<number> }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = purrStrength.current;
    if (ring1.current) {
      const c1 = (t * 1.25) % 1;
      const s = 1.1 + c1 * 2.1;
      ring1.current.scale.set(s, s, 1);
      (ring1.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - c1) * p * 0.8);
    }
    if (ring2.current) {
      const c2 = (t * 1.25 + 0.5) % 1;
      const s = 1.1 + c2 * 2.1;
      ring2.current.scale.set(s, s, 1);
      (ring2.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - c2) * p * 0.7);
    }
  });

  return (
    <group position={[0, -1.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ring1}>
        <ringGeometry args={[1.0, 1.05, 64]} />
        <meshBasicMaterial color="#F98121" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2}>
        <ringGeometry args={[1.0, 1.05, 64]} />
        <meshBasicMaterial color="#17B9CC" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   BLENDER SCULPTED CAT MODEL (Draco + WebP Optimized GLB)
   Normalized bounding box, interactive cursor gaze, subtle breathing,
   studio PBR finish switcher (Natural / Onyx Gallery / Brushed Gold).
============================================================================ */
function BlenderCatModel({
  finishTheme,
  purrStrength,
  onPet,
}: {
  finishTheme: CatFinishTheme;
  purrStrength: React.MutableRefObject<number>;
  onPet: () => void;
}) {
  const { scene } = useGLTF('/models/cat-hero.glb');
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { pointer } = useThree();

  // Clone scene & preserve original materials so user can toggle studio finishes cleanly
  const { clonedScene, originalMaterials, normalizedScale, offsetVec } = useMemo(() => {
    const clone = scene.clone(true);
    const origMats = new Map<string, THREE.Material | THREE.Material[]>();

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m) {
            m.side = THREE.DoubleSide;
            m.transparent = false;
            m.depthWrite = true;
            m.alphaTest = 0;
            m.needsUpdate = true;
          }
        });
        origMats.set(mesh.uuid, mesh.material);
      }
    });

    // Compute exact bounding box to center and sit cleanly on pedestal
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1.82;
    const scale = targetSize / maxDim;

    // Position so bottom of feet rests at y = -0.98
    const offset = new THREE.Vector3(
      -center.x * scale,
      -box.min.y * scale - 0.98,
      -center.z * scale
    );

    return {
      clonedScene: clone,
      originalMaterials: origMats,
      normalizedScale: scale,
      offsetVec: offset,
    };
  }, [scene]);

  // Apply chosen studio finish (Natural Blender PBR / Gallery Onyx / Warm Gold)
  const onyxMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#171C24',
        roughness: 0.22,
        metalness: 0.35,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        side: THREE.DoubleSide,
      }),
    []
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#E59A4B',
        roughness: 0.24,
        metalness: 0.82,
        clearcoat: 0.6,
        clearcoatRoughness: 0.2,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => {
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (finishTheme === 'onyx') {
          mesh.material = onyxMat;
        } else if (finishTheme === 'gold') {
          mesh.material = goldMat;
        } else {
          const orig = originalMaterials.get(mesh.uuid);
          if (orig) mesh.material = orig;
        }
      }
    });
  }, [clonedScene, finishTheme, onyxMat, goldMat, originalMaterials]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    purrStrength.current = THREE.MathUtils.lerp(purrStrength.current, 0, delta * 0.85);
    const purr = purrStrength.current;

    if (groupRef.current) {
      // Gentle living breathing + delighted purr lift
      const breath = Math.sin(t * 1.8) * 0.012;
      const purrVib = Math.sin(t * 34) * 0.005 * purr;
      const hoverScale = hovered ? 1.02 : 1.0;

      groupRef.current.scale.set(
        hoverScale + breath + purrVib,
        hoverScale + breath * 1.2 + purr * 0.03,
        hoverScale + breath
      );

      // Subtle gaze towards cursor while keeping organic 3/4 portrait pose
      const targetRotY = -0.32 + THREE.MathUtils.clamp(pointer.x * 0.35, -0.4, 0.4);
      const targetRotX = THREE.MathUtils.clamp(-pointer.y * 0.14, -0.15, 0.15) - purr * 0.06;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 2.8
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        delta * 2.8
      );
      groupRef.current.position.y = purr * 0.1;
    }
  });

  return (
    <group
      ref={groupRef}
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
      <primitive
        object={clonedScene}
        scale={normalizedScale}
        position={[offsetVec.x, offsetVec.y, offsetVec.z]}
      />
    </group>
  );
}

useGLTF.preload('/models/cat-hero.glb');

/* ============================================================================
   SUBTLE LOADING FALLBACK WHILE 857KB DRACO GLB DECODES
============================================================================ */
function CatLoadingPlaceholder() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 1.2;
    }
  });
  return (
    <mesh ref={meshRef} position={[0, 0.1, 0]}>
      <octahedronGeometry args={[0.55, 2]} />
      <meshStandardMaterial color="#F98121" wireframe emissive="#F98121" emissiveIntensity={0.6} />
    </mesh>
  );
}

/* ============================================================================
   MAIN EXPORTED HERO CANVAS (Blender GLB + 3-Point Studio Lighting + Bloom)
============================================================================ */
interface HeroCatSceneProps {
  finishTheme: CatFinishTheme;
  purrCount: number;
  onPet: () => void;
}

export const HeroCatScene: React.FC<HeroCatSceneProps> = ({
  finishTheme,
  purrCount,
  onPet,
}) => {
  const purrStrength = useRef(0);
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
        camera={{ position: [0, 0.35, 4.35], fov: 38 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={['#090C10']} />

        {/* Custom GLSL Volumetric Aura Background */}
        <AuraShaderBackdrop purrStrength={purrStrength} />

        {/* Cinematic 3-Point Studio Lighting (soft fill on paws & face) */}
        <ambientLight intensity={0.72} />
        <hemisphereLight args={['#FFF4E6', '#16202C', 0.65]} />
        {/* Warm Key Light */}
        <spotLight
          position={[4.2, 5.2, 5.2]}
          angle={0.45}
          penumbra={0.95}
          intensity={3.0}
          color="#FFEAD0"
          castShadow
        />
        {/* Front-Right Soft Fill Light (eliminates dark shadow on paws/legs) */}
        <pointLight position={[3.2, 1.2, 4.0]} intensity={2.6} color="#FFF1DF" />
        {/* Teal Rim Light outlining the cat's silhouette */}
        <pointLight position={[-1.8, 2.2, -1.8]} intensity={3.2} color="#17B9CC" />
        {/* Warm Orange Accent Bounce */}
        <pointLight position={[4.2, -0.1, 2.2]} intensity={1.8} color="#F98121" />

        {/* Procedural Studio Environment Map */}
        <Environment resolution={256}>
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#FFE0BA"
            scale={6}
            position={[3, 4, 3]}
            target={[1, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#17B9CC"
            scale={[6, 3, 1]}
            position={[-4, 2, -1]}
            target={[1, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.6}
            color="#FFFFFF"
            scale={4}
            position={[1, 5, 2]}
            target={[1, 0, 0]}
          />
        </Environment>

        {/* Cat Pedestal Stage — cleanly framed on the right side with breathing room from title */}
        <group position={[1.38, -0.02, 0]}>
          <Suspense fallback={<CatLoadingPlaceholder />}>
            <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.08}>
              <BlenderCatModel
                finishTheme={finishTheme}
                purrStrength={purrStrength}
                onPet={() => {
                  purrStrength.current = 1.0;
                  onPet();
                }}
              />
            </Float>
          </Suspense>

          <PurrFloorRings purrStrength={purrStrength} />

          {/* Minimalist Gallery Pedestal (no intrusive rings crossing the face!) */}
          <mesh position={[0, -1.08, 0]} receiveShadow>
            <cylinderGeometry args={[1.18, 1.32, 0.14, 64]} />
            <meshStandardMaterial color="#111720" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, -1.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.09, 1.15, 64]} />
            <meshStandardMaterial
              color="#F98121"
              emissive="#F98121"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -1.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.24, 1.265, 64]} />
            <meshStandardMaterial
              color="#17B9CC"
              emissive="#17B9CC"
              emissiveIntensity={1.2}
              toneMapped={false}
            />
          </mesh>

          <ContactShadows
            position={[0, -1.0, 0]}
            opacity={0.75}
            scale={4.5}
            blur={2.2}
            far={2.6}
            color="#000000"
          />

          {/* Reflective Obsidian Gallery Floor */}
          <mesh position={[0, -1.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[20, 20]} />
            <MeshReflectorMaterial
              blur={[320, 100]}
              resolution={512}
              mixBlur={1}
              mixStrength={24}
              roughness={0.68}
              depthScale={1}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#0A0F16"
              metalness={0.5}
              mirror={0.32}
            />
          </mesh>
        </group>

        {/* Subtle Ambient Dust Motes */}
        <Sparkles count={55} scale={[7, 4.2, 4]} size={1.9} speed={0.25} color="#FFA252" opacity={0.55} />
        <Sparkles count={35} scale={[7, 4.2, 4]} size={1.6} speed={0.2} color="#17B9CC" opacity={0.48} />

        {/* Subtle Interactive Orbit limited so hero stays well-composed */}
        <OrbitControls
          target={[1.38, -0.06, 0]}
          enableZoom={false}
          enablePan={false}
          maxPolarAngle={Math.PI / 1.95}
          minPolarAngle={Math.PI / 2.8}
          maxAzimuthAngle={Math.PI / 3}
          minAzimuthAngle={-Math.PI / 3}
          rotateSpeed={0.55}
        />
      </Canvas>
    </div>
  );
};
