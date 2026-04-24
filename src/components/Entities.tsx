import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { useGameStore } from "../store";
import { playSound } from "../services/audioService";

export const Monsters = () => {
  const [monsterPos, setMonsterPos] = useState<[number, number, number] | null>(null);
  const { triggerJumpscare } = useGameStore();
  const monsterRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      // Monsters appear randomly either in the yard or house
      if (Math.random() > 0.7) {
        const x = (Math.random() - 0.5) * 40;
        const z = (Math.random() - 0.5) * 40;
        setMonsterPos([x, 1, z]);
        
        // Disappear after a few seconds
        setTimeout(() => setMonsterPos(null), 2000 + Math.random() * 3000);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useFrame((state) => {
    if (monsterRef.current && monsterPos) {
      // Look at player
      monsterRef.current.lookAt(state.camera.position);

      // Check distance for jumpscare
      const dist = state.camera.position.distanceTo(new THREE.Vector3(...monsterPos));
      if (dist < 4) {
        triggerJumpscare();
        playSound('jumpscare');
        setMonsterPos(null);
      }
    }
  });

  if (!monsterPos) return null;

  return (
    <mesh ref={monsterRef} position={monsterPos}>
      <boxGeometry args={[0.8, 2, 0.8]} />
      <meshStandardMaterial color="black" emissive="red" emissiveIntensity={0.5} />
      {/* Glowing eyes */}
      <mesh position={[0.2, 0.6, 0.4]}>
        <sphereGeometry args={[0.05]} />
        <meshBasicMaterial color="red" />
      </mesh>
      <mesh position={[-0.2, 0.6, 0.4]}>
        <sphereGeometry args={[0.05]} />
        <meshBasicMaterial color="red" />
      </mesh>
    </mesh>
  );
};
