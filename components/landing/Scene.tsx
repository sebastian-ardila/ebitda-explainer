'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Line } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Escena 3D del hero (aislada para poder cambiar los assets fácilmente).
 *
 * Metáfora en 3 beats controlados por el scroll (progressRef 0→1):
 *  1. Celdas de Excel dispersas en caos.
 *  2. Se ensamblan en columnas (los drivers de la métrica).
 *  3. Una línea esmeralda asciende atravesándolas (el insight).
 *
 * Sin GLB: solo geometría primitiva (cubos instanciados + línea), por lo que
 * no hay descargas externas y el bundle queda contenido.
 */

export interface SceneProps {
  /** Progreso del scroll del hero (0..1), mutado desde GSAP ScrollTrigger. */
  progressRef: { current: number };
}

/** Serie de ejemplo (EBITDA mensual del dataset empaquetado), normalizada a alturas. */
const VALUES = [24, 23, 17, 27, 30, 24, 33, 30, 32, 35, 40, 40];
const COLS = VALUES.length;
const X_SPAN = 11; // ancho total de la "gráfica" en unidades de mundo
const CUBE = 0.46;
const GAP = 0.16;

function columnX(i: number): number {
  return -X_SPAN / 2 + (i / (COLS - 1)) * X_SPAN;
}

/** Alturas en nº de cubos (1..5) derivadas de la serie. */
const HEIGHTS = (() => {
  const min = Math.min(...VALUES);
  const max = Math.max(...VALUES);
  return VALUES.map((v) => 1 + Math.round(((v - min) / (max - min)) * 4));
})();

interface CubeSpec {
  chaos: THREE.Vector3;
  chaosRot: THREE.Euler;
  target: THREE.Vector3;
  delay: number; // desfase del ensamblaje por cubo (0..0.35)
  color: THREE.Color;
}

/** PRNG determinista para que el caos sea estable entre renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCubes(): CubeSpec[] {
  const rnd = mulberry32(20260612);
  const specs: CubeSpec[] = [];
  const emerald = new THREE.Color('#10b981');
  const teal = new THREE.Color('#0f766e');
  const stone = new THREE.Color('#d6d3d1');

  for (let i = 0; i < COLS; i++) {
    for (let level = 0; level < HEIGHTS[i]; level++) {
      const angle = rnd() * Math.PI * 2;
      const radius = 4 + rnd() * 6;
      specs.push({
        chaos: new THREE.Vector3(
          Math.cos(angle) * radius,
          1.5 + rnd() * 5,
          -2 - rnd() * 6,
        ),
        chaosRot: new THREE.Euler(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI),
        target: new THREE.Vector3(columnX(i), CUBE / 2 + level * (CUBE + GAP), 0),
        delay: rnd() * 0.35,
        // Los niveles altos tienden a esmeralda; los bajos, a piedra/teal.
        color: level >= HEIGHTS[i] - 1
          ? emerald.clone()
          : stone.clone().lerp(teal, 0.25 + (level / 5) * 0.5),
      });
    }
  }
  return specs;
}

/** Puntos de la línea de tendencia (tope de cada columna). */
function linePoints(): THREE.Vector3[] {
  return HEIGHTS.map(
    (h, i) => new THREE.Vector3(columnX(i), h * (CUBE + GAP) + 0.35, 0),
  );
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => THREE.MathUtils.smoothstep(clamp01(v), 0, 1);

function CubeField({ progressRef }: SceneProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const specs = useMemo(buildCubes, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const p = progressRef.current;
    specs.forEach((s, idx) => {
      // Cada cubo se ensambla con su propio desfase durante el primer ~55% del scroll.
      const t = smooth((p * 1.8 - s.delay) / 0.85);
      dummy.position.lerpVectors(s.chaos, s.target, t);
      dummy.rotation.set(
        s.chaosRot.x * (1 - t),
        s.chaosRot.y * (1 - t),
        s.chaosRot.z * (1 - t),
      );
      const wobble = 1 + Math.sin(idx * 1.7) * 0.04 * (1 - t);
      dummy.scale.setScalar(CUBE * wobble);
      dummy.updateMatrix();
      m.setMatrixAt(idx, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  // Colores estáticos por instancia.
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    specs.forEach((s, i) => m.setColorAt(i, s.color));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [specs]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, specs.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.4} metalness={0.05} />
    </instancedMesh>
  );
}

function TrendLine({ progressRef }: SceneProps) {
  const points = useMemo(linePoints, []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);
  const lineRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const p = progressRef.current;
    const reveal = smooth((p - 0.55) / 0.3);
    if (lineRef.current) {
      lineRef.current.visible = reveal > 0.01;
      lineRef.current.traverse((o) => {
        const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (mat) mat.opacity = reveal;
      });
    }
    if (glowRef.current) {
      const q = smooth((p - 0.6) / 0.35);
      glowRef.current.visible = q > 0.01 && q < 1;
      const pos = curve.getPoint(q);
      glowRef.current.position.copy(pos);
    }
  });

  return (
    <>
      <group ref={lineRef} visible={false}>
        <Line
          points={curve.getPoints(64)}
          color="#047857"
          lineWidth={3.5}
          transparent
          opacity={0}
        />
      </group>
      <mesh ref={glowRef} visible={false}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshBasicMaterial color="#34d399" />
      </mesh>
    </>
  );
}

/** Cámara que viaja por 3 keyframes según el progreso del scroll. */
const CAM_POS: [number, number, number][] = [
  [0, 2.4, 12.5],
  [5.2, 2.8, 8],
  [-0.4, 3.6, 9.5],
];
const CAM_TGT: [number, number, number][] = [
  [0, 1.6, 0],
  [1.2, 1.4, 0],
  [0, 1.8, 0],
];

function sampleKeyframes(frames: [number, number, number][], p: number, out: THREE.Vector3) {
  const t = clamp01(p) * (frames.length - 1);
  const i = Math.min(frames.length - 2, Math.floor(t));
  const f = smooth(t - i);
  out.fromArray(frames[i]);
  return out.lerp(new THREE.Vector3().fromArray(frames[i + 1]), f);
}

function CameraRig({ progressRef }: SceneProps) {
  const { camera } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tgt = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const p = progressRef.current;
    sampleKeyframes(CAM_POS, p, pos);
    sampleKeyframes(CAM_TGT, p, tgt);
    camera.position.lerp(pos, 0.08);
    camera.lookAt(tgt);
  });
  return null;
}

/**
 * Pausa el render loop cuando el hero sale del viewport (al hacer scroll a las
 * secciones inferiores) y lo reanuda al volver. Evita gastar GPU dibujando una
 * escena invisible — la mayor fuga de rendimiento de un canvas sticky.
 */
function VisibilityGate() {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const setFrameloop = useThree((s) => s.setFrameloop);

  useEffect(() => {
    const el = gl.domElement;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFrameloop('always');
          invalidate();
        } else {
          setFrameloop('never');
        }
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [gl, invalidate, setFrameloop]);

  return null;
}

export default function Scene({ progressRef }: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 2.4, 12.5], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      performance={{ min: 0.5 }}
      className="!absolute inset-0"
      aria-hidden="true"
    >
      <fog attach="fog" args={['#fafaf9', 14, 26]} />
      <hemisphereLight args={['#ffffff', '#d1fae5', 0.95]} />
      <directionalLight position={[5, 9, 5]} intensity={1.2} />
      <directionalLight position={[-6, 3, -2]} intensity={0.35} color="#5eead4" />
      <pointLight position={[0, 4, 6]} intensity={0.4} color="#34d399" />

      <CubeField progressRef={progressRef} />
      <TrendLine progressRef={progressRef} />
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.26}
        scale={22}
        blur={2.4}
        far={5}
        resolution={256}
        frames={Infinity}
      />
      <CameraRig progressRef={progressRef} />
      <VisibilityGate />
    </Canvas>
  );
}
