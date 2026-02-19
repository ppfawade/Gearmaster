
import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, ContactShadows, Center, Grid, Edges } from '@react-three/drei';
import * as THREE from 'three';
// Import CalculationResults from types to resolve the error on line 181
import { GearParameters, CalculationResults } from '../types';

// Aliasing intrinsic Three.js elements to avoid JSX namespace errors
const Group = 'group' as any;
const Mesh = 'mesh' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const CylinderGeometry = 'cylinderGeometry' as any;
const AmbientLight = 'ambientLight' as any;
const DirectionalLight = 'directionalLight' as any;
const PointLight = 'pointLight' as any;
const HemisphereLight = 'hemisphereLight' as any;

const generateInvoluteCurve = (rb: number, rStart: number, rEnd: number, segments: number = 12): THREE.Vector2[] => {
  const points: THREE.Vector2[] = [];
  const startRadius = Math.max(rb, rStart);
  for (let i = 0; i <= segments; i++) {
    const r = startRadius + (i / segments) * (rEnd - startRadius);
    const alpha_r = Math.acos(Math.min(1, rb / r));
    const inv_alpha = Math.tan(alpha_r) - alpha_r;
    points.push(new THREE.Vector2(r, inv_alpha));
  }
  return points;
};

interface MeshProps {
  z: number; mn: number; b: number; alpha: number; beta: number; x: number;
  color: string; rotationSpeed: number; position: [number, number, number];
  rotation?: [number, number, number];
  delta?: number; // Cone angle for bevel
  type: 'Cylindrical' | 'Bevel';
}

const BevelGearMesh: React.FC<MeshProps> = ({ z, mn, b, alpha, beta, x, color, rotationSpeed, position, delta = 0 }) => {
  const meshRef = useRef<THREE.Group>(null);
  const deltaRad = (delta * Math.PI) / 180;
  
  const geometry = useMemo(() => {
    const alphaRad = (alpha * Math.PI) / 180;
    const de = mn * z;
    const re = de / 2;
    const Re = re / Math.sin(deltaRad); // Outer cone distance
    const Ri = Re - b; // Inner cone distance
    
    // Virtual Gear at Back Cone
    const rv_e = re / Math.cos(deltaRad);
    const rb_e = rv_e * Math.cos(alphaRad);
    const ra_e = rv_e + mn * (1 + x);
    const rf_e = rv_e - 1.25 * mn + mn * x;
    
    const s_e = (Math.PI * mn) / 2 + 2 * x * mn * Math.tan(alphaRad);
    const inv = (a: number) => Math.tan(a) - a;
    const psi_e = s_e / (2 * rv_e) + inv(alphaRad);

    const vertices: number[] = [];
    const indices: number[] = [];
    const anglePerTooth = (Math.PI * 2) / z;

    // We build 1 tooth and clone it
    for (let i = 0; i < z; i++) {
      const centerAngle = i * anglePerTooth;
      const rightPts = generateInvoluteCurve(rb_e, rf_e, ra_e, 8);
      const leftPts = generateInvoluteCurve(rb_e, rf_e, ra_e, 8).reverse();

      const toothVertices: THREE.Vector3[] = [];
      
      // Outer Profile Points (Re)
      [...leftPts, ...rightPts].forEach(p => {
        const angle = centerAngle + (p === leftPts[0] || leftPts.includes(p) ? -psi_e + p.y : psi_e - p.y);
        // Map from virtual back cone to actual cone
        const x_p = Math.cos(angle) * p.x;
        const y_p = Math.sin(angle) * p.x;
        
        // Transform to local space relative to apex (0,0,0)
        const vOuter = new THREE.Vector3(x_p * (Re/rv_e), y_p * (Re/rv_e), Re * Math.cos(deltaRad));
        // Inner face (tapered)
        const vInner = vOuter.clone().multiplyScalar(Ri / Re);
        
        toothVertices.push(vOuter, vInner);
      });

      // Simple triangulation for high-contrast 'lite' look
      const startIdx = vertices.length / 3;
      toothVertices.forEach(v => vertices.push(v.x, v.y, v.z));

      // Side faces
      for (let j = 0; j < toothVertices.length - 2; j += 2) {
        indices.push(startIdx + j, startIdx + j + 1, startIdx + j + 2);
        indices.push(startIdx + j + 1, startIdx + j + 3, startIdx + j + 2);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }, [z, mn, b, alpha, delta]);

  useFrame((_, d) => { if(meshRef.current) meshRef.current.rotation.z += d * rotationSpeed * 0.2; });

  return (
    <Group position={position} rotation={[(delta * Math.PI) / 180, 0, 0]} ref={meshRef}>
      <Mesh geometry={geometry}>
        <MeshStandardMaterial color={color} metalness={0.05} roughness={0.7} emissive={color} emissiveIntensity={0.02} />
        <Edges scale={1} threshold={15} color="#000000" />
      </Mesh>
    </Group>
  );
};

const CylindricalGearMesh: React.FC<MeshProps> = ({ z, mn, b, alpha, beta, x, color, rotationSpeed, position }) => {
  const meshRef = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const alphaRad = (alpha * Math.PI) / 180;
    const betaRad = (beta * Math.PI) / 180;
    const mt = mn / Math.cos(betaRad);
    const alphaT = Math.atan(Math.tan(alphaRad) / Math.cos(betaRad));
    const r = (mt * z) / 2;
    const rb = r * Math.cos(alphaT);
    const ra = r + mn * (1 + x);
    const rf = r - 1.25 * mn + mn * x;
    const s = (Math.PI * mn) / 2 + 2 * x * mn * Math.tan(alphaRad);
    const st = s / Math.cos(betaRad);
    const inv = (a: number) => Math.tan(a) - a;
    const psi = st / (2 * r) + inv(alphaT);
    const shape = new THREE.Shape();
    const anglePerTooth = (Math.PI * 2) / z;
    for (let i = 0; i < z; i++) {
      const centerAngle = i * anglePerTooth;
      const rightPts = generateInvoluteCurve(rb, rf, ra, 8);
      const leftPts = generateInvoluteCurve(rb, rf, ra, 8).reverse();
      const rightMapped = rightPts.map(p => new THREE.Vector2(Math.cos(centerAngle + psi - p.y) * p.x, Math.sin(centerAngle + psi - p.y) * p.x));
      const leftMapped = leftPts.map(p => new THREE.Vector2(Math.cos(centerAngle - psi + p.y) * p.x, Math.sin(centerAngle - psi + p.y) * p.x));
      if (i === 0) shape.moveTo(leftMapped[0].x, leftMapped[0].y);
      leftMapped.forEach(p => shape.lineTo(p.x, p.y));
      shape.lineTo(rightMapped[rightMapped.length - 1].x, rightMapped[rightMapped.length - 1].y);
      for (let j = rightMapped.length - 2; j >= 0; j--) shape.lineTo(rightMapped[j].x, rightMapped[j].y);
      const nextAngle = (i + 1) * anglePerTooth;
      shape.absarc(0, 0, rf, centerAngle + psi, nextAngle - psi, false);
    }
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { steps: 16, depth: b, bevelEnabled: false });
    if (beta !== 0) {
      const pos = geom.attributes.position;
      const twist = Math.tan(betaRad) / r;
      for (let i = 0; i < pos.count; i++) {
        const a = (pos.getZ(i) - b/2) * twist;
        const s = Math.sin(a), c = Math.cos(a);
        const x = pos.getX(i), y = pos.getY(i);
        pos.setX(i, x * c - y * s); pos.setY(i, x * s + y * c);
      }
      geom.computeVertexNormals();
    }
    return geom;
  }, [z, mn, b, alpha, beta, x]);

  useFrame((_, d) => { if(meshRef.current) meshRef.current.rotation.z += d * rotationSpeed * 0.2; });

  return (
    <Group position={position} ref={meshRef}>
      <Mesh geometry={geometry} castShadow receiveShadow>
        <MeshStandardMaterial color={color} metalness={0.05} roughness={0.7} emissive={color} emissiveIntensity={0.02} />
        <Edges scale={1} threshold={15} color="#000000" />
      </Mesh>
      <Mesh position={[0, 0, b/2]}>
        <CylinderGeometry args={[mn * 1.5, mn * 1.5, b + 0.1, 32]} />
        <MeshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        <Edges scale={1} threshold={15} color="#000000" />
      </Mesh>
    </Group>
  );
};

export const GearScene: React.FC<{ gear: GearParameters; results: CalculationResults }> = ({ gear, results }) => {
  const { z1, z2, mn, b, alpha, beta, x1, x2, type } = gear;
  const a = results.geometry.a;

  return (
    <div className="w-full h-full bg-white rounded-2xl overflow-hidden relative border border-slate-100 group shadow-lg">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[150, -150, 150]} fov={30} />
        <OrbitControls makeDefault />
        
        {/* Procedural Lighting to avoid external HDR fetches */}
        <AmbientLight intensity={0.6} />
        <HemisphereLight intensity={0.5} color="#ffffff" groundColor="#64748b" />
        <DirectionalLight position={[50, 50, 50]} intensity={1.5} castShadow />
        <PointLight position={[-50, -50, 50]} intensity={1.0} color="#ffffff" />

        <Center top>
          {type === 'Cylindrical' ? (
            <Group position={[-(a/2), 0, -b/2]}>
              <CylindricalGearMesh type="Cylindrical" z={z1} mn={mn} b={b} alpha={alpha} beta={beta} x={x1} color="#0f172a" rotationSpeed={1} position={[0, 0, 0]} />
              <CylindricalGearMesh type="Cylindrical" z={z2} mn={mn} b={b} alpha={alpha} beta={beta} x={x2} color="#ffffff" rotationSpeed={-1 * (z1/z2)} position={[a, 0, 0]} />
            </Group>
          ) : (
            <Group>
              <BevelGearMesh type="Bevel" z={z1} mn={mn} b={b} alpha={alpha} beta={beta} x={x1} color="#0f172a" rotationSpeed={1} position={[0, 0, 0]} delta={results.geometry.delta1 || 0} />
              <BevelGearMesh type="Bevel" z={z2} mn={mn} b={b} alpha={alpha} beta={beta} x={x2} color="#ffffff" rotationSpeed={-1 * (z1/z2)} position={[0, 0, 0]} delta={-(results.geometry.delta2 || 0)} rotation={[0, Math.PI, 0]} />
            </Group>
          )}
        </Center>

        <ContactShadows position={[0, -50, 0]} opacity={0.3} scale={200} blur={2.5} far={100} color="#000000" />
        <Grid infiniteGrid sectionSize={25} cellSize={5} sectionColor="#e2e8f0" cellColor="#f8fafc" position={[0, -50, 0]} />
      </Canvas>
      <div className="absolute top-6 left-6 pointer-events-none flex flex-col gap-2">
        <div className="px-3 py-1 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
          {type} Gear Analysis
        </div>
      </div>
      <div className="absolute bottom-6 right-8 text-slate-400 text-[10px] font-mono pointer-events-none text-right">
        {type === 'Bevel' ? (
          <div>δ1: {results.geometry.delta1?.toFixed(1)}° | δ2: {results.geometry.delta2?.toFixed(1)}°</div>
        ) : (
          <div>A: {a.toFixed(2)}mm</div>
        )}
      </div>
    </div>
  );
};
