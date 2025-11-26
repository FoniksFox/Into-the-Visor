import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { OrthographicCamera, ContactShadows, Html } from '@react-three/drei';
import { MACHINES, type MachineData } from '../data/machines';
import * as THREE from 'three';

// A single machine component
const MachineNode = ({ 
  data, 
  isSelected, 
  onClick 
}: { 
  data: MachineData; 
  isSelected: boolean; 
  onClick: (e: ThreeEvent<MouseEvent>) => void;
}) => {
  const mesh = useRef<THREE.Mesh>(null);
  const indicatorRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);

  // Generate geometry based on type
  const { geometry, edges } = useMemo(() => {
    let geo: THREE.BufferGeometry;
    switch (data.type) {
      case 'server': geo = new THREE.BoxGeometry(0.6, 2.2, 0.6); break; // Tall, thin tower
      case 'database': geo = new THREE.CylinderGeometry(0.6, 0.6, 1.5, 6); break; // Hexagonal prism
      case 'generator': geo = new THREE.BoxGeometry(1.4, 1.2, 1.4); break; // Bulky cube
      case 'cooling-unit': geo = new THREE.CylinderGeometry(0.8, 0.8, 0.6, 16); break; // Wide fan unit
      case 'assembler': geo = new THREE.BoxGeometry(1.2, 1.8, 1.2); break; // Large production unit
      case 'conveyor': geo = new THREE.BoxGeometry(2, 0.2, 0.8); break; // Long flat belt
      case 'storage': geo = new THREE.BoxGeometry(1.2, 1.2, 1.2); break; // Crate
      default: geo = new THREE.BoxGeometry(1, 1.5, 1);
    }
    const edges = new THREE.EdgesGeometry(geo);
    return { geometry: geo, edges };
  }, [data.type]);

  // Gentle floating animation
  useFrame((state) => {
    if (mesh.current) {
      // Conveyors float less
      const floatIntensity = data.type === 'conveyor' ? 0.02 : 0.1;
      mesh.current.position.y = data.position[1] + Math.sin(state.clock.elapsedTime + data.position[0]) * floatIntensity;
    }
    if (indicatorRef.current) {
      // Critical items spin faster and pulse
      const isCritical = data.status === 'critical';
      indicatorRef.current.rotation.y += isCritical ? 0.1 : 0.02;
      
      // Adjust indicator height based on machine height
      const baseHeight = data.type === 'server' ? 2.5 : data.type === 'conveyor' ? 1.0 : 2.2;
      const bounceSpeed = isCritical ? 10 : 2;
      indicatorRef.current.position.y = baseHeight + Math.sin(state.clock.elapsedTime * bounceSpeed + data.position[0]) * 0.1;
      
      // Scale pulse for critical
      if (isCritical) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.2;
        indicatorRef.current.scale.setScalar(scale);
      }
    }
  });

  // Color based on status
  const getColor = (status: MachineData['status']) => {
    switch (status) {
      case 'operational': return '#0ea5e9'; // Sky blue for normal ops (cleaner)
      case 'warning': return '#f59e0b'; // Amber
      case 'critical': return '#ef4444'; // Red
      case 'offline': return '#94a3b8'; // Slate
      default: return '#0ea5e9';
    }
  };

  const color = getColor(data.status);

  return (
    <group position={[data.position[0] * 2, 0, data.position[2] * 2]}>
      {/* The Machine Block */}
      <mesh
        ref={mesh}
        onClick={onClick}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        scale={isSelected ? 1.1 : hovered ? 1.05 : 1}
        geometry={geometry}
      >
        <meshPhysicalMaterial 
          color="#ffffff"
          roughness={0.1}
          metalness={0.1}
          transmission={0.1} // Slight glass feel
          thickness={0.5}
          clearcoat={1}
        />
        {/* Wireframe edge effect for "projected" look */}
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={isSelected ? "#0ea5e9" : "#cbd5e1"} linewidth={1} />
        </lineSegments>
      </mesh>

      {/* Sims-like Status Indicator */}
      <mesh ref={indicatorRef} position={[0, 2.2, 0]}>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
      </mesh>

      {/* Ground Reflection/Shadow for the machine */}
      <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.4, 0.5, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>

      {/* Label (visible on hover) */}
      {(hovered || isSelected) && (
        <Html position={[0, data.type === 'server' ? 3 : 2.5, 0]} center>
          <div className="bg-white/80 text-slate-900 text-[10px] font-mono px-2 py-1 rounded border border-blue-200 shadow-sm whitespace-nowrap backdrop-blur-sm pointer-events-none select-none uppercase tracking-wider">
            {data.name}
          </div>
        </Html>
      )}
    </group>
  );
};

const Floor = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
    <planeGeometry args={[18, 18]} />
    <meshStandardMaterial color="#f0f9ff" roughness={0.1} metalness={0.1} />
    <gridHelper args={[18, 18, '#38bdf8', '#e0f2fe']} rotation={[-Math.PI / 2, 0, 0]} />
  </mesh>
);

interface SceneProps {
  onSelectMachine: (machine: MachineData | null) => void;
  selectedMachineId: string | null;
}

export const Scene: React.FC<SceneProps> = ({ onSelectMachine, selectedMachineId }) => {
  return (
    <Canvas shadows className="w-full h-full bg-sky-50">
      {/* Isometric Camera */}
      <OrthographicCamera 
        makeDefault 
        position={[20, 20, 20]} 
        zoom={40} 
        near={-50} 
        far={200}
        onUpdate={c => c.lookAt(0, 0, 0)}
      />

      {/* Lighting - Clean & Bluish */}
      <ambientLight intensity={0.7} color="#e0f2fe" />
      <pointLight position={[10, 10, 10]} intensity={0.8} castShadow color="#ffffff" />
      <pointLight position={[-10, 10, -10]} intensity={0.8} color="#38bdf8" />
      <pointLight position={[0, 20, 0]} intensity={0.5} color="#0ea5e9" />

      {/* Environment */}
      <group position={[0, -0.5, 0]}>
        <Floor />
        {MACHINES.map((machine) => (
          <MachineNode
            key={machine.id}
            data={machine}
            isSelected={selectedMachineId === machine.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelectMachine(machine);
            }}
          />
        ))}
      </group>

      <ContactShadows position={[0, -1, 0]} opacity={0.2} scale={20} blur={2} far={4.5} color="#0f172a" />
      
      {/* Click background to deselect */}
      <mesh 
        position={[0, -0.9, 0]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        visible={false}
        onClick={() => onSelectMachine(null)}
      >
        <planeGeometry args={[100, 100]} />
      </mesh>
    </Canvas>
  );
};
