import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { input } from "./input";
import { HALL_HALF_WIDTH, ROOM_DEPTH } from "@/lib/gallery-types";

const SPEED = 4.2;
const FORWARD = new THREE.Vector3();
const RIGHT = new THREE.Vector3();
const MOVE = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const CENTER = new THREE.Vector2(0, 0);

export function Player({
  roomCount,
  onFocus,
  onRoom,
}: {
  roomCount: number;
  onFocus: (id: string | null) => void;
  onRoom: (index: number) => void;
}) {
  const lastFocus = useRef<string | null>(null);
  const lastRoom = useRef(-1);
  const vel = useRef(new THREE.Vector3());
  const since = useRef(0);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const cam = state.camera;

    // Mobile right-stick camera look
    input.yaw -= input.look.x * 1.8 * delta;
    input.pitch = Math.max(-1.2, Math.min(1.2, input.pitch - input.look.y * 1.5 * delta));

    // mouse look
    cam.rotation.order = "YXZ";
    cam.rotation.y = input.yaw;
    cam.rotation.x = input.pitch;
    cam.rotation.z = 0;

    const k = input.keys;
    const fwd =
      (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) -
      (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) -
      input.joy.y;
    const strafe =
      (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) -
      (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0) +
      input.joy.x;

    cam.getWorldDirection(FORWARD);
    FORWARD.y = 0;
    FORWARD.normalize();
    RIGHT.crossVectors(FORWARD, cam.up).normalize();
    MOVE.set(0, 0, 0).addScaledVector(FORWARD, fwd).addScaledVector(RIGHT, strafe);

    const boost = k.has("ShiftLeft") || k.has("ShiftRight") ? 1.9 : 1;
    if (MOVE.lengthSq() > 0) {
      MOVE.normalize().multiplyScalar(SPEED * boost);
    }
    // frame-rate independent smoothing
    const smooth = 1 - Math.exp(-12 * delta);
    vel.current.lerp(MOVE, smooth);
    cam.position.addScaledVector(vel.current, delta);

    // keep the visitor inside the hall
    const limitX = HALL_HALF_WIDTH - 1;
    cam.position.x = Math.max(-limitX, Math.min(limitX, cam.position.x));
    const far = -(Math.max(roomCount, 1) * ROOM_DEPTH) + ROOM_DEPTH / 2;
    cam.position.z = Math.max(far, Math.min(ROOM_DEPTH / 2 - 1, cam.position.z));
    cam.position.y = 1.7 + Math.sin(state.clock.elapsedTime * 6) * 0.012 * vel.current.length();

    const room = Math.max(0, Math.round(-cam.position.z / ROOM_DEPTH));
    if (room !== lastRoom.current) {
      lastRoom.current = room;
      onRoom(room);
    }

    // crosshair raycast for artwork focus (throttled)
    since.current += delta;
    if (since.current > 0.1) {
      since.current = 0;
      raycaster.setFromCamera(CENTER, cam);
      raycaster.far = 14;
      const hits = raycaster.intersectObjects(state.scene.children, true);
      const hit = hits.find((h) => h.object.userData?.["artworkId"]);
      const id = (hit?.object.userData?.["artworkId"] as string | undefined) ?? null;
      if (id !== lastFocus.current) {
        lastFocus.current = id;
        onFocus(id);
      }
    }
  });

  return null;
}
