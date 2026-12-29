import { useRef, useState } from "react";
import { ExternalLink, Loader2, Search, X } from "lucide-react";
import type { Artwork, Room } from "@/lib/gallery-types";
import { formatPrice } from "./Painting";
import { PriceChart } from "./PriceChart";
import { InsertTokenButton } from "./InsertTokenButton";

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
  onLook: (x: number, y: number) => void;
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
  onLook,
}: Props) {
  const [query, setQuery] = useState("");

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none">
      {/* top bar */}
      <div className="flex flex-col items-stretch gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-4 md:p-6">
        <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card/80 py-3 pl-3 pr-4 shadow-sm backdrop-blur">
          <img
            src="/logo-mark.png"
            alt=""
            aria-hidden="true"
            className="size-11 shrink-0 rounded-lg object-cover ring-1 ring-border/60"
          />
          <div className="min-w-0">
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
        </div>

        <form
          className="pointer-events-auto flex w-full min-w-0 items-center gap-2 rounded-xl border border-border/60 bg-card/90 p-2 shadow-sm backdrop-blur sm:w-auto"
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
            className="h-10 w-0 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:w-40 sm:flex-none sm:text-sm md:w-56"
          />
          <button
            type="submit"
            className="min-h-10 shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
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
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-background/45 px-4 backdrop-blur-[2px]">
          <div className="flex flex-col items-center gap-3">
            <img
              src="/logo.png"
              alt="THE SPACE"
              className="h-16 w-auto rounded-2xl shadow-lg ring-1 ring-border/40 sm:h-20"
            />
            <InsertTokenButton onEnter={onEnter} />
          </div>
        </div>
      )}

      {/* artwork detail */}
      {selected && (
        <div className="pointer-events-auto absolute inset-0 flex items-start justify-center overflow-y-auto bg-background/60 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur-sm sm:items-center sm:p-4">
          <div className="grid max-h-full w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl md:grid-cols-[1.1fr_1fr]">
            <img
              src={selected.image}
              alt={selected.name}
              className="h-40 w-full bg-muted object-cover sm:h-56 md:h-full"
            />
            <div className="flex flex-col gap-3 p-4 sm:p-6">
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
      <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-36 right-3 text-center sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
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

      {!selected && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] flex items-end justify-between px-[max(0.75rem,env(safe-area-inset-left))] sm:px-6 md:hidden">
          <Joystick label="MOVE" hint="Walk" onMove={onJoy} />
          <Joystick label="LOOK" hint="Camera" onMove={onLook} />
        </div>
      )}
    </div>
  );
}

function Joystick({
  label,
  hint,
  onMove,
}: {
  label: string;
  hint: string;
  onMove: (x: number, y: number) => void;
}) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pointerId = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });

  const reset = () => {
    pointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1.5">
      <span className="rounded-full border border-border/50 bg-card/75 px-2.5 py-1 text-[9px] font-semibold tracking-[0.18em] text-foreground/90 backdrop-blur">
        {label} <span className="font-normal tracking-normal text-muted-foreground">· {hint}</span>
      </span>
      <div
        role="group"
        aria-label={`${label.toLowerCase()} joystick: ${hint.toLowerCase()}`}
        className="relative size-[5.5rem] touch-none rounded-full border border-border/70 bg-card/65 shadow-lg shadow-black/10 backdrop-blur sm:size-24"
        onPointerDown={(event) => {
          if (pointerId.current !== null) return;
          pointerId.current = event.pointerId;
          origin.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
          setKnob({ x: 0, y: 0 });
          onMove(0, 0);
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointerId.current) return;
          const x = Math.max(-1, Math.min(1, (event.clientX - origin.current.x) / 42));
          const y = Math.max(-1, Math.min(1, (event.clientY - origin.current.y) / 42));
          setKnob({ x, y });
          onMove(x, y);
        }}
        onPointerUp={(event) => {
          if (event.pointerId === pointerId.current) reset();
        }}
        onPointerCancel={(event) => {
          if (event.pointerId === pointerId.current) reset();
        }}
        onLostPointerCapture={() => {
          if (pointerId.current !== null) reset();
        }}
      >
        <div className="absolute inset-2 rounded-full border border-border/30" />
        <div
          className="absolute left-1/2 top-1/2 size-10 rounded-full border border-border/60 bg-foreground/20 shadow-md"
          style={{
            transform: `translate(calc(-50% + ${knob.x * 25}px), calc(-50% + ${knob.y * 25}px))`,
          }}
        />
      </div>
    </div>
  );
}
