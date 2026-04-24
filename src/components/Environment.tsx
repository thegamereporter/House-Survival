import { useBox, usePlane } from "@react-three/cannon";
import { HOUSE_SIZE, WALL_HEIGHT, YARD_SIZE } from "../types";
import { useGameStore } from "../store";
import { playSound } from "../services/audioService";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const Wall = ({ position, rotation, size }: { position: [number, number, number], rotation?: [number, number, number], size: [number, number, number] }) => {
  const [ref] = useBox(() => ({ type: "Static", position, rotation, args: size }));
  return (
    <mesh ref={ref} receiveShadow castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#222" roughness={1} />
    </mesh>
  );
};

const Floor = ({ position, size, color = "#111" }: { position: [number, number, number], size: [number, number], color?: string }) => {
  const [ref] = usePlane(() => ({ rotation: [-Math.PI / 2, 0, 0], position, type: "Static" }));
  return (
    <mesh ref={ref} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
};

const Furniture = ({ position, size, color = "#422" }: { position: [number, number, number], size: [number, number, number], color?: string }) => {
  const [ref] = useBox(() => ({ type: "Static", position, args: size }));
  return (
    <mesh ref={ref} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
};

const LightSwitch = ({ position, room }: { position: [number, number, number], room: 'basement' | 'kitchen' | 'upstairs' }) => {
  const toggleLight = useGameStore(state => state.toggleLight);
  const generatorOn = useGameStore(state => state.generatorOn);
  
  return (
    <mesh position={position} onClick={() => toggleLight(room)}>
      <boxGeometry args={[0.1, 0.1, 0.02]} />
      <meshStandardMaterial color={generatorOn ? "#fff" : "#333"} emissive={generatorOn ? "#fff" : "#000"} emissiveIntensity={0.5} />
    </mesh>
  );
};

const FlickeringLight = ({ position, intensity, color, distance }: { position: [number, number, number], intensity: number, color: string, distance: number }) => {
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity = intensity * (0.8 + Math.random() * 0.4);
    }
  });
  return <pointLight ref={lightRef} position={position} intensity={intensity} color={color} distance={distance} castShadow />;
};

export const Environment = () => {
  const { generatorOn, kitchenLightOn, basementLightOn, upstairsLightOn } = useGameStore();
  const setDialogue = useGameStore(state => state.setDialogue);

  return (
    <group>
      {/* Ground */}
      <Floor position={[0, 0, 0]} size={[YARD_SIZE * 2, YARD_SIZE * 2]} color="#050505" />

      {/* House Frame */}
      <Wall position={[0, WALL_HEIGHT / 2, -HOUSE_SIZE / 2]} size={[HOUSE_SIZE, WALL_HEIGHT, 0.5]} /> {/* Back */}
      <Wall position={[HOUSE_SIZE / 2, WALL_HEIGHT / 2, 0]} size={[0.5, WALL_HEIGHT, HOUSE_SIZE]} />  {/* Right */}
      <Wall position={[-HOUSE_SIZE / 2, WALL_HEIGHT / 2, 0]} size={[0.5, WALL_HEIGHT, HOUSE_SIZE]} /> {/* Left */}
      <Wall position={[HOUSE_SIZE / 4 + 1, WALL_HEIGHT / 2, HOUSE_SIZE / 2]} size={[HOUSE_SIZE / 2 - 2, WALL_HEIGHT, 0.5]} /> {/* Front Right */}
      <Wall position={[-HOUSE_SIZE / 4 - 1, WALL_HEIGHT / 2, HOUSE_SIZE / 2]} size={[HOUSE_SIZE / 2 - 2, WALL_HEIGHT, 0.5]} /> {/* Front Left */}

      {/* Internal Walls */}
      <Wall position={[0, WALL_HEIGHT / 2, -2]} size={[HOUSE_SIZE, WALL_HEIGHT, 0.2]} /> 

      {/* Ground Floor (Segmented for stairs) */}
      <Wall position={[-(HOUSE_SIZE/4), 0, 0]} size={[HOUSE_SIZE/2, 0.1, HOUSE_SIZE]} />
      <Wall position={[HOUSE_SIZE/4 + 1, 0, 2]} size={[HOUSE_SIZE/2 - 2, 0.1, HOUSE_SIZE - 4]} />
      <Wall position={[HOUSE_SIZE/4 + 1, 0, -3.5]} size={[HOUSE_SIZE/2 - 2, 0.1, 3]} />
      
      {/* Upstairs Floor */}
      <Wall position={[0, WALL_HEIGHT - 0.1, 0]} size={[HOUSE_SIZE, 0.2, HOUSE_SIZE]} />
      
      {/* Basement */}
      <Wall position={[0, -2.5, -5]} size={[HOUSE_SIZE, 0.1, HOUSE_SIZE]} /> {/* Basement Floor */}
      
      {/* Stairs to Basement */}
      {[...Array(10)].map((_, i) => (
        <Wall key={`stair-${i}`} position={[HOUSE_SIZE / 4, -0.4 - i * 0.25, -2 + i * 0.4]} size={[2, 0.1, 0.6]} />
      ))}
      <Wall position={[HOUSE_SIZE / 4, -1.5, 2]} size={[3, 3, 0.2]} rotation={[0, 0, 0]} /> {/* Privacy wall for stairs */}

      {/* Furniture */}
      <Furniture position={[-3, 0.5, -4]} size={[2, 1, 1]} /> {/* Kitchen Counter */}
      <Furniture position={[3, 0.5, -4]} size={[1, 1, 1]} color="#ccc" /> {/* Fridge */}
      <Furniture position={[0, 0.5, 0]} size={[1.5, 0.8, 2.5]} /> {/* Dining Table */}

      {/* Basement Furniture */}
      <Furniture position={[0, -2.4, -6]} size={[2, 0.2, 2]} color="#111" /> {/* Old Rug */}
      <Furniture position={[-4, -2, -6]} size={[1, 2, 1]} color="#333" /> {/* Storage Crate */}
      <LightSwitch position={[-HOUSE_SIZE / 2 + 0.1, 1.5, -1]} room="kitchen" />
      <LightSwitch position={[0, 1.5, -HOUSE_SIZE / 2 + 0.1]} room="basement" />

      {/* Fence */}
      <Wall position={[0, 1, -YARD_SIZE]} size={[YARD_SIZE * 2, 2, 0.2]} />
      <Wall position={[0, 1, YARD_SIZE]} size={[YARD_SIZE * 2, 2, 0.2]} />
      <Wall position={[YARD_SIZE, 1, 0]} size={[0.2, 2, YARD_SIZE * 2]} />
      <Wall position={[-YARD_SIZE, 1, 0]} size={[0.2, 2, YARD_SIZE * 2]} />

      {/* House Entrance Trigger (Invisible) */}
      <mesh position={[0, 1, HOUSE_SIZE / 2]} onClick={() => {
        // This is a simple mock for spatial trigger
        setDialogue({
          sender: "Command",
          text: "You're inside. Stay quiet. The acoustic signature of the entities is high in the upstairs foyer.",
          timestamp: Date.now()
        });
        setTimeout(() => setDialogue(null), 5000);
      }}>
        <boxGeometry args={[2, 2, 0.5]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      
      {/* Interactive Objects */}
      <Generator />

      {/* Lights */}
      {generatorOn && kitchenLightOn && <FlickeringLight position={[-3, 3, -1]} intensity={20} color="#ffd" distance={15} />}
      {generatorOn && basementLightOn && <FlickeringLight position={[0, -1, -5]} intensity={20} color="#ffd" distance={15} />}
      {generatorOn && upstairsLightOn && <FlickeringLight position={[0, 7, 0]} intensity={20} color="#ffd" distance={20} />}
      
      <ambientLight intensity={0.1} />
    </group>
  );
};

const Generator = () => {
  const { generatorOn, setGeneratorOn } = useGameStore();
  const setDialogue = useGameStore(state => state.setDialogue);
  const [ref] = useBox(() => ({ type: "Static", position: [0, -2, -5], args: [1, 1, 1] }));

  return (
    <mesh 
      ref={ref} 
      onClick={() => {
        if (!generatorOn) {
          setGeneratorOn(true);
          playSound('generator');
          setDialogue({
            sender: "Command",
            text: "Good work. The grids are humming. Now, keep that flashlight ready... the light will only agitate them.",
            timestamp: Date.now()
          });
          setTimeout(() => setDialogue(null), 6000);
        }
      }}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={generatorOn ? "#0f0" : "#500"} />
    </mesh>
  );
};
