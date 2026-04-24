import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/cannon";
import { KeyboardControls, Sky, Stars } from "@react-three/drei";
import { Suspense, useMemo, useState, useEffect } from "react";
import { Player } from "./components/Player";
import { Environment } from "./components/Environment";
import { Monsters } from "./components/Entities";
import { HUD } from "./components/UI";
import { useGameStore } from "./store";
import { Multiplayer } from "./components/Multiplayer";
import { initSocket } from "./socket";

export default function App() {
  const [started, setStarted] = useState(false);
  const [roomInput, setRoomInput] = useState("lobby");
  const { isGameOver, setRoomId, setDialogue } = useGameStore();

  const handleStart = () => {
    setRoomId(roomInput);
    initSocket(roomInput);
    setStarted(true);
  };

  useEffect(() => {
    if (started) {
      // Trigger initial radio dialogue
      setTimeout(() => {
        setDialogue({
          sender: "Command",
          text: "Agent, do you read me? The estate is off-grid. Restore that generator in the basement immediately. Watch your battery... and stay out of the shadows.",
          timestamp: Date.now()
        });
        setTimeout(() => setDialogue(null), 8000);
      }, 2000);
    }
  }, [started, setDialogue]);

  const keyMap = useMemo(() => [
    { name: "forward", keys: ["ArrowUp", "KeyW"] },
    { name: "backward", keys: ["ArrowDown", "KeyS"] },
    { name: "left", keys: ["ArrowLeft", "KeyA"] },
    { name: "right", keys: ["ArrowRight", "KeyD"] },
    { name: "jump", keys: ["Space"] },
  ], []);

  if (!started) {
    return (
      <div className="w-full h-screen bg-black flex flex-col items-center justify-center text-neutral-300 font-serif gap-12 p-12 text-center relative overflow-hidden">
        <div className="absolute inset-0 vignette z-10" />
        <div className="absolute inset-0 noise z-20" />
        
        <div className="z-30 space-y-6">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-700 animate-pulse" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 font-sans font-bold">A Psychological Simulation</span>
          </div>
          <h1 className="text-7xl font-bold tracking-tight text-neutral-100 italic">Shadows of the Estate</h1>
          <p className="max-w-md mx-auto text-neutral-500 leading-relaxed italic">
            The power has long since failed. The entities have claimed the hallway. 
            Find the generator in the basement... if you can bear the dark.
          </p>
        </div>

        <div className="z-30 flex flex-col gap-4">
          <input 
            type="text" 
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 px-4 py-2 text-center text-neutral-100 focus:outline-none focus:border-red-900 transition-colors tracking-widest uppercase text-xs"
            placeholder="ENTER ROOM ID"
          />
          <button 
            onClick={handleStart}
            className="px-16 py-5 border border-neutral-800 bg-neutral-900/50 hover:bg-neutral-800 hover:text-white hover:border-neutral-700 transition-all duration-700 uppercase tracking-[0.5em] text-[10px] font-sans font-bold cursor-pointer group"
          >
            <span className="group-hover:tracking-[0.6em] transition-all duration-700">Enter the Estate</span>
          </button>
        </div>

        <div className="absolute bottom-16 z-30 flex items-center space-x-12 opacity-20 text-[9px] uppercase tracking-widest font-sans font-bold text-neutral-400">
          <div className="flex items-center space-x-2">
            <span className="text-neutral-600">Motion</span>
            <span>WASD</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-neutral-600">Lume</span>
            <span>F Key</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-neutral-600">Arm</span>
            <span>V Key</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-neutral-600">Lobby</span>
            <span>Multiplayer</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <KeyboardControls map={keyMap}>
      <div className="w-full h-screen bg-black overflow-hidden flex flex-col">
        <div className="flex-grow relative">
          <Canvas shadows camera={{ fov: 45, position: [0, 5, 20] }}>
            <Suspense fallback={null}>
              <Sky sunPosition={[100, 10, 100]} />
              <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
              <Physics gravity={[0, -9.81, 0]}>
                <Player />
                <Environment />
                <Monsters />
                <Multiplayer />
              </Physics>
            </Suspense>
          </Canvas>
          <HUD />
        </div>
      </div>
    </KeyboardControls>
  );
}
