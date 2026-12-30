// The small island your MoodMate stands on. Its weather follows the mood.
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { MoodId } from '../moods';
import { Ball, Buddy, Look, Mat, Pill } from './Buddy';
import { Pet } from './Pet';

type V3 = [number, number, number];
const GROUND: Record<MoodId, [string, string]> = {
  great: ['#8EDB6B', '#D99A55'], good: ['#B9E86E', '#C98F5A'], okay: ['#8FD6A4', '#B98A66'],
  anxious: ['#9FD9C3', '#A9839A'], sad: ['#8CC7B4', '#8C86A8'], angry: ['#E3B36A', '#A65F4B'],
};

function Float({ position, amp = 0.08, speed = 1.2, children }: { position: V3; amp?: number; speed?: number; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (g.current) g.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + position[0]) * amp; });
  return <group ref={g} position={position}>{children}</group>;
}

const Cloud = ({ color = '#FFFFFF' }: { color?: string }) => (
  <group>
    {[[-0.34, 0, 0.26], [0, 0.12, 0.38], [0.36, 0.02, 0.29], [0.62, -0.05, 0.18]].map(([x, y, r]) => <Ball key={x} r={r} color={color} position={[x, y, 0]} />)}
    <Pill r={0.17} len={0.75} color={color} position={[0.08, -0.09, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);

const Flower = ({ position, petal }: { position: V3; petal: string }) => (
  <group position={position}>
    <Pill r={0.025} len={0.26} color="#3F9E5A" position={[0, 0.15, 0]} />
    <group position={[0, 0.34, 0]} rotation={[-0.25, 0, 0]}>
      {Array.from({ length: 6 }, (_, i) => <Ball key={i} r={0.075} color={petal} position={[Math.cos(i * 1.047) * 0.1, Math.sin(i * 1.047) * 0.1, 0]} scale={[1, 1, 0.45]} />)}
      <Ball r={0.065} color="#FFD23F" position={[0, 0, 0.03]} />
    </group>
  </group>
);

const Tree = ({ position, leaf }: { position: V3; leaf: string }) => (
  <group position={position}>
    <Pill r={0.11} len={0.7} color="#9B6A45" position={[0, 0.45, 0]} />
    <Ball r={0.45} color={leaf} position={[0, 1.2, 0]} />
    <Ball r={0.3} color={leaf} position={[-0.32, 0.98, 0.08]} />
    <Ball r={0.3} color={leaf} position={[0.33, 1.02, 0.05]} />
    {[[-0.2, 1.3, 0.38], [0.24, 1.1, 0.36], [-0.34, 0.94, 0.34]].map((p, i) => <Ball key={i} r={0.075} color="#FF6B6B" position={p as V3} />)}
  </group>
);

const Sun = () => {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (g.current) g.current.rotation.z += dt * 0.4; });
  return (
    <group ref={g}>
      <Ball r={0.34} color="#FFF1A8" />
      {Array.from({ length: 10 }, (_, i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI) / 5]}><Pill r={0.045} len={0.13} color="#FFFFFF" position={[0, 0.55, 0]} /></group>
      ))}
    </group>
  );
};

function Rain() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    g.current?.children.forEach((drop, i) => { drop.position.y = -0.25 - ((clock.elapsedTime * 0.9 + i * 0.29) % 1) * 1.3; });
  });
  return <group ref={g}>{[-0.35, -0.1, 0.15, 0.4, 0.6].map((x) => <group key={x} position={[x, -0.4, 0]}><Ball r={0.06} color="#4FA8F5" scale={[0.7, 1.5, 0.7]} /></group>)}</group>;
}

const Bolt = ({ position }: { position: V3 }) => (
  <group position={position}>
    <Pill r={0.055} len={0.32} color="#FFD23F" position={[0.05, 0, 0]} rotation={[0, 0, -0.55]} />
    <Pill r={0.055} len={0.32} color="#FFD23F" position={[-0.01, -0.3, 0]} rotation={[0, 0, -0.55]} />
    <Pill r={0.05} len={0.24} color="#FFD23F" position={[0.02, -0.15, 0]} rotation={[0, 0, 1.25]} />
  </group>
);

function Sky({ mood }: { mood: MoodId }) {
  if (mood === 'sad') return <Float position={[-1.95, 2.55, -0.6]}><Cloud color="#D5DDF2" /><Rain /></Float>;
  if (mood === 'angry') {
    return <Float position={[-1.95, 2.5, -0.6]} speed={3}><Cloud color="#8E7C93" /><Bolt position={[0.05, -0.45, 0.1]} /></Float>;
  }
  if (mood === 'great') return <><Float position={[-1.95, 2.55, -0.8]}><Sun /></Float><Float position={[1.8, 2.3, -1]}><group scale={0.6}><Cloud /></group></Float></>;
  return (
    <>
      <Float position={[-1.95, 2.45, -0.8]}><group scale={0.75}><Cloud /></group></Float>
      <Float position={[1.75, mood === 'anxious' ? 2.6 : 2.1, -1]} speed={mood === 'anxious' ? 4 : 1}><group scale={0.55}><Cloud /></group></Float>
    </>
  );
}

function Island({ mood }: { mood: MoodId }) {
  const [grass, soil] = GROUND[mood];
  const bright = mood === 'great' || mood === 'good';
  const petals = bright ? ['#FF7AA2', '#FFFFFF', '#B794F6'] : ['#C9D4F5', '#E9E4F5', '#B9C6E8'];
  return (
    <group position={[0, -1.56, 0]}>
      <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[2.3, 2.2, 0.2, 48]} /><Mat color={grass} rough={0.9} /></mesh>
      <mesh position={[0, -0.36, 0]}><cylinderGeometry args={[2.15, 1.7, 0.34, 48]} /><Mat color={soil} rough={0.9} /></mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]}>
        <circleGeometry args={[0.85, 40]} /><meshBasicMaterial color="#20143A" transparent opacity={0.16} />
      </mesh>
      <Tree position={[-1.7, 0, -0.7]} leaf={mood === 'angry' ? '#E58A4E' : mood === 'sad' ? '#6FAF9C' : '#4FBF6B'} />
      <Flower position={[-1.35, 0, 0.9]} petal={petals[0]} />
      <Flower position={[-1.82, 0, 0.45]} petal={petals[1]} />
      <Flower position={[1.95, 0, 0.1]} petal={petals[2]} />
      {[[1.6, 0.1, -1.1, 0.3], [1.95, 0.05, -0.75, 0.2], [-0.8, 0.02, -1.7, 0.24]].map(([x, y, z, r], i) => <Ball key={i} r={r} color="#5CC777" position={[x, y, z]} scale={[1.15, 0.85, 1]} />)}
      {[[0.85, 0.04, 1.6, 0.13], [-0.7, 0.03, 1.75, 0.09]].map(([x, y, z, r], i) => <Ball key={i} r={r} color="#EDE7DA" position={[x, y, z]} scale={[1.2, 0.7, 1]} />)}
    </group>
  );
}

/** Character, pet and island together. */
export function World({ mood, look }: { mood: MoodId; look: Look }) {
  return (
    <>
      <Island mood={mood} />
      <Sky mood={mood} />
      <Buddy mood={mood} look={look} />
      <group position={[1.35, -1.56, 0.5]} rotation={[0, -0.3, 0]}><Pet kind={look.pet} mood={mood} /></group>
    </>
  );
}
