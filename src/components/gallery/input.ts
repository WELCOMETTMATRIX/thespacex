import { useEffect } from "react";

export const input = {
  keys: new Set<string>(),
  yaw: 0,
  pitch: 0,
  joy: { x: 0, y: 0 },
  look: { x: 0, y: 0 },
  locked: false,
};

const MOVE_CODES = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Space",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
];

export function useGalleryInput(
  container: React.RefObject<HTMLDivElement | null>,
  onSelect: () => void,
) {
  useEffect(() => {
    const el = container.current;
    if (!el) return;

    const onDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
      )
        return;
      input.keys.add(e.code);
      if (MOVE_CODES.includes(e.code)) e.preventDefault();
      if (e.code === "KeyE") onSelect();
    };
    const onUp = (e: KeyboardEvent) => input.keys.delete(e.code);

    let lockedAt = 0;

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== el) return;
      // Ignore the synthetic jump right after the pointer is captured.
      if (performance.now() - lockedAt < 250) return;
      if (Math.abs(e.movementX) > 200 || Math.abs(e.movementY) > 200) return;
      input.yaw -= e.movementX * 0.0022;
      input.pitch -= e.movementY * 0.0022;
      input.pitch = Math.max(-1.2, Math.min(1.2, input.pitch));
    };

    const onLockChange = () => {
      input.locked = document.pointerLockElement === el;
      if (input.locked) lockedAt = performance.now();
      if (!input.locked) input.keys.clear();
    };

    // Drag-to-look fallback for environments where pointer lock is unavailable
    // (e.g. the app running inside a preview iframe).
    let dragging = false;
    let moved = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (document.pointerLockElement === el) return;
      if (e.button !== 0) return;
      if (e.target !== el && !(e.target as HTMLElement)?.closest?.("canvas")) return;
      dragging = true;
      moved = 0;
      el.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || document.pointerLockElement === el) return;
      moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      input.yaw -= e.movementX * 0.0035;
      input.pitch = Math.max(-1.2, Math.min(1.2, input.pitch - e.movementY * 0.0035));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.releasePointerCapture?.(e.pointerId);
      if (moved < 6) onSelect();
    };

    const onClick = () => {
      if (document.pointerLockElement === el) onSelect();
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", onLockChange);
    el.addEventListener("click", onClick);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onLockChange);
      el.removeEventListener("click", onClick);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [container, onSelect]);
}

/** Tries pointer lock; resolves false when the browser/iframe refuses it. */
export async function requestLook(el: HTMLElement | null): Promise<boolean> {
  if (!el) return false;
  if (document.pointerLockElement === el) return true;
  try {
    await (el.requestPointerLock() as unknown as Promise<void> | undefined);
  } catch {
    return false;
  }
  return document.pointerLockElement === el;
}
