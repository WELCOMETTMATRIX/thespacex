import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, AdaptiveDpr } from "@react-three/drei";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getCollectionRoom, getGalleryPage } from "@/lib/opensea.functions";
import { ROOM_DEPTH, type Artwork, type GalleryPage, type Room } from "@/lib/gallery-types";
import { Museum } from "./Museum";
import { Player } from "./Player";
import { HUD } from "./HUD";
import { input, requestLook, useGalleryInput } from "./input";

function Teleport({ signal }: { signal: number }) {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(0, 1.7, ROOM_DEPTH / 2 - 2);
    input.yaw = 0;
    input.pitch = 0;
  }, [signal, camera]);
  return null;
}

export function GalleryCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const fetchPage = useServerFn(getGalleryPage);
  const fetchCollection = useServerFn(getCollectionRoom);

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Artwork | null>(null);
  const [playerRoom, setPlayerRoom] = useState(0);
  const [entered, setEntered] = useState(false);
  const [pinned, setPinned] = useState<Room[]>([]);
  const [teleport, setTeleport] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);

  const query = useInfiniteQuery({
    queryKey: ["opensea-gallery"],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => fetchPage({ data: { cursor: pageParam } }),
    getNextPageParam: (last: GalleryPage) => last.next,
    staleTime: 5 * 60_000,
  });

  const rooms = useMemo<Room[]>(
    () => [...pinned, ...(query.data?.pages.flatMap((p) => p.rooms) ?? [])],
    [pinned, query.data],
  );

  const artworkById = useMemo(() => {
    const map = new Map<string, Artwork>();
    for (const r of rooms) for (const a of r.artworks) map.set(a.id, a);
    return map;
  }, [rooms]);

  // infinite: keep at least two rooms of runway ahead of the visitor
  useEffect(() => {
    if (
      rooms.length > 0 &&
      playerRoom >= rooms.length - 2 &&
      query.hasNextPage &&
      !query.isFetchingNextPage
    ) {
      void query.fetchNextPage();
    }
  }, [playerRoom, rooms.length, query]);

  const focusRef = useRef<string | null>(null);
  focusRef.current = focusedId;

  const handleSelect = useCallback(() => {
    const id = focusRef.current;
    if (!id) return;
    const art = artworkById.get(id);
    if (!art) return;
    setSelected(art);
    if (document.pointerLockElement) document.exitPointerLock();
  }, [artworkById]);

  useGalleryInput(containerRef, handleSelect);

  // Leaving pointer lock (Esc) returns to the entrance overlay.
  useEffect(() => {
    const onChange = () => {
      if (!document.pointerLockElement) setEntered(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEntered(false);
    };
    document.addEventListener("pointerlockchange", onChange);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerlockchange", onChange);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // touch look
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let last: { x: number; y: number } | null = null;
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) last = { x: t.clientX, y: t.clientY };
    };
    const move = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !last) return;
      input.yaw -= (t.clientX - last.x) * 0.005;
      input.pitch = Math.max(-1.2, Math.min(1.2, input.pitch - (t.clientY - last.y) * 0.005));
      last = { x: t.clientX, y: t.clientY };
    };
    const end = () => (last = null);
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: true });
    el.addEventListener("touchend", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
    };
  }, []);

  const onSearch = useCallback(
    async (slug: string) => {
      setSearchError(null);
      const res = await fetchCollection({ data: { slug } });
      if (res.rooms.length === 0) {
        setSearchError(res.error ?? "Collection not found");
        return;
      }
      setPinned(res.rooms);
      setPlayerRoom(0);
      setTeleport((t) => t + 1);
    },
    [fetchCollection],
  );

  const apiError = query.data?.pages[0]?.error ?? (query.error ? "Could not reach OpenSea" : null);

  return (
    <div ref={containerRef} className="fixed inset-0 cursor-none bg-background">
      <Canvas shadows camera={{ position: [0, 1.7, ROOM_DEPTH / 2 - 2], fov: 68 }} dpr={[1, 1.8]}>
        <color attach="background" args={["#f6f5f2"]} />
        <fog attach="fog" args={["#f2f1ee", 22, 70]} />
        <ambientLight intensity={0.75} />
        <hemisphereLight args={["#ffffff", "#e6e2da", 0.7]} />
        <directionalLight position={[6, 12, 6]} intensity={0.8} />
        <Environment>
          <Lightformer intensity={1.6} position={[0, 6, 0]} scale={[12, 12, 1]} />
          <Lightformer
            intensity={0.8}
            color="#e9e5dd"
            position={[-6, 2, -2]}
            rotation-y={Math.PI / 2}
            scale={[24, 3, 1]}
          />
        </Environment>
        <Museum rooms={rooms} focusedId={focusedId} playerRoom={playerRoom} />
        <Player roomCount={rooms.length} onFocus={setFocusedId} onRoom={setPlayerRoom} />
        <Teleport signal={teleport} />
        <AdaptiveDpr pixelated />
      </Canvas>

      <HUD
        rooms={rooms}
        currentRoom={rooms[playerRoom]}
        focused={focusedId ? (artworkById.get(focusedId) ?? null) : null}
        selected={selected}
        onClose={() => setSelected(null)}
        onSearch={(slug) => void onSearch(slug)}
        loading={query.isFetching}
        error={searchError ?? apiError}
        locked={entered}
        onEnter={() => {
          setEntered(true);
          void requestLook(containerRef.current);
        }}
        onJoy={(x, y) => {
          input.joy.x = x;
          input.joy.y = y;
        }}
      />
    </div>
  );
}
