// 3D graphs: a week of bars, a month of blocks and a ring of mood shares.
import { RoundedBox } from '@react-three/drei/core/RoundedBox';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MoodId, moodOf } from '../moods';
import type { Day } from '../stats';

const EMPTY = '#D9D5E8';

function Grow({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const g = useRef<THREE.Group>(null);
  const age = useRef(0);
  useFrame((_, dt) => {
    age.current += Math.min(dt, 0.05);
    const t = THREE.MathUtils.clamp((age.current - delay) * 2.2, 0, 1);
    g.current?.scale.set(1, Math.max(0.001, 1 - Math.pow(1 - t, 3)), 1);
  });
  return <group ref={g} scale={[1, 0.001, 1]}>{children}</group>;
}

function Block({ w, h, d, color, position }: { w: number; h: number; d: number; color: string; position: [number, number, number] }) {
  return (
    <RoundedBox args={[w, h, d]} radius={Math.min(w, h, d) * 0.22} smoothness={3} position={position}>
      <meshStandardMaterial color={color} roughness={0.4} />
    </RoundedBox>
  );
}

export function WeekBars({ days }: { days: Day[] }) {
  // Spread the bars to the screen width so each one sits above its day label.
  const width = useThree((s) => s.viewport.width);
  const step = width / 7;
  const w = step * 0.62;
  return (
    <group position={[0, -1.5, 0]}>
      <Block w={width * 0.96} h={0.18} d={1.2} color="#FFFFFF" position={[0, -0.12, 0]} />
      {days.map((day, i) => {
        const h = day.mood ? day.score * 0.62 : 0.12;
        return (
          <group key={day.key} position={[(i - 3) * step, 0, 0]}>
            <Grow delay={i * 0.07}>
              <Block w={w} h={h} d={w} color={day.mood ? moodOf(day.mood).color : EMPTY} position={[0, h / 2, 0]} />
              {day.mood && (
                <mesh position={[0, h + 0.3, 0]}><sphereGeometry args={[w * 0.34, 24, 18]} /><meshStandardMaterial color={moodOf(day.mood).color} roughness={0.3} /></mesh>
              )}
            </Grow>
          </group>
        );
      })}
    </group>
  );
}

export function MonthBlocks({ days }: { days: Day[] }) {
  return (
    <group rotation={[0.75, 0, 0]} position={[0, -0.4, 0]}>
      <Block w={5.8} h={0.2} d={4.3} color="#FFFFFF" position={[0, -0.16, 0]} />
      {days.map((day, i) => {
        const h = day.mood ? day.score * 0.3 : 0.1;
        return (
          <group key={day.key} position={[((i % 7) - 3) * 0.76, 0, (Math.floor(i / 7) - 2) * 0.76]}>
            <Grow delay={i * 0.015}>
              <Block w={0.6} h={h} d={0.6} color={day.mood ? moodOf(day.mood).color : EMPTY} position={[0, h / 2, 0]} />
            </Grow>
          </group>
        );
      })}
    </group>
  );
}

function Slice({ from, to, color }: { from: number; to: number; color: string }) {
  const geometry = useMemo(() => {
    const gap = to - from > 6 ? 0 : 0.02;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 2.1, from + gap, to - gap, false);
    shape.absarc(0, 0, 1.05, to - gap, from + gap, true);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, curveSegments: 40 });
  }, [from, to]);
  return <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}><meshStandardMaterial color={color} roughness={0.38} /></mesh>;
}

export function MoodRing({ counts }: { counts: { mood: MoodId; n: number }[] }) {
  const total = counts.reduce((s, c) => s + c.n, 0);
  let at = 0;
  return (
    <group rotation={[0.85, 0, 0]}>
      {total === 0 && <Slice from={0} to={Math.PI * 2} color={EMPTY} />}
      {counts.filter((c) => c.n).map((c) => {
        const from = at;
        at += (c.n / total) * Math.PI * 2;
        return <Slice key={c.mood} from={from} to={at} color={moodOf(c.mood).color} />;
      })}
    </group>
  );
}
