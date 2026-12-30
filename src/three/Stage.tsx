// A 3D canvas you can turn with your finger.
import { Canvas, useFrame } from '@react-three/fiber';
import { useIsFocused } from '@react-navigation/native';
import { useMemo, useRef } from 'react';
import { PanResponder, View, ViewStyle } from 'react-native';
import * as THREE from 'three';

type Spin = { current: number };

function Turntable({ spin, children }: { spin: Spin; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.rotation.y += (spin.current - g.current.rotation.y) * 0.15; });
  return <group ref={g}>{children}</group>;
}

export function Stage({ children, style, camera, target = [0, 0, 0], limit = Math.PI }: {
  children: React.ReactNode; style?: ViewStyle; camera: [number, number, number]; target?: [number, number, number]; limit?: number;
}) {
  const focused = useIsFocused(); // only the visible screen keeps a 3D context
  const spin = useRef(0);
  const start = useRef(0);
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderGrant: () => { start.current = spin.current; },
    onPanResponderMove: (_, g) => { spin.current = THREE.MathUtils.clamp(start.current + g.dx * 0.01, -limit, limit); },
    onPanResponderTerminationRequest: () => false,
  }), [limit]);

  return (
    <View style={style} {...pan.panHandlers}>
      {focused && (
        <Canvas camera={{ position: camera, fov: 35 }} onCreated={({ camera }) => camera.lookAt(...target)} style={{ flex: 1 }}>
          <hemisphereLight args={['#FFFFFF', '#8C7AA8', 1.7]} />
          <directionalLight position={[3, 5, 6]} intensity={1.7} />
          <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#BFD4FF" />
          <Turntable spin={spin}>{children}</Turntable>
        </Canvas>
      )}
    </View>
  );
}

/** A soft round shadow. Cheaper and more reliable on phones than real shadows. */
export const Shadow = ({ y, r }: { y: number; r: number }) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[r, 48]} /><meshBasicMaterial color="#20143A" transparent opacity={0.18} />
  </mesh>
);
