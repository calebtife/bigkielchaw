import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

function PackageMesh({ progress }: { progress: number }) {
  const ref = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const x = THREE.MathUtils.lerp(-1.1, 1.1, Math.min(1, Math.max(0, progress)));
    target.set(x, Math.sin(t * 2.2) * 0.1 + 0.15, 0);
    ref.current.position.lerp(target, 0.08);
    ref.current.rotation.y = t * 0.35;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.35}>
      <group ref={ref}>
        <mesh castShadow position={[0, 0.125, 0]}>
          <boxGeometry args={[0.38, 0.26, 0.22]} />
          <meshStandardMaterial color="#b90027" metalness={0.25} roughness={0.45} />
        </mesh>
        <mesh castShadow position={[0, 0.28, 0]}>
          <boxGeometry args={[0.42, 0.09, 0.26]} />
          <meshStandardMaterial color="#e31837" metalness={0.15} roughness={0.5} />
        </mesh>
      </group>
    </Float>
  );
}

export function OrderTrackingScene({ progress }: { progress: number }) {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    return (
      <div className="relative h-[280px] md:h-[400px] w-full rounded-xl overflow-hidden bg-muted">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBKF-2bVf0ZO7PgiXPhSz5jGJ9dAIiDP4E_Rlj4X2FwgO6IvdhY69UqaynA696oddt8HiTjvQCfUln0Lc5LbmJ6jfyGUt4FuqWGkPPN7t4Yih8Y4cihZN2sBn4iPfdQ9tQ6aThTWYVg_5Q9-jOdfD_IHv83j5P-U4R5ZVKzaPj_V90s7LF_zGhVmFlMNr9Fn6YfmvjW1xOtDg4hgrbTccjDJbEUi5MPMhE2khm526mM85NajniVZLqw5dbnVuFq3-zO5x7T7i3vFvA"
          alt=""
          className="h-full w-full object-cover opacity-70 grayscale"
        />
        <p className="absolute bottom-4 left-4 right-4 text-center text-xs text-muted-foreground bg-background/80 rounded-lg py-2">
          Reduced motion: static map preview
        </p>
      </div>
    );
  }

  return (
    <div className="h-[280px] md:h-[400px] w-full rounded-xl overflow-hidden bg-zinc-950 shadow-inner">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0.75, 3.4]} fov={48} />
        <color attach="background" args={['#0f1010']} />
        <ambientLight intensity={0.45} />
        <spotLight
          position={[3, 5, 2]}
          angle={0.35}
          penumbra={0.6}
          intensity={1.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial color="#1f2121" roughness={0.85} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
          <ringGeometry args={[0.4, 2.8, 48]} />
          <meshBasicMaterial color="#b90027" opacity={0.22} transparent />
        </mesh>
        <PackageMesh progress={progress} />
      </Canvas>
    </div>
  );
}
