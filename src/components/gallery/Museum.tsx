import { useMemo } from "react";
import { Painting } from "./Painting";
import { HALL_HALF_WIDTH, PER_WALL, ROOM_DEPTH, type Room } from "@/lib/gallery-types";

const WALL_HEIGHT = 5;

function RoomShell({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      {/* left wall */}
      <mesh position={[-HALL_HALF_WIDTH, WALL_HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[0.4, WALL_HEIGHT, ROOM_DEPTH]} />
        <meshStandardMaterial color="#f4f2ee" roughness={0.95} />
      </mesh>
      {/* right wall */}
      <mesh position={[HALL_HALF_WIDTH, WALL_HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[0.4, WALL_HEIGHT, ROOM_DEPTH]} />
        <meshStandardMaterial color="#f4f2ee" roughness={0.95} />
      </mesh>
      {/* skirting */}
      <mesh position={[-HALL_HALF_WIDTH + 0.24, 0.09, 0]}>
        <boxGeometry args={[0.1, 0.18, ROOM_DEPTH]} />
        <meshStandardMaterial color="#e2ded6" roughness={0.8} />
      </mesh>
      <mesh position={[HALL_HALF_WIDTH - 0.24, 0.09, 0]}>
        <boxGeometry args={[0.1, 0.18, ROOM_DEPTH]} />
        <meshStandardMaterial color="#e2ded6" roughness={0.8} />
      </mesh>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[HALL_HALF_WIDTH * 2, ROOM_DEPTH]} />
        <meshStandardMaterial color="#ecebe7" roughness={0.35} metalness={0.05} />
      </mesh>
      {/* runner carpet */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
        <planeGeometry args={[3.2, ROOM_DEPTH]} />
        <meshStandardMaterial color="#dad5cc" roughness={0.95} />
      </mesh>
      {/* ceiling */}
      <mesh rotation-x={Math.PI / 2} position={[0, WALL_HEIGHT, 0]}>
        <planeGeometry args={[HALL_HALF_WIDTH * 2, ROOM_DEPTH]} />
        <meshStandardMaterial color="#fbfaf8" roughness={1} />
      </mesh>
      {/* light strip */}
      <mesh rotation-x={Math.PI / 2} position={[0, WALL_HEIGHT - 0.02, 0]}>
        <planeGeometry args={[1.6, ROOM_DEPTH - 3]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight position={[0, WALL_HEIGHT - 0.6, 0]} intensity={12} distance={16} />
      {/* doorway arch between rooms */}
      <mesh position={[0, WALL_HEIGHT - 0.7, ROOM_DEPTH / 2]}>
        <boxGeometry args={[HALL_HALF_WIDTH * 2, 1.4, 0.35]} />
        <meshStandardMaterial color="#efedE8" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function Museum({
  rooms,
  focusedId,
  playerRoom,
}: {
  rooms: Room[];
  focusedId: string | null;
  playerRoom: number;
}) {
  const visible = useMemo(
    () =>
      rooms
        .map((room, i) => ({ room, i }))
        .filter(({ i }) => i >= playerRoom - 1 && i <= playerRoom + 2),
    [rooms, playerRoom],
  );

  return (
    <group>
      {visible.map(({ room, i }) => {
        const z = -i * ROOM_DEPTH;
        return (
          <group key={`${room.slug}-${i}`}>
            <RoomShell z={z} />
            {room.artworks.slice(0, PER_WALL * 2).map((art, k) => {
              const side = k % 2 === 0 ? -1 : 1;
              const slot = Math.floor(k / 2);
              const localZ = z + ROOM_DEPTH / 2 - 3 - slot * ((ROOM_DEPTH - 6) / (PER_WALL - 1));
              return (
                <Painting
                  key={art.id}
                  artwork={art}
                  position={[side * (HALL_HALF_WIDTH - 0.25), 2.1, localZ]}
                  rotationY={side === -1 ? Math.PI / 2 : -Math.PI / 2}
                  highlighted={focusedId === art.id}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
