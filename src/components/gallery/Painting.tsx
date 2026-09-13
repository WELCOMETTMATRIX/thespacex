import { useEffect, useState } from "react";
import * as THREE from "three";
import type { Artwork } from "@/lib/gallery-types";

const loader = new THREE.TextureLoader();
loader.setCrossOrigin("anonymous");

const cache = new Map<string, THREE.Texture>();

function useArtTexture(url: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(() => cache.get(url) ?? null);

  useEffect(() => {
    let alive = true;
    const cached = cache.get(url);
    if (cached) {
      setTexture(cached);
      return;
    }
    loader.load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        cache.set(url, t);
        if (alive) setTexture(t);
      },
      undefined,
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [url]);

  return texture;
}

type Props = {
  artwork: Artwork;
  position: [number, number, number];
  rotationY: number;
  highlighted: boolean;
};

export function Painting({ artwork, position, rotationY, highlighted }: Props) {
  const texture = useArtTexture(artwork.image);
  const W = 2.2;
  const H = 2.2;

  return (
    <group position={position} rotation-y={rotationY}>
      {/* frame */}
      <mesh position={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[W + 0.26, H + 0.26, 0.12]} />
        <meshStandardMaterial color="#1b1b1e" roughness={0.5} metalness={0.15} />
      </mesh>
      {/* mat board */}
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[W + 0.12, H + 0.12]} />
        <meshStandardMaterial color="#f7f5f1" roughness={0.9} />
      </mesh>
      {/* canvas */}
      <mesh position={[0, 0, 0.02]} userData={{ artworkId: artwork.id }}>
        <planeGeometry args={[W, H]} />
        {texture ? (
          <meshBasicMaterial key="art" map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial key="blank" color="#dcd9d3" roughness={0.9} />
        )}
      </mesh>
      {/* highlight glow when focused */}
      {highlighted && (
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[W + 0.3, H + 0.3]} />
          <meshBasicMaterial color="#7cc0ff" transparent opacity={0.16} />
        </mesh>
      )}
      {/* picture light */}
      <mesh position={[0, H / 2 + 0.42, 0.28]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 10]} />
        <meshStandardMaterial color="#c9c4ba" metalness={0.6} roughness={0.4} />
      </mesh>
      <spotLight
        position={[0, H / 2 + 1.1, 1.1]}
        target-position={[0, 0, 0]}
        angle={0.55}
        penumbra={0.8}
        intensity={7}
        distance={7}
        color="#fff6e8"
      />
    </group>
  );
}
