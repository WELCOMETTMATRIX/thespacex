import { useState } from "react";

export function InsertTokenButton({ onEnter }: { onEnter: () => void }) {
  const [phase, setPhase] = useState<"idle" | "dropping" | "accepted">("idle");

  const handleClick = () => {
    if (phase !== "idle") return;
    setPhase("dropping");
    window.setTimeout(() => setPhase("accepted"), 520);
    window.setTimeout(onEnter, 980);
  };

  return (
    <button
      onClick={handleClick}
      className="group relative flex flex-col items-center gap-0 outline-none"
      aria-label="Insert token and enter the gallery"
    >
      {/* token */}
      <div
        className={[
          "relative z-10 transition-all duration-500 ease-in",
          phase === "idle" && "animate-[token-bob_2.2s_ease-in-out_infinite]",
          phase === "dropping" && "translate-y-[52px] scale-90 opacity-90",
          phase === "accepted" && "translate-y-[52px] scale-75 opacity-0",
        ].join(" ")}
      >
        <div className="animate-[token-spin_3.5s_linear_infinite] [transform-style:preserve-3d]">
          <div className="flex size-16 items-center justify-center rounded-full border-4 border-amber-300 bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 shadow-[0_6px_18px_rgba(217,160,30,0.5),inset_0_2px_4px_rgba(255,255,255,0.7),inset_0_-3px_6px_rgba(120,70,0,0.45)]">
            <span className="text-xl font-black tracking-tight text-amber-800/80 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
              Ξ
            </span>
          </div>
        </div>
        {phase === "idle" && (
          <div className="absolute -inset-2 -z-10 animate-[token-glow_2.2s_ease-in-out_infinite] rounded-full bg-amber-400/40 blur-md" />
        )}
      </div>

      {/* machine plate */}
      <div className="relative mt-2 w-60 rounded-2xl border border-border bg-card/95 px-6 pb-5 pt-4 shadow-xl backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:shadow-2xl">
        {/* slot */}
        <div className="mx-auto h-2.5 w-24 rounded-full bg-foreground/80 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]" />

        <p
          className={[
            "mt-4 text-center font-mono text-sm font-bold uppercase tracking-[0.35em] transition-colors",
            phase === "accepted"
              ? "animate-[token-flash_0.35s_steps(2)_infinite] text-amber-500"
              : "animate-[token-blink_1.6s_ease-in-out_infinite] text-foreground",
          ].join(" ")}
        >
          {phase === "accepted" ? "Token Accepted" : "Insert Token"}
        </p>

        {/* decorative lights */}
        <div className="mx-auto mt-3 flex justify-center gap-3">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={[
                "size-2 rounded-full transition-colors",
                phase === "accepted"
                  ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                  : "animate-[token-chase_1.2s_linear_infinite] bg-muted-foreground/30",
              ].join(" ")}
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
          <span className="sm:hidden">
            Left stick to move · right stick to look
            <br />
            Tap an artwork to inspect
          </span>
          <span className="hidden sm:inline">
            WASD / arrows to walk · mouse to look · shift to sprint
            <br />
            Click or E on a piece to inspect · Esc to release cursor
          </span>
        </p>
      </div>

      {/* accepted burst */}
      {phase === "accepted" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-[token-burst_0.5s_ease-out_forwards] rounded-full border-4 border-amber-400/70" />
        </div>
      )}
    </button>
  );
}
