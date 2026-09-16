import { useState } from "react";
import { ExternalLink, Loader2, Search, X, Compass } from "lucide-react";
import type { Artwork, Room } from "@/lib/gallery-types";
import { formatPrice } from "./Painting";
import { PriceChart } from "./PriceChart";

type Props = {
  rooms: Room[];
  currentRoom: Room | undefined;
  focused: Artwork | null;
  selected: Artwork | null;
  onClose: () => void;
  onSearch: (slug: string) => void;
  loading: boolean;
  error: string | null;
  locked: boolean;
  onEnter: () => void;
  onJoy: (x: number, y: number) => void;
};

export function HUD({
  rooms,
  currentRoom,
  focused,
  selected,
  onClose,
  onSearch,
  loading,
  error,
  locked,
  onEnter,
  onJoy,
}: Props) {
  const [query, setQuery] = useState("");

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none">
      {/* top bar */}
      <div className="flex items-start justify-between gap-4 p-4 md:p-6">
        <div className="rounded-xl border border-border/60 bg-card/80 px-4 py-3 shadow-sm backdrop-blur">
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            OpenSea Metaverse Gallery
          </p>
          <h1 className="mt-1 max-w-[16rem] truncate text-lg font-semibold text-foreground">
            {currentRoom?.name ?? "Entrance Hall"}
          </h1>
          <p className="text-xs text-muted-foreground">
            Wing {rooms.length ? Math.min(rooms.length, rooms.length) : 0} rooms loaded
            {loading && " · loading more"}
          </p>
        </div>

        <form
          className="pointer-events-auto flex items-center gap-2 rounded-xl border border-border/60 bg-card/80 p-2 shadow-sm backdrop-blur"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) onSearch(query.trim());
          }}
        >
          <Search className="ml-1 size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to collection slug"
            className="w-40 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground md:w-56"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Go
          </button>
        </form>
      </div>

      {/* crosshair + focus label */}
      {locked && !selected && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="mx-auto size-1.5 rounded-full bg-foreground/60" />
          {focused && (
            <div className="mt-4 rounded-lg border border-border/60 bg-card/85 px-3 py-2 backdrop-blur">
              <p className="text-sm font-medium text-foreground">{focused.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {focused.collectionName} · click or press E to inspect
              </p>
            </div>
          )}
        </div>
      )}

      {/* enter overlay */}
      {!locked && !selected && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-background/45 backdrop-blur-[2px]">
          <button
            onClick={onEnter}
            className="group rounded-2xl border border-border bg-card px-8 py-7 text-center shadow-lg transition-transform hover:-translate-y-0.5"
          >
            <Compass className="mx-auto size-7 text-muted-foreground transition-colors group-hover:text-foreground" />
            <p className="mt-3 text-lg font-semibold text-foreground">Enter the gallery</p>
            <p className="mt-1 text-sm text-muted-foreground">
              WASD / arrows to walk · move or drag the mouse to look · shift to sprint
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Click or E on a piece to inspect · Esc to release the cursor
            </p>
          </button>
        </div>
      )}

      {/* artwork detail */}
      {selected && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-background/60 p-4 backdrop-blur-sm">
          <div className="grid w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl md:grid-cols-[1.1fr_1fr]">
            <img
              src={selected.image}
              alt={selected.name}
              className="h-56 w-full bg-muted object-cover md:h-full"
            />
            <div className="flex flex-col gap-3 p-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  {selected.collectionName}
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-foreground">{selected.name}</h2>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-semibold text-foreground">
                  {formatPrice(selected.price, selected.currency)}
                </span>
                <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {selected.listed ? "Listed price" : "Collection floor"}
                </span>
              </div>
              <PriceChart points={selected.history} currency={selected.currency} />
              <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {selected.description || "No description provided for this piece."}
              </p>
              <dl className="mt-auto grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-muted px-3 py-2">
                  <dt className="text-muted-foreground">Token ID</dt>
                  <dd className="truncate font-medium text-foreground">#{selected.tokenId}</dd>
                </div>
                <div className="rounded-lg bg-muted px-3 py-2">
                  <dt className="text-muted-foreground">Contract</dt>
                  <dd className="truncate font-medium text-foreground">{selected.contract}</dd>
                </div>
              </dl>
              <div className="flex gap-2">
                <a
                  href={selected.openseaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  View on OpenSea <ExternalLink className="size-4" />
                </a>
                <button
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* status */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
        {loading && (
          <p className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/80 px-4 py-2 text-xs text-muted-foreground backdrop-blur">
            <Loader2 className="size-3.5 animate-spin" /> Hanging more collections…
          </p>
        )}
        {error && !loading && (
          <p className="rounded-full border border-destructive/40 bg-card/90 px-4 py-2 text-xs text-destructive backdrop-blur">
            {error}
          </p>
        )}
      </div>

      {/* mobile joystick */}
      <Joystick onJoy={onJoy} />
    </div>
  );
}

function Joystick({ onJoy }: { onJoy: (x: number, y: number) => void }) {
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  return (
    <div
      className="pointer-events-auto absolute bottom-8 left-8 size-28 touch-none rounded-full border border-border/70 bg-card/60 backdrop-blur md:hidden"
      onTouchStart={(e) => {
        const t = e.touches[0]!;
        setOrigin({ x: t.clientX, y: t.clientY });
      }}
      onTouchMove={(e) => {
        if (!origin) return;
        const t = e.touches[0]!;
        const x = Math.max(-1, Math.min(1, (t.clientX - origin.x) / 48));
        const y = Math.max(-1, Math.min(1, (t.clientY - origin.y) / 48));
        setKnob({ x, y });
        onJoy(x, y);
      }}
      onTouchEnd={() => {
        setOrigin(null);
        setKnob({ x: 0, y: 0 });
        onJoy(0, 0);
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 size-12 rounded-full bg-foreground/20"
        style={{ transform: `translate(calc(-50% + ${knob.x * 32}px), calc(-50% + ${knob.y * 32}px))` }}
      />
    </div>
  );
}
