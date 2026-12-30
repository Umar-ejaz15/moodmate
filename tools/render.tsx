// Renders the 3D icons and app icon to PNG files. Run: node tools/render.mjs
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Head, DEFAULT_LOOK } from '../src/three/Buddy';
import { ICONS } from '../src/three/Icons';

const q = new URLSearchParams(location.search);
const name = q.get('name')!;
const size = Number(q.get('size') ?? 256);
function Done() {
  const get = useThree((s) => s.get);
  useEffect(() => { setTimeout(() => { const { gl, scene, camera } = get(); gl.render(scene, camera); (window as any).png = gl.domElement.toDataURL('image/png'); }, 700); }, []);
  return null;
}
const app = name.startsWith('app');
createRoot(document.getElementById('root')!).render(
  <div style={{ width: size, height: size }}>
    <Canvas gl={{ preserveDrawingBuffer: true, alpha: true }} dpr={1} camera={{ position: [0, 0, app ? Number(q.get('dist')) : 5.2], fov: 30 }}>
      <hemisphereLight args={['#FFFFFF', '#8C7AA8', 1.7]} />
      <directionalLight position={[3, 5, 6]} intensity={1.8} />
      <directionalLight position={[-4, 2, -3]} intensity={0.9} color="#BFD4FF" />
      {app ? <group position={[0, -0.1, 0]}><Head mood="great" look={DEFAULT_LOOK} /></group> : ICONS[name]}
      <Done />
    </Canvas>
  </div>,
);
