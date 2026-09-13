import { useEffect, useMemo, useState } from "react";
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

export function formatPrice(price: number | null, currency: string) {
  if (price === null) return "Price unavailable";
  const digits = price >= 100 ? 0 : price >= 1 ? 2 : 3;
  return `${price.toFixed(digits)} ${currency}`;
}

/** Museum wall label: name, live price and a small price chart, drawn on a canvas. */
function usePlaqueTexture(artwork: Artwork) {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const W = 512;
    const H = 256;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#faf9f6";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#1b1b1e";
    ctx.font = "600 30px Helvetica, Arial, sans-serif";
    const title = artwork.name.length > 22 ? `${artwork.name.slice(0, 21)}…` : artwork.name;
    ctx.fillText(title, 24, 48);

    ctx.fillStyle = "#7a756c";
    ctx.font = "20px Helvetica, Arial, sans-serif";
    ctx.fillText(artwork.listed ? "Listed price" : "Collection floor", 24, 80);

    ctx.fillStyle = "#111113";
    ctx.font = "700 44px Helvetica, Arial, sans-serif";
    ctx.fillText(formatPrice(artwork.price, artwork.currency), 24, 130);

    // sparkline
    const pts = artwork.history;
    const x0 = 24;
    const y0 = 160;
    const cw = W - 48;
    const ch = 66;
    ctx.strokeStyle = "#e0dcd4";
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, y0, cw, ch);

    if (pts.length >= 2) {
      const values = pts.map((p) => p.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const span = max - min || max || 1;
      const px = (i: number) => x0 + (i / (pts.length - 1)) * cw;
      const py = (v: number) => y0 + ch - ((v - min) / span) * (ch - 12) - 6;

      ctx.beginPath();
      ctx.moveTo(px(0), py(values[0]!));
      values.forEach((v, i) => ctx.lineTo(px(i), py(v)));
      const rising = values[values.length - 1]! >= values[0]!;
      ctx.strokeStyle = rising ? "#2f855a" : "#c53030";
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.lineTo(px(values.length - 1), y0 + ch);
      ctx.lineTo(px(0), y0 + ch);
      ctx.closePath();
      ctx.fillStyle = rising ? "rgba(47,133,90,0.12)" : "rgba(197,48,48,0.12)";
      ctx.fill();

      ctx.fillStyle = "#9a958c";
      ctx.font = "18px Helvetica, Arial, sans-serif";
      ctx.fillText(pts[0]!.label, x0 + 2, y0 - 6);
      const lastLabel = pts[pts.length - 1]!.label;
      ctx.fillText(lastLabel, x0 + cw - ctx.measureText(lastLabel).width - 2, y0 - 6);
    } else {
      ctx.fillStyle = "#b4afa6";
      ctx.font = "20px Helvetica, Arial, sans-serif";
      ctx.fillText("No price history", x0 + 12, y0 + 40);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [artwork]);
}

type Props = {
  artwork: Artwork;
  position: [number, number, number];
  rotationY: number;
  highlighted: boolean;
};

export function Painting({ artwork, position, rotationY, highlighted }: Props) {
  const texture = useArtTexture(artwork.image);
  const plaque = usePlaqueTexture(artwork);
  const W = 2.2;
  const H = 2.2;

  useEffect(() => () => plaque?.dispose(), [plaque]);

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
      {/* price + chart plaque */}
      {plaque && (
        <group position={[0, -H / 2 - 0.52, 0.03]}>
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.46, 0.76]} />
            <meshStandardMaterial color="#e8e4dc" roughness={0.9} />
          </mesh>
          <mesh userData={{ artworkId: artwork.id }}>
            <planeGeometry args={[1.4, 0.7]} />
            <meshBasicMaterial map={plaque} toneMapped={false} />
          </mesh>
        </group>
      )}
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
