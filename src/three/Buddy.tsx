// The MoodMate character, modelled entirely in code: no downloaded files.
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { MoodId } from '../moods';

export type Look = { skin: string; hair: 'short' | 'bun' | 'long' | 'pony' | 'curly' | 'hijab'; shirt: string; pet: 'cat' | 'bunny' | 'none' };
export const SKINS = ['#FFD9BC', '#F0B48C', '#C68863', '#8D5A3E'];
export const SHIRTS = ['#6C5CE7', '#FF7A59', '#14B8A6', '#EC5C9C', '#3B4A8C'];
export const DEFAULT_LOOK: Look = { skin: SKINS[1], hair: 'short', shirt: SHIRTS[0], pet: 'cat' };
const HAIR = '#4A2C24';
const DARK = '#2A1620';

// Arm values are [outward lift, forward swing, elbow bend inward].
type Pose = {
  armL: number[]; armR: number[]; headTilt: number; headPitch: number; lean: number;
  brow: number; browY: number; lid: number; curve: number; bounce: number; speed: number; shake: number;
};
const POSES: Record<MoodId, Pose> = {
  great: { armL: [2.45, 0, 0.35], armR: [2.45, 0, 0.35], headTilt: 0, headPitch: -0.12, lean: -0.03, brow: -0.12, browY: 0.5, lid: 0, curve: 1, bounce: 0.2, speed: 5, shake: 0 },
  good: { armL: [0.2, 0, 0.1], armR: [2.2, 0, 0.7], headTilt: -0.1, headPitch: -0.04, lean: 0, brow: -0.08, browY: 0.45, lid: 0.1, curve: 0.8, bounce: 0.05, speed: 2.4, shake: 0 },
  okay: { armL: [0.15, 0, 0.1], armR: [0.15, 0, 0.1], headTilt: 0.04, headPitch: 0, lean: 0, brow: 0, browY: 0.4, lid: 0.3, curve: 0.05, bounce: 0.025, speed: 1.6, shake: 0 },
  anxious: { armL: [0.2, -0.9, 1.25], armR: [0.2, -0.9, 1.25], headTilt: 0.08, headPitch: 0.08, lean: 0.06, brow: 0.35, browY: 0.47, lid: 0, curve: -0.25, bounce: 0.01, speed: 9, shake: 0.025 },
  sad: { armL: [0.06, 0.05, 0], armR: [0.06, 0.05, 0], headTilt: 0.14, headPitch: 0.32, lean: 0.14, brow: 0.45, browY: 0.42, lid: 0.45, curve: -0.8, bounce: 0.015, speed: 1, shake: 0 },
  angry: { armL: [0.75, -0.2, 1.7], armR: [0.75, -0.2, 1.7], headTilt: 0, headPitch: 0.12, lean: 0.07, brow: -0.5, browY: 0.35, lid: 0.22, curve: -0.7, bounce: 0.03, speed: 7, shake: 0.012 },
};

// A little self-glow keeps the colours soft and candy-like on phone screens.
export const Mat = ({ color, rough = 0.55, double }: { color: string; rough?: number; double?: boolean }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.14} roughness={rough} metalness={0} side={double ? THREE.DoubleSide : THREE.FrontSide} />
);
type V3 = [number, number, number];
export const Ball = ({ r, color, position, scale, rough }: { r: number; color: string; position?: V3; scale?: V3; rough?: number }) => (
  <mesh position={position} scale={scale}><sphereGeometry args={[r, 28, 20]} /><Mat color={color} rough={rough} /></mesh>
);
export const Pill = ({ r, len, color, position, rotation, scale }: { r: number; len: number; color: string; position?: V3; rotation?: V3; scale?: V3 }) => (
  <mesh position={position} rotation={rotation} scale={scale}><capsuleGeometry args={[r, len, 8, 20]} /><Mat color={color} /></mesh>
);
/** A smooth solid made by spinning an outline of [radius, height] points. */
const Lathe = ({ points, color, double, scale, position }: { points: [number, number][]; color: string; double?: boolean; scale?: V3; position?: V3 }) => (
  <mesh scale={scale} position={position}><latheGeometry args={[points.map(([x, y]) => new THREE.Vector2(x, y)), 40]} /><Mat color={color} double={double} /></mesh>
);

const surface = (x: number, y: number) => Math.sqrt(Math.max(0.05, 1 - x * x - y * y));

/** Places its children flat against the front of the head. */
function OnFace({ x, y, lift = 0, children }: { x: number; y: number; lift?: number; children: React.ReactNode }) {
  const n = new THREE.Vector3(x, y, surface(x, y)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  return <group position={n.clone().multiplyScalar(1 + lift).toArray()} quaternion={q}>{children}</group>;
}

/** A curved line lying on the front of the head, used for mouths and closed eyes. */
function arc(cx: number, cy: number, half: number, rise: number, thick: number) {
  const points = Array.from({ length: 11 }, (_, i) => {
    const t = i / 5 - 1;
    const x = cx + t * half;
    const y = cy + rise * (t * t - 0.5);
    return new THREE.Vector3(x, y, surface(x, y) + 0.022);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, thick, 10, false);
}

/** A round shell around the head with a circular opening for the face. */
function Shell({ r, open, tilt, color }: { r: number; open: number; tilt: number; color: string }) {
  return (
    <group rotation={[tilt, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><sphereGeometry args={[r, 48, 32, 0, Math.PI * 2, open, Math.PI - open]} /><Mat color={color} rough={0.7} double /></mesh>
      <mesh position={[0, 0, r * Math.cos(open)]}><torusGeometry args={[r * Math.sin(open), 0.065, 12, 64]} /><Mat color={color} rough={0.7} /></mesh>
    </group>
  );
}

function Eye({ mood }: { mood: MoodId }) {
  if (mood === 'anxious') {
    return (
      <>
        <Ball r={1} color="#FFFFFF" scale={[0.17, 0.2, 0.07]} />
        <Ball r={1} color={DARK} scale={[0.09, 0.105, 0.045]} position={[0, 0, 0.055]} />
        <Ball r={0.03} color="#FFFFFF" position={[0.03, 0.04, 0.1]} />
      </>
    );
  }
  return (
    <>
      <Ball r={1} color={DARK} scale={[0.15, 0.19, 0.07]} rough={0.15} />
      <Ball r={1} color={mood === 'angry' ? '#A33B2E' : '#8A4B32'} scale={[0.1, 0.085, 0.03]} position={[0, -0.075, 0.055]} rough={0.2} />
      <Ball r={0.052} color="#FFFFFF" position={[0.05, 0.075, 0.062]} />
      <Ball r={0.025} color="#FFFFFF" position={[-0.055, -0.045, 0.08]} />
      {mood === 'sad' && <Ball r={0.032} color="#FFFFFF" position={[0.03, -0.11, 0.075]} />}
    </>
  );
}

export function Head({ mood, look }: { mood: MoodId; look: Look }) {
  const pose = POSES[mood];
  const brows = useRef<THREE.Group[]>([]);
  const eyes = useRef<THREE.Group[]>([]);
  const mouth = useMemo(() => arc(0, -0.4, mood === 'okay' ? 0.12 : 0.19, pose.curve * 0.13, 0.03), [mood]);
  const happyEyes = useMemo(() => [-0.36, 0.36].map((x) => arc(x, 0.01, 0.15, -0.14, 0.042)), []);
  const grin = useMemo(() => new THREE.Shape().absarc(0, 0, 0.21, Math.PI, Math.PI * 2, false), []);
  const skin = useMemo(() => (mood === 'angry' ? '#' + new THREE.Color(look.skin).lerp(new THREE.Color('#F0503C'), 0.28).getHexString() : look.skin), [mood, look.skin]);

  useFrame(({ clock }, dt) => {
    const k = Math.min(1, dt * 8);
    const blink = clock.elapsedTime % 3.6 < 0.13;
    eyes.current.forEach((eye) => eye && (eye.scale.y = blink ? 0.12 : 1));
    brows.current.forEach((brow, i) => {
      if (!brow) return;
      brow.rotation.z = THREE.MathUtils.lerp(brow.rotation.z, (i ? -1 : 1) * pose.brow, k);
    });
  });

  return (
    <group>
      <Ball r={1} color={skin} />
      {[-0.98, 0.98].map((x) => (
        <group key={x}>
          <Ball r={0.19} color={skin} position={[x, -0.08, 0]} scale={[0.7, 1, 0.9]} />
          <Ball r={0.09} color="#E8907C" position={[x * 1.09, -0.09, 0.05]} scale={[0.3, 1, 0.8]} />
        </group>
      ))}
      <OnFace x={0} y={-0.2} lift={0.005}><Ball r={0.07} color={skin} scale={[1, 0.8, 0.8]} /></OnFace>
      {[-0.56, 0.56].map((x) => (
        <OnFace key={x} x={x} y={-0.28} lift={-0.008}><Ball r={0.15} color="#FF8E9C" scale={[1.15, 0.65, 0.2]} /></OnFace>
      ))}

      {mood === 'great' ? (
        <group key="happy">
          {happyEyes.map((g, i) => <mesh key={i} geometry={g}><Mat color={DARK} /></mesh>)}
          <OnFace x={0} y={-0.35} lift={0.035}>
            <mesh><shapeGeometry args={[grin, 32]} /><meshBasicMaterial color="#7A2040" side={THREE.DoubleSide} /></mesh>
            <Ball r={0.1} color="#FF7D93" position={[0, -0.13, 0]} scale={[1.2, 0.7, 0.25]} />
          </OnFace>
        </group>
      ) : (
        <group key="open">
          {[-0.36, 0.36].map((x, i) => (
            <OnFace key={x} x={x} y={0.0} lift={-0.005}>
              <group ref={(g) => { eyes.current[i] = g!; }}><Eye mood={mood} /></group>
            </OnFace>
          ))}
          <mesh geometry={mouth}><Mat color="#8C2B45" /></mesh>
        </group>
      )}

      {[-0.36, 0.36].map((x, i) => (
        <OnFace key={x} x={x} y={pose.browY - 0.09} lift={0.04}>
          <group ref={(g) => { brows.current[i] = g!; }}>
            <Pill r={0.033} len={0.2} color={HAIR} rotation={[0, 0, Math.PI / 2]} />
          </group>
        </OnFace>
      ))}

      <Hair look={look} />
    </group>
  );
}

/** A soft lock of hair. */
const Lock = ({ p, r, s = [1, 0.7, 0.9], z = 0 }: { p: V3; r: number; s?: V3; z?: number }) => (
  <group position={p} rotation={[0, 0, z]}><Ball r={r} color={HAIR} scale={s} rough={0.45} /></group>
);

function Hair({ look }: { look: Look }) {
  if (look.hair === 'hijab') {
    const cloth = look.shirt;
    return (
      <group key="hijab">
        <Shell r={1.11} open={0.92} tilt={0.1} color={cloth} />
        <Lathe color={cloth} double points={[[0.86, -1.34], [0.82, -1.16], [0.62, -0.93], [0.7, -0.6]]} scale={[1, 1, 0.82]} />
        <Ball r={0.085} color="#FFD166" position={[0.62, -0.83, 0.55]} />
      </group>
    );
  }
  if (look.hair === 'short' || look.hair === 'curly') {
    return (
      <group key={look.hair}>
        <mesh rotation={[-0.42, 0, 0]}><sphereGeometry args={[1.065, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.4]} /><Mat color={HAIR} rough={0.45} double /></mesh>
        <mesh rotation={[-1.75, 0, 0]}><sphereGeometry args={[1.05, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.37]} /><Mat color={HAIR} rough={0.45} double /></mesh>
        {look.hair === 'short' ? (
          <>
            <Lock p={[-0.4, 0.82, 0.56]} r={0.36} s={[1.2, 0.62, 0.8]} z={0.35} />
            <Lock p={[0.08, 0.92, 0.55]} r={0.42} s={[1.25, 0.66, 0.8]} z={-0.18} />
            <Lock p={[0.52, 0.76, 0.48]} r={0.3} s={[1.1, 0.62, 0.8]} z={-0.6} />
            <Lock p={[0.02, 1.13, 0.12]} r={0.3} s={[1.3, 0.7, 1]} z={0.25} />
          </>
        ) : (
          Array.from({ length: 34 }, (_, i) => {
            const y = 1 - (i / 33) * 0.82;
            const ring = Math.sqrt(1 - y * y);
            const a = i * 2.4;
            const x = Math.cos(a) * ring;
            const z = Math.sin(a) * ring;
            return z > 0.45 && y < 0.62 ? null : <Lock key={i} p={[x * 1.04, y * 1.04, z * 1.04]} r={0.27} s={[1, 1, 1]} />;
          })
        )}
      </group>
    );
  }
  return (
    <group key={look.hair}>
      <Shell r={1.07} open={1.02} tilt={0.4} color={HAIR} />
      <Lock p={[-0.36, 0.76, 0.62]} r={0.38} s={[1.25, 0.55, 0.65]} z={0.45} />
      <Lock p={[0.36, 0.78, 0.62]} r={0.38} s={[1.25, 0.55, 0.65]} z={-0.45} />
      {look.hair === 'bun' && (
        <>
          <Ball r={0.45} color={HAIR} position={[0, 1.24, -0.2]} rough={0.45} />
          <mesh position={[0, 0.98, -0.15]} rotation={[Math.PI / 2 - 0.2, 0, 0]}><torusGeometry args={[0.3, 0.07, 12, 32]} /><Mat color="#FFD166" /></mesh>
        </>
      )}
      {look.hair === 'long' && (
        <>
          <Lathe color={HAIR} double points={[[0.98, -1.25], [1.12, -0.8], [1.07, 0]]} scale={[1, 1, 0.5]} position={[0, 0, -0.42]} />
          {[-0.93, 0.93].map((x) => <Pill key={x} r={0.19} len={0.75} color={HAIR} position={[x, -0.55, 0.12]} rotation={[0, 0, x * 0.08]} />)}
          <Lock p={[0.72, 0.72, 0.55]} r={0.13} s={[1, 1, 0.6]} />
          <Ball r={0.09} color="#FF7AA2" position={[0.74, 0.74, 0.66]} />
        </>
      )}
      {look.hair === 'pony' && (
        <>
          <mesh position={[0.62, 0.78, -0.55]}><torusGeometry args={[0.18, 0.09, 12, 24]} /><Mat color="#FF7AA2" /></mesh>
          <Lock p={[0.98, 0.62, -0.65]} r={0.38} s={[1, 1.15, 0.9]} z={0.5} />
          <Lock p={[1.27, 0.1, -0.65]} r={0.3} s={[0.9, 1.45, 0.85]} z={0.3} />
          <Lock p={[1.3, -0.4, -0.65]} r={0.17} s={[0.8, 1.5, 0.8]} z={-0.2} />
        </>
      )}
    </group>
  );
}

function Effects({ mood }: { mood: MoodId }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((c, i) => {
      const p = (t * (mood === 'sad' ? 0.8 : 0.6) + i / 6) % 1;
      if (mood === 'sad') {
        c.position.set((i % 2 ? 1 : -1) * (0.36 + p * 0.1), 1.45 - p * 1.1, 0.95);
        c.scale.setScalar(Math.sin(p * Math.PI));
      } else if (mood === 'angry') {
        c.position.set((i % 2 ? 1 : -1) * (0.95 + p * 0.7), 2.1 + p * 0.8, 0);
        c.scale.setScalar(Math.sin(p * Math.PI) * 2.2);
      } else if (mood === 'great') {
        const a = t * 0.7 + (i / 6) * Math.PI * 2;
        c.position.set(Math.cos(a) * 1.75, 1.4 + Math.sin(a * 2) * 0.9, Math.sin(a) * 1.2);
        c.rotation.y = t * 3;
        c.scale.setScalar(0.8 + 0.4 * Math.sin(t * 5 + i));
      }
    });
  });
  if (mood === 'anxious') {
    return <Ball r={0.11} color="#8FD3FF" position={[0.78, 2.0, 0.75]} scale={[0.8, 1.4, 0.8]} />;
  }
  if (mood !== 'sad' && mood !== 'angry' && mood !== 'great') return null;
  return (
    <group ref={group} key={mood}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i}>
          {mood === 'great' ? <octahedronGeometry args={[0.14]} /> : <sphereGeometry args={[mood === 'sad' ? 0.085 : 0.11, 12, 10]} />}
          <meshStandardMaterial color={mood === 'sad' ? '#4FB4FF' : mood === 'angry' ? '#FFFFFF' : '#FFF4B0'} emissive={mood === 'great' ? '#FFB800' : '#000000'} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

export function Buddy({ mood, look }: { mood: MoodId; look: Look }) {
  const root = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const shoulders = useRef<THREE.Group[]>([]);
  const elbows = useRef<THREE.Group[]>([]);

  useFrame(({ clock }, dt) => {
    const p = POSES[mood];
    const t = clock.elapsedTime;
    const k = Math.min(1, dt * 7);
    const ease = THREE.MathUtils.lerp;
    if (root.current) {
      root.current.position.y = mood === 'great' ? Math.abs(Math.sin(t * p.speed)) * p.bounce : Math.sin(t * p.speed) * p.bounce;
      root.current.position.x = p.shake ? Math.sin(t * 31) * p.shake : 0;
    }
    if (upper.current) upper.current.rotation.x = ease(upper.current.rotation.x, p.lean, k);
    if (head.current) {
      head.current.rotation.z = ease(head.current.rotation.z, p.headTilt, k);
      head.current.rotation.x = ease(head.current.rotation.x, p.headPitch, k);
    }
    [p.armL, p.armR].forEach(([lift, swing, bend], i) => {
      const side = i ? 1 : -1;
      const s = shoulders.current[i];
      const e = elbows.current[i];
      if (!s || !e) return;
      const wave = mood === 'good' && i === 1 ? Math.sin(t * 7) * 0.35 : 0;
      s.rotation.z = ease(s.rotation.z, side * lift, k);
      s.rotation.x = ease(s.rotation.x, swing, k);
      // Raised arms bend at the elbow away from the head; lowered arms bend inward.
      const away = lift > 1.5 ? side : -side;
      e.rotation.z = ease(e.rotation.z, away * bend, k) + wave * k;
    });
  });

  const shirt = look.shirt;
  const trim = '#' + new THREE.Color(shirt).lerp(new THREE.Color('#FFFFFF'), 0.55).getHexString();
  return (
    <group ref={root}>
      {[-0.27, 0.27].map((x, i) => (
        <group key={i}>
          <Pill r={0.2} len={0.46} color="#3D4270" position={[x, -0.85, 0]} />
          <Ball r={0.27} color="#FFFFFF" position={[x, -1.33, 0.1]} scale={[1, 0.72, 1.3]} />
          <Ball r={0.27} color={shirt} position={[x, -1.43, 0.1]} scale={[1.06, 0.3, 1.38]} />
        </group>
      ))}
      <Ball r={0.46} color="#3D4270" position={[0, -0.52, 0]} scale={[1.05, 0.62, 0.9]} />
      <group ref={upper}>
        {/* hoodie */}
        <Lathe color={shirt} scale={[1, 1, 0.86]} points={[[0, -0.56], [0.5, -0.55], [0.61, -0.45], [0.58, -0.05], [0.52, 0.35], [0.38, 0.62], [0.18, 0.72], [0, 0.73]]} />
        <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]}><torusGeometry args={[0.57, 0.075, 12, 48]} /><Mat color={trim} /></mesh>
        <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2 + 0.15, 0, 0]}><torusGeometry args={[0.36, 0.12, 14, 40]} /><Mat color={trim} /></mesh>
        <Ball r={0.3} color={trim} position={[0, -0.18, 0.43]} scale={[1.05, 0.52, 0.34]} />
        {[-0.13, 0.13].map((x) => (
          <group key={x}>
            <Pill r={0.022} len={0.24} color="#FFFFFF" position={[x, 0.33, 0.52]} rotation={[-0.32, 0, x * 0.3]} />
            <Ball r={0.045} color="#FFD166" position={[x * 1.3, 0.18, 0.56]} />
          </group>
        ))}
        {[0, 1].map((i) => (
          <group key={i} ref={(g) => { shoulders.current[i] = g!; }} position={[i ? 0.53 : -0.53, 0.34, 0]}>
            <Pill r={0.18} len={0.34} color={shirt} position={[0, -0.24, 0]} />
            <group ref={(g) => { elbows.current[i] = g!; }} position={[0, -0.48, 0]}>
              <Ball r={0.18} color={shirt} />
              <Pill r={0.15} len={0.24} color={shirt} position={[0, -0.19, 0]} />
              <Ball r={0.165} color={trim} position={[0, -0.39, 0]} scale={[1, 0.55, 1]} />
              <Ball r={0.17} color={look.skin} position={[0, -0.55, 0]} scale={[1, 1.1, 0.85]} />
              <Ball r={0.07} color={look.skin} position={[i ? -0.14 : 0.14, -0.5, 0.05]} />
            </group>
          </group>
        ))}
        <group ref={head} position={[0, 1.55, 0]}>
          <group scale={[1.04, 0.97, 1]}><Head mood={mood} look={look} /></group>
        </group>
      </group>
      <Effects mood={mood} />
    </group>
  );
}
