import { useGameStore } from "../store";
import { PlayerData } from "../types";

const RemotePlayer = ({ data }: { data: PlayerData }) => {
  return (
    <group position={data.position} rotation={data.rotation}>
      {/* Body */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[0.5, 2, 0.5]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 2.2, 0]}>
        <sphereGeometry args={[0.25]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      {/* Weapon */}
      <mesh position={[0.4, 0.8, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
         {data.activeWeapon === 'knife' ? (
           <boxGeometry args={[0.02, 0.08, 0.4]} />
         ) : (
           <boxGeometry args={[0.05, 0.2, 0.5]} />
         )}
         <meshStandardMaterial color="#aaa" />
      </mesh>
    </group>
  );
};

export const Multiplayer = () => {
  const remotePlayers = useGameStore(state => state.remotePlayers);

  return (
    <>
      {Object.values(remotePlayers).map((player) => (
        <RemotePlayer key={player.id} data={player} />
      ))}
    </>
  );
};
