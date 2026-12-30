import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

/** Breathing guide: `size` is the target scale, reached over `seconds`. */
export function Orb({ size, seconds }: { size: number; seconds: number }) {
  const orb = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const from = useRef({ size, at: 0, start: 1 });
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (from.current.size !== size) from.current = { size, at: t, start: orb.current?.scale.x ?? 1 };
    const p = THREE.MathUtils.smoothstep((t - from.current.at) / seconds, 0, 1);
    orb.current?.scale.setScalar(THREE.MathUtils.lerp(from.current.start, size, p));
    rings.current?.children.forEach((r, i) => r.rotation.set(t * 0.2 * (i + 1), t * 0.15, i));
  });
  return (
    <group>
      <group ref={orb}>
        <mesh><icosahedronGeometry args={[1, 4]} /><meshStandardMaterial color="#8FB8FF" roughness={0.25} /></mesh>
        <group ref={rings}>
          {['#B68BE0', '#62C68A', '#FFC53D'].map((c, i) => (
            <mesh key={c}><torusGeometry args={[1.3 + i * 0.18, 0.035, 12, 90]} /><meshStandardMaterial color={c} roughness={0.3} /></mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
