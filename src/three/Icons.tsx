// Small 3D objects. They are rendered once into PNG icons (see tools/render-icons).
import { RoundedBox } from '@react-three/drei/core/RoundedBox';
import { Head, DEFAULT_LOOK } from './Buddy';
import { MoodId } from '../moods';

const M = ({ c }: { c: string }) => <meshStandardMaterial color={c} roughness={0.35} metalness={0.05} />;
type V = [number, number, number];
const B = ({ s, c, p, r }: { s: V; c: string; p?: V; r?: V }) => (
  <RoundedBox args={s} radius={Math.min(...s) * 0.3} smoothness={5} position={p} rotation={r}><M c={c} /></RoundedBox>
);
const S = ({ r, c, p, s }: { r: number; c: string; p?: V; s?: V }) => (
  <mesh position={p} scale={s}><sphereGeometry args={[r, 32, 24]} /><M c={c} /></mesh>
);
const C = ({ a, c, p, r }: { a: [number, number, number, number]; c: string; p?: V; r?: V }) => (
  <mesh position={p} rotation={r}><cylinderGeometry args={a} /><M c={c} /></mesh>
);
const T = ({ a, c, p, r }: { a: [number, number, number, number, number?]; c: string; p?: V; r?: V }) => (
  <mesh position={p} rotation={r}><torusGeometry args={a} /><M c={c} /></mesh>
);

export const ICONS: Record<string, React.ReactNode> = {
  ...Object.fromEntries((['great', 'good', 'okay', 'anxious', 'sad', 'angry'] as MoodId[]).map((m) => [m, <group scale={0.9} position={[0, -0.08, 0]}><Head mood={m} look={DEFAULT_LOOK} /></group>])),
  study: <group rotation={[0.3, -0.5, 0]}><B s={[1.9, 0.45, 1.4]} c="#E4572E" p={[0, -0.5, 0]} /><B s={[1.7, 0.45, 1.3]} c="#17877A" p={[0.05, 0, 0]} r={[0, 0.2, 0]} /><B s={[1.5, 0.45, 1.2]} c="#FFC53D" p={[-0.03, 0.5, 0]} r={[0, -0.15, 0]} /></group>,
  sleep: <group rotation={[0, -0.2, 0.5]}><T a={[0.8, 0.34, 24, 48, Math.PI * 1.15]} c="#FFC53D" r={[0, 0, Math.PI * 0.42]} p={[0.25, 0, 0]} /><S r={0.34} c="#FFC53D" p={[0.45, 0.77, 0]} /><S r={0.34} c="#FFC53D" p={[0.0, -0.76, 0]} /><S r={0.14} c="#B68BE0" p={[0.75, 0.15, 0]} /></group>,
  friends: <group><S r={0.48} c="#E3A77C" p={[-0.5, 0.45, 0]} /><S r={0.62} c="#C2367A" p={[-0.5, -0.55, 0]} s={[1, 0.9, 0.8]} /><S r={0.44} c="#B97A50" p={[0.55, 0.3, 0.3]} /><S r={0.57} c="#17877A" p={[0.55, -0.62, 0.3]} s={[1, 0.9, 0.8]} /></group>,
  family: <group rotation={[0.1, -0.55, 0]}><B s={[1.6, 1.15, 1.3]} c="#FFF1DC" p={[0, -0.4, 0]} /><mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.4, 0.9, 4]} /><M c="#E4572E" /></mesh><B s={[0.45, 0.65, 0.12]} c="#3D348B" p={[0, -0.63, 0.66]} /></group>,
  exercise: <group rotation={[0.2, -0.4, 0.5]}><C a={[0.14, 0.14, 1.6, 20]} c="#8D93A8" r={[0, 0, Math.PI / 2]} />{[-0.75, 0.75].map((x) => <C key={x} a={[0.62, 0.62, 0.34, 32]} c="#3D348B" p={[x, 0, 0]} r={[0, 0, Math.PI / 2]} />)}{[-1.08, 1.08].map((x) => <C key={x} a={[0.4, 0.4, 0.28, 32]} c="#6A5FD0" p={[x, 0, 0]} r={[0, 0, Math.PI / 2]} />)}</group>,
  food: <group rotation={[0.45, 0, 0]}><mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]}><sphereGeometry args={[1.05, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#E4572E" /></mesh><T a={[1.02, 0.09, 16, 48]} c="#FFF1DC" r={[Math.PI / 2, 0, 0]} p={[0, -0.1, 0]} />{[[-0.4, 0.05, 0.1, 0.4], [0.3, 0.12, -0.2, 0.46], [0.35, 0, 0.4, 0.3], [-0.1, 0.2, -0.1, 0.42]].map(([x, y, z, r], i) => <S key={i} r={r} c={['#62C68A', '#FFC53D', '#F27A64', '#FFF1DC'][i]} p={[x, y, z]} />)}</group>,
  today: <group rotation={[0, -0.3, 0]}><S r={0.62} c="#FFC53D" />{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.785) * 1.02, Math.sin(i * 0.785) * 1.02, 0]} rotation={[0, 0, i * 0.785 - Math.PI / 2]}><capsuleGeometry args={[0.12, 0.24, 6, 12]} /><M c="#FF9F2E" /></mesh>)}</group>,
  journal: <group rotation={[0.25, -0.5, 0.08]}><B s={[1.5, 1.9, 0.5]} c="#3D348B" /><B s={[1.35, 1.75, 0.4]} c="#FFF1DC" p={[0.14, 0, 0]} /><B s={[1.5, 1.9, 0.14]} c="#6A5FD0" p={[0, 0, 0.27]} /><B s={[0.22, 1.0, 0.1]} c="#FFC53D" p={[0.3, 0.55, 0.36]} /></group>,
  insights: <group rotation={[0.3, -0.55, 0]}><B s={[0.55, 0.9, 0.55]} c="#62C68A" p={[-0.7, -0.45, 0]} /><B s={[0.55, 1.45, 0.55]} c="#FFC53D" p={[0, -0.18, 0]} /><B s={[0.55, 2.0, 0.55]} c="#F27A64" p={[0.7, 0.1, 0]} /></group>,
  breathe: <group rotation={[0.5, 0.3, 0]}><S r={0.55} c="#6AA3E8" /><T a={[0.9, 0.09, 16, 64]} c="#B68BE0" r={[1.2, 0.3, 0]} /><T a={[1.15, 0.07, 16, 64]} c="#62C68A" r={[0.3, 0.9, 0]} /></group>,
  me: <group><S r={0.55} c="#E3A77C" p={[0, 0.5, 0]} /><mesh position={[0, -0.65, 0]}><capsuleGeometry args={[0.6, 0.35, 8, 24]} /><M c="#3D348B" /></mesh></group>,
};
