import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
} from '@react-three/drei';
import * as THREE from 'three';
import { Model3DType } from '../../types';

/* ============================================================================
   1. BANANA YEOWWW! 3D MODEL (Curved Organic Catnip Banana)
============================================================================ */
function BananaYeowwwModel() {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, -0.25, 0),
      new THREE.Vector3(-0.55, -0.52, 0.08),
      new THREE.Vector3(0.05, -0.45, 0.1),
      new THREE.Vector3(0.68, -0.05, 0.05),
      new THREE.Vector3(1.12, 0.62, -0.04),
    ]);
    const tube = new THREE.TubeGeometry(curve, 64, 0.29, 24, false);
    // Taper ends smoothly like a real banana
    const pos = tube.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const segIdx = Math.floor(i / 25);
      const t = segIdx / 64;
      const center = curve.getPoint(Math.min(1, Math.max(0, t)));
      v.fromBufferAttribute(pos, i).sub(center);
      const taper = Math.sin(Math.pow(t, 0.85) * Math.PI);
      const scale = 0.22 + 0.88 * Math.pow(Math.max(0.05, taper), 0.65);
      v.multiplyScalar(scale).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    tube.computeVertexNormals();
    return tube;
  }, []);

  return (
    <group rotation={[0.15, -0.3, 0.1]} scale={1.12}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color="#F6C90E" roughness={0.62} metalness={0.05} />
      </mesh>
      {/* Banana tips */}
      <mesh position={[-1.18, -0.22, 0]} rotation={[0, 0, 0.75]}>
        <cylinderGeometry args={[0.04, 0.075, 0.16, 16]} />
        <meshStandardMaterial color="#4A3720" roughness={0.85} />
      </mesh>
      <mesh position={[1.16, 0.68, -0.05]} rotation={[0, 0, -0.55]}>
        <cylinderGeometry args={[0.045, 0.08, 0.18, 16]} />
        <meshStandardMaterial color="#3B2B17" roughness={0.85} />
      </mesh>
      {/* Floating Catnip Aroma Halo */}
      <mesh rotation={[Math.PI / 2, 0.2, 0]} position={[0, 0.05, 0]}>
        <torusGeometry args={[1.38, 0.012, 16, 80]} />
        <meshBasicMaterial color="#7AE582" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   2. TIKI CAT® GOURMET CAN 3D MODEL
============================================================================ */
function GourmetCanModel({ accentColor }: { accentColor: string }) {
  return (
    <group position={[0, -0.05, 0]} rotation={[0.18, 0.4, 0]}>
      {/* Main metallic can body */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 0.92, 0.78, 64]} />
        <meshPhysicalMaterial
          color={accentColor}
          roughness={0.22}
          metalness={0.45}
          clearcoat={0.8}
        />
      </mesh>
      {/* Decorative gourmet gold band */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.932, 0.932, 0.26, 64]} />
        <meshStandardMaterial color="#0D1622" roughness={0.3} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.935, 0.935, 0.035, 64]} />
        <meshStandardMaterial color="#F98121" roughness={0.2} metalness={0.85} />
      </mesh>
      <mesh position={[0, -0.13, 0]}>
        <cylinderGeometry args={[0.935, 0.935, 0.035, 64]} />
        <meshStandardMaterial color="#F98121" roughness={0.2} metalness={0.85} />
      </mesh>
      {/* Top & bottom aluminum rims */}
      <mesh position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.91, 0.038, 16, 64]} />
        <meshStandardMaterial color="#DCE4EC" metalness={0.92} roughness={0.14} />
      </mesh>
      <mesh position={[0, -0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.91, 0.038, 16, 64]} />
        <meshStandardMaterial color="#DCE4EC" metalness={0.92} roughness={0.14} />
      </mesh>
      {/* Top lid */}
      <mesh position={[0, 0.385, 0]}>
        <cylinderGeometry args={[0.88, 0.88, 0.03, 64]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Pull-tab ring */}
      <mesh position={[0.25, 0.43, 0.12]} rotation={[Math.PI / 2, 0, 0.3]}>
        <torusGeometry args={[0.16, 0.024, 12, 32]} />
        <meshStandardMaterial color="#F1F5F9" metalness={0.95} roughness={0.1} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   3. ARRANHADOR POSTE SISAL 104CM 3D MODEL
============================================================================ */
function ScratcherPostModel() {
  const toyRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (toyRef.current) {
      toyRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2.4) * 0.24;
    }
  });

  return (
    <group position={[0, -0.25, 0]} scale={0.92}>
      {/* Plush round base */}
      <mesh position={[0, -0.95, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 0.98, 0.18, 48]} />
        <meshStandardMaterial color="#5C4033" roughness={0.88} />
      </mesh>
      {/* Sisal rope wrapped post (segmented rings for tactile sisal look) */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 1.98, 32]} />
        <meshStandardMaterial color="#D4B07B" roughness={0.95} />
      </mesh>
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={i} position={[0, -0.8 + i * 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.192, 0.022, 8, 28]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#C9A16B' : '#DEC092'} roughness={0.95} />
        </mesh>
      ))}
      {/* Top plush platform */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.14, 36]} />
        <meshStandardMaterial color="#5C4033" roughness={0.88} />
      </mesh>
      {/* Hanging pom-pom toy */}
      <group ref={toyRef} position={[0.36, 1.06, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.56, 8]} />
          <meshStandardMaterial color="#D4B07B" />
        </mesh>
        <mesh position={[0, -0.58, 0]} castShadow>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color="#F98121" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
   4. FONTE AQUA PORCELAIN 3D MODEL (Animated Water Stream & Ripples)
============================================================================ */
function FountainModel() {
  const rippleRef = useRef<THREE.Mesh>(null);
  const dropRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (rippleRef.current) {
      const s = 0.65 + ((t * 0.7) % 1) * 0.55;
      rippleRef.current.scale.set(s, s, 1);
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - ((t * 0.7) % 1)) * 0.65;
    }
    if (dropRef.current) {
      dropRef.current.position.y = 0.62 + Math.sin(t * 6) * 0.04;
    }
  });

  return (
    <group position={[0, -0.22, 0]}>
      {/* Outer Porcelain Bowl */}
      <mesh position={[0, -0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 0.86, 0.62, 64]} />
        <meshPhysicalMaterial color="#F8FAFC" roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      {/* Teal porcelain rim accent */}
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.03, 0.032, 16, 64]} />
        <meshPhysicalMaterial color="#0899AA" roughness={0.1} clearcoat={1} />
      </mesh>
      {/* Water surface */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.98, 64]} />
        <meshPhysicalMaterial
          color="#17B9CC"
          roughness={0.05}
          transmission={0.6}
          opacity={0.85}
          transparent
        />
      </mesh>
      {/* Animated ripple */}
      <mesh ref={rippleRef} position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.57, 48]} />
        <meshBasicMaterial color="#A5F3FC" transparent opacity={0.5} />
      </mesh>
      {/* Central porcelain dome spout */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <sphereGeometry args={[0.42, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.06} clearcoat={1} />
      </mesh>
      {/* Animated translucent water arch */}
      <mesh ref={dropRef} position={[0, 0.62, 0]}>
        <sphereGeometry args={[0.11, 24, 24]} />
        <meshPhysicalMaterial color="#67E8F9" roughness={0.04} metalness={0.1} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.045, 0.14, 0.45, 24]} />
        <meshPhysicalMaterial color="#22D3EE" roughness={0.05} transparent opacity={0.68} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   5. BIOEFITECH SPRAY BOTTLE 3D MODEL
============================================================================ */
function SprayBottleModel({ accentColor }: { accentColor: string }) {
  return (
    <group position={[0, -0.15, 0]} rotation={[0, -0.35, 0]}>
      {/* Bottle Body */}
      <mesh position={[0, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.44, 0.48, 1.38, 48]} />
        <meshPhysicalMaterial color="#F4F7FA" roughness={0.22} clearcoat={0.75} />
      </mesh>
      {/* Label wrap */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.468, 0.485, 0.84, 48]} />
        <meshStandardMaterial color={accentColor} roughness={0.32} metalness={0.15} />
      </mesh>
      {/* Bottle Neck */}
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.16, 0.34, 0.35, 32]} />
        <meshPhysicalMaterial color="#F4F7FA" roughness={0.2} clearcoat={0.7} />
      </mesh>
      {/* Spray Head Collar */}
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.16, 32]} />
        <meshStandardMaterial color="#0899AA" roughness={0.3} />
      </mesh>
      {/* Nozzle Housing */}
      <mesh position={[0.08, 1.02, 0]} castShadow>
        <boxGeometry args={[0.56, 0.2, 0.24]} />
        <meshStandardMaterial color="#0F172A" roughness={0.35} />
      </mesh>
      {/* Nozzle Tip */}
      <mesh position={[0.39, 1.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 16]} />
        <meshStandardMaterial color="#F98121" roughness={0.25} />
      </mesh>
      {/* Trigger */}
      <mesh position={[0.24, 0.82, 0]} rotation={[0, 0, -0.38]}>
        <boxGeometry args={[0.07, 0.32, 0.14]} />
        <meshStandardMaterial color="#F98121" roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   6. FUNCTIONAL POUCH / CREAMY SACHET 3D MODEL (Wanpy / GimCat / QChefs)
============================================================================ */
function FunctionalPouchModel({ accentColor }: { accentColor: string }) {
  return (
    <group rotation={[0.08, 0.3, -0.06]}>
      {/* Main metallic stand-up pouch */}
      <mesh scale={[1, 1.45, 0.34]} castShadow>
        <boxGeometry args={[1.18, 1.08, 0.68]} />
        <meshPhysicalMaterial
          color={accentColor}
          roughness={0.24}
          metalness={0.38}
          clearcoat={0.85}
        />
      </mesh>
      {/* Front editorial panel */}
      <mesh position={[0, 0.04, 0.125]}>
        <boxGeometry args={[0.92, 1.12, 0.02]} />
        <meshStandardMaterial color="#FFFDF9" roughness={0.35} />
      </mesh>
      {/* Accent stripe */}
      <mesh position={[0, 0.38, 0.14]}>
        <boxGeometry args={[0.92, 0.22, 0.02]} />
        <meshStandardMaterial color="#0899AA" roughness={0.25} metalness={0.2} />
      </mesh>
      {/* Top crimped seal */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[1.2, 0.14, 0.05]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Bottom seal */}
      <mesh position={[0, -0.83, 0]}>
        <boxGeometry args={[1.2, 0.12, 0.18]} />
        <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   7. NINA OTTOSSON COGNITIVE PUZZLE BOARD 3D MODEL
============================================================================ */
function PuzzleBoardModel() {
  const slider1 = useRef<THREE.Mesh>(null);
  const slider2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (slider1.current) slider1.current.position.x = -0.35 + Math.sin(t * 1.6) * 0.24;
    if (slider2.current) slider2.current.position.z = 0.22 + Math.cos(t * 1.4) * 0.18;
  });

  return (
    <group rotation={[0.42, -0.35, 0]} position={[0, -0.1, 0]}>
      {/* Leaf-shaped puzzle tray base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.22, 1.45]} />
        <meshPhysicalMaterial color="#3AA655" roughness={0.32} clearcoat={0.55} />
      </mesh>
      {/* Recessed treat wells */}
      {[-0.6, 0, 0.6].map((x, idx) => (
        <mesh key={idx} position={[x, 0.11, -0.32]}>
          <cylinderGeometry args={[0.2, 0.18, 0.04, 24]} />
          <meshStandardMaterial color="#1F6E35" roughness={0.6} />
        </mesh>
      ))}
      {/* Sliding ladybug domes */}
      <mesh ref={slider1} position={[-0.35, 0.2, -0.25]} castShadow>
        <sphereGeometry args={[0.21, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#E63946" roughness={0.2} clearcoat={0.9} />
      </mesh>
      <mesh ref={slider2} position={[0.45, 0.2, 0.22]} castShadow>
        <sphereGeometry args={[0.21, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#F98121" roughness={0.2} clearcoat={0.9} />
      </mesh>
      {/* Yellow leaf flip covers */}
      <mesh position={[-0.58, 0.15, 0.34]} rotation={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.08, 6]} />
        <meshStandardMaterial color="#F6C90E" roughness={0.25} />
      </mesh>
      <mesh position={[0.02, 0.15, 0.32]} rotation={[0, -0.18, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.08, 6]} />
        <meshStandardMaterial color="#0899AA" roughness={0.25} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   8. CAT'S BEST / STEFANPLAST MODERN LITTER BOX 3D MODEL
============================================================================ */
function LitterBoxModel({ accentColor }: { accentColor: string }) {
  return (
    <group position={[0, -0.18, 0]} rotation={[0.12, -0.45, 0]}>
      {/* Bottom pan */}
      <mesh position={[0, -0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.52, 1.28]} />
        <meshPhysicalMaterial color={accentColor} roughness={0.28} clearcoat={0.6} />
      </mesh>
      {/* Rounded hooded top */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[1.62, 0.56, 1.24]} />
        <meshPhysicalMaterial color="#F1F5F9" roughness={0.2} clearcoat={0.85} />
      </mesh>
      {/* Translucent swing door */}
      <mesh position={[0, 0.06, 0.635]}>
        <boxGeometry args={[0.68, 0.64, 0.04]} />
        <meshPhysicalMaterial color="#CBD5E1" roughness={0.1} transmission={0.5} transparent opacity={0.75} />
      </mesh>
      {/* Carbon odor filter grille on top */}
      <mesh position={[0, 0.515, -0.15]}>
        <boxGeometry args={[0.56, 0.05, 0.32]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>
      {/* Handle */}
      <mesh position={[0, 0.56, 0.2]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.14, 0.028, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#F98121" roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ============================================================================
   9. LITTERWATCH APP + HOME WI-FI CAMERA 3D MODEL (Tapo/Intelbras + App + ROI)
============================================================================ */
function LitterWatchKitModel({ accentColor }: { accentColor: string }) {
  const camHeadRef = useRef<THREE.Group>(null);
  const roiFrameRef = useRef<THREE.Group>(null);
  const wifiArc1Ref = useRef<THREE.Mesh>(null);
  const wifiArc2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (camHeadRef.current) {
      camHeadRef.current.rotation.y = Math.sin(t * 0.9) * 0.18;
    }
    if (roiFrameRef.current) {
      roiFrameRef.current.position.y = -0.02 + Math.sin(t * 2.2) * 0.05;
    }
    if (wifiArc1Ref.current) {
      const m = wifiArc1Ref.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.25 + Math.abs(Math.sin(t * 2.4)) * 0.6;
    }
    if (wifiArc2Ref.current) {
      const m = wifiArc2Ref.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.25 + Math.abs(Math.sin(t * 2.4 - 0.8)) * 0.6;
    }
  });

  return (
    <group position={[0, -0.18, 0]} rotation={[0.14, -0.42, 0]} scale={0.96}>
      {/* Modern Open Litter Box with Cat's Best Bed */}
      <group position={[-0.25, -0.35, 0.12]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.62, 0.44, 1.22]} />
          <meshPhysicalMaterial color="#334155" roughness={0.32} clearcoat={0.55} />
        </mesh>
        {/* Inner Cat's Best organic litter */}
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[1.48, 0.14, 1.08]} />
          <meshStandardMaterial color="#C8AE86" roughness={0.95} />
        </mesh>
        {/* Illuminated Interactive ROI Box Frame (YOLO + Supervision) */}
        <group ref={roiFrameRef} position={[0, 0.26, 0]}>
          <mesh position={[0, 0.08, 0.56]}>
            <boxGeometry args={[1.56, 0.024, 0.024]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          <mesh position={[0, 0.08, -0.56]}>
            <boxGeometry args={[1.56, 0.024, 0.024]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          <mesh position={[-0.78, 0.08, 0]}>
            <boxGeometry args={[0.024, 0.024, 1.12]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          <mesh position={[0.78, 0.08, 0]}>
            <boxGeometry args={[0.024, 0.024, 1.12]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          {/* Translucent ROI zone fill */}
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.52, 1.08]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.14} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      {/* Compact Home Wi-Fi Dome Camera (TP-Link Tapo / Intelbras style) */}
      <group position={[0.88, 0.44, -0.35]} rotation={[0.25, -0.78, 0]}>
        {/* White sleek shelf pedestal */}
        <mesh position={[0, -0.34, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, 0.14, 36]} />
          <meshPhysicalMaterial color="#F8FAFC" roughness={0.18} clearcoat={0.85} />
        </mesh>
        {/* Neck stem */}
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 0.22, 32]} />
          <meshPhysicalMaterial color="#E2E8F0" roughness={0.22} clearcoat={0.7} />
        </mesh>
        {/* Pan-Tilt Camera Sphere Head */}
        <group ref={camHeadRef} position={[0, 0.08, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.34, 36, 36]} />
            <meshPhysicalMaterial color="#FFFFFF" roughness={0.14} clearcoat={0.95} />
          </mesh>
          {/* Dark optical visor */}
          <mesh position={[0, 0.02, 0.27]}>
            <cylinderGeometry args={[0.19, 0.19, 0.1, 32]} />
            <meshPhysicalMaterial color="#090C10" roughness={0.1} metalness={0.5} clearcoat={1} />
          </mesh>
          {/* Lens eye */}
          <mesh position={[0, 0.02, 0.325]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.02, 32]} />
            <meshPhysicalMaterial color="#17B9CC" roughness={0.05} metalness={0.3} clearcoat={1} />
          </mesh>
          {/* Status LED */}
          <mesh position={[0.11, 0.14, 0.29]}>
            <sphereGeometry args={[0.022, 16, 16]} />
            <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={2.2} />
          </mesh>
        </group>

        {/* Subtle RTSP Vision Cone */}
        <mesh position={[0, -0.38, 0.85]} rotation={[-1.08, 0, 0]}>
          <coneGeometry args={[0.62, 1.5, 32, 1, true]} />
          <meshBasicMaterial color="#17B9CC" transparent opacity={0.12} side={THREE.DoubleSide} />
        </mesh>

        {/* Pulsing Wi-Fi Waves */}
        <mesh ref={wifiArc1Ref} position={[0, 0.56, 0]} rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[0.24, 0.015, 10, 24, Math.PI / 2]} />
          <meshBasicMaterial color="#F98121" transparent opacity={0.7} />
        </mesh>
        <mesh ref={wifiArc2Ref} position={[0, 0.64, 0]} rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[0.38, 0.015, 10, 24, Math.PI / 2]} />
          <meshBasicMaterial color="#17B9CC" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Floating Smartphone Running LitterWatch App */}
      <group position={[-1.08, 0.42, -0.25]} rotation={[0.08, 0.45, -0.06]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 1.06, 0.06]} />
          <meshPhysicalMaterial color="#0F172A" roughness={0.2} metalness={0.75} clearcoat={0.9} />
        </mesh>
        {/* App Screen */}
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[0.48, 0.96]} />
          <meshStandardMaterial color="#090C10" emissive="#0E2433" emissiveIntensity={0.9} />
        </mesh>
        {/* App Header Bar */}
        <mesh position={[0, 0.34, 0.035]}>
          <planeGeometry args={[0.4, 0.12]} />
          <meshBasicMaterial color="#F98121" />
        </mesh>
        {/* Mini Live Bar Chart on Phone */}
        {[-0.12, -0.04, 0.04, 0.12].map((x, idx) => (
          <mesh key={idx} position={[x, -0.14 + idx * 0.035, 0.035]}>
            <planeGeometry args={[0.05, 0.14 + idx * 0.07]} />
            <meshBasicMaterial color={idx === 3 ? '#F98121' : '#17B9CC'} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ActiveProductMesh({ type, accentColor }: { type: Model3DType; accentColor: string }) {
  switch (type) {
    case 'banana':
      return <BananaYeowwwModel />;
    case 'can':
      return <GourmetCanModel accentColor={accentColor} />;
    case 'scratcher':
      return <ScratcherPostModel />;
    case 'fountain':
      return <FountainModel />;
    case 'spray':
      return <SprayBottleModel accentColor={accentColor} />;
    case 'pouch':
      return <FunctionalPouchModel accentColor={accentColor} />;
    case 'puzzle':
      return <PuzzleBoardModel />;
    case 'litter':
      return <LitterBoxModel accentColor={accentColor} />;
    case 'litterwatch':
      return <LitterWatchKitModel accentColor={accentColor} />;
  }
}

interface ProductShowroom3DProps {
  modelType: Model3DType;
  accentColor: string;
}

export const ProductShowroom3D: React.FC<ProductShowroom3DProps> = ({
  modelType,
  accentColor,
}) => {
  return (
    <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.75, 4.15], fov: 38 }}>
        <color attach="background" args={['#0D121A']} />

        <ambientLight intensity={0.55} />
        <spotLight position={[4, 6, 5]} angle={0.45} penumbra={0.8} intensity={2.5} castShadow />
        <pointLight position={[-4, 2, 3]} intensity={1.8} color={accentColor} />
        <pointLight position={[3, -1, -2]} intensity={1.2} color="#17B9CC" />

        <Environment resolution={256}>
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#FFFFFF"
            scale={5}
            position={[2, 4, 3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color={accentColor}
            scale={[5, 3, 1]}
            position={[-4, 1, 2]}
            target={[0, 0, 0]}
          />
        </Environment>

        <Float speed={1.9} rotationIntensity={0.22} floatIntensity={0.32}>
          <ActiveProductMesh type={modelType} accentColor={accentColor} />
        </Float>

        {/* Illuminated Showroom Turntable */}
        <mesh position={[0, -1.28, 0]} receiveShadow>
          <cylinderGeometry args={[1.55, 1.7, 0.14, 64]} />
          <meshStandardMaterial color="#141C27" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.45, 1.52, 64]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.9} />
        </mesh>

        <ContactShadows position={[0, -1.2, 0]} opacity={0.75} scale={4.6} blur={2} far={2.8} />
        <Sparkles count={40} scale={[5, 3.5, 4]} size={1.9} speed={0.3} color={accentColor} opacity={0.55} />

        <OrbitControls
          enableZoom={true}
          minDistance={2.6}
          maxDistance={6.2}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1.6}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 1.9}
        />
      </Canvas>
    </div>
  );
};
