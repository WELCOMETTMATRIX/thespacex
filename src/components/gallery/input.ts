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

    const onClick = () => {
      if (document.pointerLockElement === el) onSelect();
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", onLockChange);
    el.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onLockChange);
      el.removeEventListener("click", onClick);
    };
  }, [container, onSelect]);
}

export function requestLook(el: HTMLElement | null) {
  if (el && document.pointerLockElement !== el) void el.requestPointerLock();
}
