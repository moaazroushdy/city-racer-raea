// City Racer — a car racing game as a raea composition (React/TypeScript, Bevy 3D under the hood).
//
// Written against the API of raea's own examples (examples/games/breakout.tsx, shapes.tsx, lighting.tsx)
// and the 3d/games guide: the game state is plain numbers, `step` is a pure fold over the input, and every
// entity is a <Mesh3d> whose transform comes from the state at this frame. The same file plays live and
// renders to video; with nobody pressing keys it plays the scripted run below, so a render shows the game.
//
// Play it (on a machine with raea installed and a GPU):
//   raea play city-racer.tsx
// Render it:
//   raea render city-racer.tsx -o city-racer.mp4
//   raea render city-racer.tsx -o frame.png --frame 150
//
// Controls: ArrowLeft / ArrowRight steer, ArrowUp accelerates, ArrowDown brakes.
//
// Tested 2026-12-28: frame 150 rendered with the official raea 0.2.0 Linux binary on Mesa lavapipe
// (software Vulkan, no GPU) in a headless VM — see city-racer-frame150.png beside this file.
// Live play (`raea play`) was NOT tested there: it wants a real GPU and a window.
// Dodge the traffic: a crash costs speed, a clean overtake scores.
import { AbsoluteFill, Composition, registerRoot, useGameState, type FrameInput } from "raea";
import { Cylinder, Sphere } from "raea/3d";
import { LinearRgba, Srgba } from "raea/color";
import { StandardMaterial } from "raea/pbr";
import { Cuboid, Mesh3d } from "raea/mesh";
import { AmbientLight, DirectionalLight } from "raea/light";
import { Quat, Transform } from "raea/transform";
import { Camera3d } from "raea/camera";

const FPS = 30;
const FRAMES = 300; // 10 seconds: one scripted run for a render; live play just keeps going
const LANES = [-2.4, 0, 2.4];
const ROAD_HALF = 3.6; // drivable x range is [-3.1, 3.1], inside the road slab
const TRAFFIC_SPEED = 0.28; // world units per frame, same direction as the player
const TRAFFIC_COLOURS = ["#3a86ff", "#ffbe0b", "#8338ec", "#06d6a0", "#e9e4da", "#f15bb5"];
const BUILDING_COLOURS = ["#5b6b82", "#7a6a58", "#4e5d75", "#8a7f72", "#3f4c63", "#6e5a6e"];

interface Traffic { id: number; x: number; z: number; counted: boolean }
interface Game {
  x: number; // player lane offset
  speed: number; // world units per frame
  distance: number; // world units travelled; drives the scrolling city
  traffic: Traffic[];
  next: number; // next traffic id (stable names come from it)
  overtakes: number;
  hits: number;
  hit: boolean; // true only on the frame of a crash, for the flash
}

const INITIAL: Game = {
  x: 0,
  speed: 0.55,
  distance: 0,
  traffic: [
    { id: 0, x: LANES[1], z: -30, counted: false },
    { id: 1, x: LANES[2], z: -55, counted: false },
  ],
  next: 2,
  overtakes: 0,
  hits: 0,
  hit: false,
};

/** Deterministic 0..1 from an id, so spawns and buildings are the same on every render and replay. */
const hash = (n: number) => ((n * 9301 + 49297) % 233280) / 233280;

/** The scripted run a render plays when nobody is pressing keys: floor it, weave left, right, left. */
function scripted(frame: number): string[] {
  const t = frame % 180;
  const steer = t >= 15 && t < 45 ? "ArrowLeft" : t >= 70 && t < 120 ? "ArrowRight" : t >= 140 && t < 165 ? "ArrowLeft" : "";
  return steer ? ["ArrowUp", steer] : ["ArrowUp"];
}

function step(s: Game, input: FrameInput, frame: number): Game {
  const keys = input.keys.length ? input.keys : scripted(frame);

  let speed = s.speed;
  if (keys.includes("ArrowUp")) speed = Math.min(1.0, speed + 0.008);
  else if (keys.includes("ArrowDown")) speed = Math.max(0.25, speed - 0.02);
  else speed += (0.55 - speed) * 0.02; // coast back to cruising speed

  const steer = (keys.includes("ArrowRight") ? 1 : 0) - (keys.includes("ArrowLeft") ? 1 : 0);
  const x = Math.max(-3.1, Math.min(3.1, s.x + steer * 0.09 * (0.6 + speed)));

  // Traffic moves toward the player at the closing speed; spawn a new car ahead every 50 frames.
  let traffic = s.traffic
    .map((c) => ({ ...c, z: c.z + (speed - TRAFFIC_SPEED) }))
    .filter((c) => c.z < 12 && c.z > -95);
  let next = s.next;
  if (frame % 50 === 25 && traffic.length < 6) {
    traffic = [...traffic, { id: next, x: LANES[Math.floor(hash(next) * 3)], z: -78, counted: false }];
    next += 1;
  }

  // Collisions and overtakes are arithmetic on the state, never on the meshes.
  let { overtakes, hits } = s;
  let hit = false;
  traffic = traffic.filter((c) => {
    if (Math.abs(c.z) < 2.3 && Math.abs(c.x - x) < 1.15) {
      hits += 1;
      hit = true;
      speed = 0.3; // a crash costs most of your speed
      return false;
    }
    if (!c.counted && c.z > 2.3) {
      c.counted = true;
      overtakes += 1;
    }
    return true;
  });

  return { x, speed, distance: s.distance + speed, traffic, next, overtakes, hits, hit };
}

/** One car from boxes and cylinders: body, cabin, spoiler, four wheels, headlights. Parts are named
 *  from the car's stable name, so a car leaving never hands its motion to the next one. */
function Car({ name, x, z, colour, player = false }: { name: string; x: number; z: number; colour: string; player?: boolean }) {
  const wheel = (dx: number, dz: number, tag: string) => (
    <Mesh3d key={tag} transform={Transform.fromXyz(x + dx, 0.34, z + dz).withRotation(Quat.fromEuler("XYZ", 0, 0, Math.PI / 2))} name={`${name}-${tag}`}>
      <Cylinder radius={0.34} half_height={0.14} />
      <StandardMaterial base_color="#15171c" perceptual_roughness={0.9} />
    </Mesh3d>
  );
  return (
    <>
      <Mesh3d transform={Transform.fromXyz(x, 0.48, z)} name={`${name}-body`}>
        <Cuboid half_size={[0.85, 0.3, 1.9]} />
        <StandardMaterial base_color={colour} perceptual_roughness={0.35} metallic={0.25} />
      </Mesh3d>
      <Mesh3d transform={Transform.fromXyz(x, 0.92, z + 0.25)} name={`${name}-cabin`}>
        <Cuboid half_size={[0.68, 0.26, 0.85]} />
        <StandardMaterial base_color="#101820" perceptual_roughness={0.15} metallic={0.4} />
      </Mesh3d>
      {player && (
        <Mesh3d transform={Transform.fromXyz(x, 0.95, z + 1.75)} name={`${name}-spoiler`}>
          <Cuboid half_size={[0.9, 0.06, 0.28]} />
          <StandardMaterial base_color="#15171c" perceptual_roughness={0.5} />
        </Mesh3d>
      )}
      {wheel(-0.85, -1.25, "wheel-fl")}
      {wheel(0.85, -1.25, "wheel-fr")}
      {wheel(-0.85, 1.25, "wheel-rl")}
      {wheel(0.85, 1.25, "wheel-rr")}
      {[-0.55, 0.55].map((dx, i) => (
        <Mesh3d key={i} transform={Transform.fromXyz(x + dx, 0.55, z - 1.92)} name={`${name}-light-${i}`}>
          <Sphere radius={0.13} />
          <StandardMaterial base_color="#000000" emissive={LinearRgba.from(Srgba.hex("#ffe9a8")).mul(2.5)} />
        </Mesh3d>
      ))}
    </>
  );
}

function CityRacer() {
  const g = useGameState(INITIAL, step);
  const scroll = (spacing: number, i: number, span: number) => 10 - ((i * spacing + g.distance) % span);

  return (
    <AbsoluteFill style={{ background: "#2b3a5e" }}>
      <>
        {/* Chase camera: behind and above the player, drifting with the steering, looking down the road. */}
        <Camera3d
          transform={Transform.fromXyz(g.x * 0.55, 4.4, 9.5).lookingAt([g.x * 0.8, 0.8, -10])}
          projection={{ Perspective: { fov: 0.96 } }}
        />
        <AmbientLight brightness={170} />
        <DirectionalLight transform={Transform.fromXyz(-6, 10, 4).lookingAt([0, 0, -6])} illuminance={10400} shadow_maps_enabled />

        {/* Ground, road slab and pavements. */}
        <Mesh3d transform={Transform.fromXyz(0, -0.12, -40)} name="ground">
          <Cuboid half_size={[40, 0.05, 70]} />
          <StandardMaterial base_color="#39424f" perceptual_roughness={0.95} />
        </Mesh3d>
        <Mesh3d transform={Transform.fromXyz(0, -0.05, -40)} name="road">
          <Cuboid half_size={[ROAD_HALF + 0.5, 0.05, 70]} />
          <StandardMaterial base_color="#23262d" perceptual_roughness={0.9} />
        </Mesh3d>
        {[-1, 1].map((side) => (
          <Mesh3d key={side} transform={Transform.fromXyz(side * (ROAD_HALF + 1.3), 0.02, -40)} name={`pavement-${side}`}>
            <Cuboid half_size={[0.8, 0.09, 70]} />
            <StandardMaterial base_color="#9aa0a8" perceptual_roughness={0.95} />
          </Mesh3d>
        ))}

        {/* Lane dashes scroll past at the player's speed; each dash is a fixed slot, only its z moves. */}
        {Array.from({ length: 16 }, (_, i) =>
          [-1.2, 1.2].map((lx) => (
            <Mesh3d key={`${i}-${lx}`} transform={Transform.fromXyz(lx, 0.01, scroll(6, i, 96))} name={`dash-${i}-${lx}`}>
              <Cuboid half_size={[0.09, 0.012, 1.1]} />
              <StandardMaterial base_color="#f0ebd8" perceptual_roughness={0.7} />
            </Mesh3d>
          )),
        )}

        {/* Buildings: fixed height and colour per slot, scrolling and wrapping behind the camera. */}
        {Array.from({ length: 12 }, (_, i) =>
          [-1, 1].map((side) => {
            const h = 3.5 + hash(i * 7 + (side > 0 ? 3 : 0)) * 8;
            return (
              <Mesh3d
                key={`${i}-${side}`}
                transform={Transform.fromXyz(side * (8.5 + hash(i * 13 + side) * 3), h / 2, scroll(8, i, 96))}
                name={`building-${i}-${side}`}
              >
                <Cuboid half_size={[2.6, h / 2, 3.2]} />
                <StandardMaterial base_color={BUILDING_COLOURS[(i + (side > 0 ? 3 : 0)) % BUILDING_COLOURS.length]} perceptual_roughness={0.85} />
              </Mesh3d>
            );
          }),
        )}

        {/* Street lights: pole plus a glowing lamp, scrolling with the city. */}
        {Array.from({ length: 6 }, (_, i) =>
          [-1, 1].map((side) => {
            const z = scroll(16, i, 96);
            const lx = side * (ROAD_HALF + 1.6);
            return (
              <Mesh3d key={`pole-${i}-${side}`} transform={Transform.fromXyz(lx, 2.2, z)} name={`lamp-pole-${i}-${side}`}>
                <Cylinder radius={0.07} half_height={2.2} />
                <StandardMaterial base_color="#2c313a" perceptual_roughness={0.6} metallic={0.5} />
              </Mesh3d>
            );
          }),
        )}
        {Array.from({ length: 6 }, (_, i) =>
          [-1, 1].map((side) => (
            <Mesh3d key={`bulb-${i}-${side}`} transform={Transform.fromXyz(side * (ROAD_HALF + 1.6), 4.45, scroll(16, i, 96))} name={`lamp-bulb-${i}-${side}`}>
              <Sphere radius={0.18} />
              <StandardMaterial base_color="#000000" emissive={LinearRgba.from(Srgba.hex("#ffb45e")).mul(3)} />
            </Mesh3d>
          )),
        )}

        {/* Traffic, then the player (flashing white on the crash frame). */}
        {g.traffic.map((c) => (
          <Car key={c.id} name={`traffic-${c.id}`} x={c.x} z={c.z} colour={TRAFFIC_COLOURS[c.id % TRAFFIC_COLOURS.length]} />
        ))}
        <Car name="player" x={g.x} z={0} colour={g.hit ? "#ffffff" : "#e63946"} player />
      </>

      {/* HUD over the 3D, opaque. */}
      <div data-allow-overlap style={{ position: "absolute", left: 40, top: 28, fontFamily: "Inter", fontWeight: 800, fontSize: 34, color: "#f0ebd8" }}>
        CITY RACER
      </div>
      <div data-allow-overlap style={{ position: "absolute", right: 40, top: 28, textAlign: "right", fontFamily: "Inter", fontWeight: 800, fontSize: 34, color: "#f0ebd8" }}>
        {`${Math.round(g.speed * 180)} km/h`}
      </div>
      <div data-allow-overlap style={{ position: "absolute", left: 40, bottom: 28, fontFamily: "Inter", fontWeight: 700, fontSize: 26, color: "#f0ebd8" }}>
        {`${Math.round(g.distance * 4)} m · overtakes ${g.overtakes} · crashes ${g.hits}`}
      </div>
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="city-racer" component={CityRacer} width={1280} height={720} fps={FPS} durationInFrames={FRAMES} />);
