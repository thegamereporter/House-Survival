import { useSphere } from "@react-three/cannon";
import { PointerLockControls, useKeyboardControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useGameStore } from "../store";
import { playSound } from "../services/audioService";
import { getSocket } from "../socket";

const JUMP_FORCE = 4;
const SPEED = 5;

export const Player = () => {
  const { camera } = useThree();
  const roomId = useGameStore(state => state.roomId);
  const [ref, api] = useSphere(() => ({
    mass: 1,
    type: "Dynamic",
    position: [0, 2, 20], // Spawn in front yard
    args: [1],
    fixedRotation: true,
  }));

  const position = useRef([0, 0, 0]);
  useEffect(() => api.position.subscribe((p) => (position.current = p)), [api.position]);

  const velocity = useRef([0, 0, 0]);
  useEffect(() => api.velocity.subscribe((v) => (velocity.current = v)), [api.velocity]);

  const { 
    flashlightOn, 
    toggleFlashlight, 
    setFlashlightBattery, 
    activeWeapon, 
    setActiveWeapon 
  } = useGameStore();

  const [isAttacking, setIsAttacking] = useState(false);
  const weaponRef = useRef<THREE.Group>(null);
  const [, getKeys] = useKeyboardControls();

  // Throttled multiplayer update
  const lastUpdate = useRef(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'f') {
        toggleFlashlight();
        playSound('flashlight');
      }
      if (e.key.toLowerCase() === 'v') {
        setActiveWeapon(activeWeapon === 'knife' ? 'axe' : 'knife');
        playSound('creak');
      }
    };
    const handleMouseDown = () => {
      setIsAttacking(true);
      setTimeout(() => setIsAttacking(false), 200);
      playSound('footstep'); 
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [toggleFlashlight, activeWeapon, setActiveWeapon]);

  useFrame((state, delta) => {
    const { forward, backward, left, right, jump } = getKeys();

    const direction = new THREE.Vector3();
    const frontVector = new THREE.Vector3(0, 0, Number(backward) - Number(forward));
    const sideVector = new THREE.Vector3(Number(left) - Number(right), 0, 0);

    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(SPEED)
      .applyEuler(camera.rotation);

    api.velocity.set(direction.x, velocity.current[1], direction.z);

    if (jump && Math.abs(velocity.current[1]) < 0.05) {
      api.velocity.set(velocity.current[0], JUMP_FORCE, velocity.current[2]);
    }

    camera.position.set(position.current[0], position.current[1] + 1.2, position.current[2]);

    // Flashlight battery drain
    if (flashlightOn) {
      setFlashlightBattery((prev) => Math.max(0, prev - delta * 0.01));
    }

    // Animation logic for weapon
    if (weaponRef.current) {
      weaponRef.current.position.y = THREE.MathUtils.lerp(
        weaponRef.current.position.y,
        isAttacking ? -0.4 : -0.6,
        0.2
      );
      weaponRef.current.rotation.x = THREE.MathUtils.lerp(
        weaponRef.current.rotation.x,
        isAttacking ? -0.5 : 0,
        0.2
      );
    }

    // Multiplayer emit
    const now = Date.now();
    if (now - lastUpdate.current > 50) {
      const socket = getSocket();
      if (socket) {
        socket.emit("update-player", {
          roomId,
          position: position.current,
          rotation: [camera.rotation.x, camera.rotation.y, camera.rotation.z],
          activeWeapon
        });
      }
      lastUpdate.current = now;
    }
  });

  return (
    <>
      <PointerLockControls />
      <mesh ref={ref} visible={false}>
        <sphereGeometry args={[1]} />
      </mesh>
      
      <group position={[0, 0, 0]}>
        <primitive object={camera}>
          <spotLight
            position={[0.5, -0.3, -0.1]}
            angle={0.4}
            penumbra={0.5}
            intensity={flashlightOn ? 30 : 0}
            distance={20}
            shadow-mapSize={[1024, 1024]}
            castShadow
          />
          
          <group ref={weaponRef} position={[0.5, -0.6, -1]}>
             <mesh rotation={[0, Math.PI / 2, 0]}>
               {activeWeapon === 'knife' ? (
                 <boxGeometry args={[0.02, 0.08, 0.4]} />
               ) : (
                 <boxGeometry args={[0.05, 0.2, 0.5]} />
               )}
               <meshStandardMaterial color={activeWeapon === 'knife' ? "#aaa" : "#555"} metalness={0.8} roughness={0.2} />
             </mesh>
             <mesh position={[0, -0.2, 0]}>
               <boxGeometry args={[0.05, 0.3, 0.05]} />
               <meshStandardMaterial color="#422" />
             </mesh>
          </group>
        </primitive>
      </group>
    </>
  );
};
