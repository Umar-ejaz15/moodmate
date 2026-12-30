// The little friend that sits beside your MoodMate.
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { MoodId } from '../moods';
import { Ball, Look, Mat, Pill } from './Buddy';

const DARK = '#2A1620';

export function Pet({ kind, mood }: { kind: Look['pet']; mood: MoodId }) {
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const happy = mood === 'great' || mood === 'good';
    if (head.current) head.current.rotation.z = Math.sin(t * 1.4) * 0.08 + (mood === 'sad' ? 0.22 : 0);
    if (tail.current) tail.current.rotation.z = Math.sin(t * (happy ? 6 : 2)) * 0.3;
  });
  if (kind === 'none') return null;
  const cat = kind === 'cat';
  const fur = cat ? '#FFB155' : '#FFF8F2';
  const belly = cat ? '#FFF3DC' : '#FFE3EA';
  const blink = mood === 'great';

  return (
    <group>
      <Ball r={0.42} color={fur} position={[0, 0.4, 0]} scale={[1, 1.05, 0.95]} />
      <Ball r={0.27} color={belly} position={[0, 0.36, 0.22]} scale={[0.9, 1.1, 0.8]} />
      {[-0.17, 0.17].map((x) => <Ball key={x} r={0.13} color={belly} position={[x, 0.08, 0.34]} scale={[1, 0.7, 1.2]} />)}
      <group ref={tail} position={[0.28, 0.2, -0.25]}>
        {cat ? (
          <>
            <Pill r={0.09} len={0.45} color={fur} position={[0.25, 0.14, 0]} rotation={[0, 0, -1.0]} />
            <Ball r={0.11} color={belly} position={[0.47, 0.3, 0]} />
          </>
        ) : (
          <Ball r={0.17} color="#FFFFFF" position={[0.12, 0.08, 0]} />
        )}
      </group>
      <group ref={head} position={[0, 1.04, 0.06]}>
        <Ball r={0.42} color={fur} scale={[1.12, 0.95, 1]} />
        {[-1, 1].map((side) =>
          cat ? (
            <group key={side} position={[side * 0.3, 0.34, 0]} rotation={[0, 0, side * -0.35]}>
              <mesh><coneGeometry args={[0.17, 0.3, 24]} /><Mat color={fur} /></mesh>
              <mesh position={[0, -0.02, 0.07]}><coneGeometry args={[0.09, 0.18, 24]} /><Mat color="#FF9DB0" /></mesh>
            </group>
          ) : (
            <group key={side} position={[side * 0.2, 0.62, 0]} rotation={[0, 0, side * (mood === 'sad' ? -0.9 : -0.18)]}>
              <Pill r={0.12} len={0.42} color={fur} scale={[1, 1, 0.6]} />
              <Pill r={0.06} len={0.34} color="#FFB3C4" position={[0, 0, 0.07]} scale={[1, 1, 0.4]} />
            </group>
          ),
        )}
        {[-0.17, 0.17].map((x) => (
          <group key={x} position={[x, 0.03, 0.39]}>
            {blink ? (
              <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.018, 8, 20, Math.PI]} /><Mat color={DARK} /></mesh>
            ) : (
              <>
                <Ball r={0.072} color={DARK} scale={[0.95, 1.15, 0.6]} rough={0.15} />
                <Ball r={0.024} color="#FFFFFF" position={[0.022, 0.03, 0.045]} />
              </>
            )}
          </group>
        ))}
        <Ball r={0.038} color="#FF6F91" position={[0, -0.09, 0.43]} scale={[1.2, 0.8, 0.8]} />
        {[-0.055, 0.055].map((x) => (
          <mesh key={x} position={[x, -0.125, 0.41]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.052, 0.012, 8, 20, Math.PI]} /><Mat color={DARK} /></mesh>
        ))}
        {[-0.28, 0.28].map((x) => <Ball key={x} r={0.08} color="#FF9DB0" position={[x, -0.09, 0.33]} scale={[1.2, 0.7, 0.4]} />)}
      </group>
    </group>
  );
}
