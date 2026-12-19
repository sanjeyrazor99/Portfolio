import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef, type RefObject } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MathUtils, Plane, Raycaster, Vector2, Vector3, type Group, type Mesh, type Points } from "three";
import { galaxyPalette, type GalaxyTheme } from "./appearance";
import SurfaceParticles from "./SurfaceParticles";
import { shipDepth, targetDepth, type GalaxyControls, type GalaxyGame } from "./game";

const clamp = MathUtils.clamp;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));

function targetPosition(index: number, age: number) {
  return {
    x: Math.sin(age * (.65 + index * .085) + index * 1.7) * (2.35 + index * .27),
    y: Math.cos(age * .52 + index * .9) * 1.4,
  };
}

function Starfield({ color }: { color: string }) {
  const stars = useRef<Points>(null);
  const ring = useRef<Group>(null);
  const positions = useMemo(() => {
    const result = new Float32Array(1500 * 3);
    for (let i = 0; i < result.length; i += 3) {
      const angle = i * goldenAngle;
      const radius = 5 + (i * 19 % 103) / 103 * 27;
      result[i] = Math.cos(angle) * radius;
      result[i + 1] = Math.sin(angle) * radius * .7;
      result[i + 2] = -72 + (i * 23 % 177) / 177 * 91;
    }
    return result;
  }, []);
  const spiral = useMemo(() => {
    const result = new Float32Array(2100 * 3);
    for (let i = 0; i < result.length; i += 3) {
      const radius = 4 + Math.sqrt((i * 7 % 1003) / 1003) * 24;
      const angle = radius * .34 + (i % 9) * Math.PI * 2 / 9 + Math.sin(i) * .15;
      result[i] = Math.cos(angle) * radius;
      result[i + 1] = Math.sin(angle) * radius * .48 + Math.sin(i * 2.1) * .6;
      result[i + 2] = -41 + Math.sin(i * 2.4) * 4;
    }
    return result;
  }, []);
  useFrame(({ clock }, delta) => {
    if (stars.current) {
      const attribute = stars.current.geometry.attributes.position;
      for (let i = 2; i < positions.length; i += 3) {
        positions[i] += delta * 3.3;
        if (positions[i] > 19) positions[i] -= 91;
      }
      attribute.needsUpdate = true;
    }
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * .018;
  });
  return <>
    <points ref={stars} frustumCulled={false} raycast={() => {}}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color={color} size={.085} transparent opacity={.55} depthWrite={false} />
    </points>
    <group ref={ring} rotation={[.18, -.12, 0]}>
      <points raycast={() => {}}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[spiral, 3]} /></bufferGeometry>
        <pointsMaterial color={color} size={.11} transparent opacity={.21} depthWrite={false} />
      </points>
    </group>
  </>;
}

function Spacecraft({ color, hull, ship }: { color: string; hull: string; ship: RefObject<Group | null> }) {
  const { body, edgeParticles } = useMemo(() => {
    const vertices = [
      [0, 0, -1.2], [-1.05, -.04, .66], [-.36, .08, .43], [0, .25, .85],
      [.36, .08, .43], [1.05, -.04, .66], [0, .26, -.28], [0, -.17, .12],
    ];
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(vertices.flat(), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 6, 2, 3, 6, 0, 6, 4, 0, 4, 5, 4, 6, 3, 0, 7, 1, 0, 5, 7, 1, 7, 3, 5, 3, 7]);
    geometry.computeVertexNormals();
    const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,3],[1,7],[5,7]];
    const points: number[] = [];
    for (const [from, to] of edges) {
      for (let i = 0; i < 32; i++) {
        const t = i / 31;
        points.push(...vertices[from].map((coordinate, axis) => MathUtils.lerp(coordinate, vertices[to][axis], t)));
      }
    }
    return { body: geometry, edgeParticles: new Float32Array(points) };
  }, []);
  return <group ref={ship}>
    <mesh geometry={body} raycast={() => {}}><meshBasicMaterial color={hull} side={DoubleSide} /></mesh>
    <mesh geometry={body} raycast={() => {}}><meshBasicMaterial color={color} wireframe transparent opacity={.38} /></mesh>
    <points raycast={() => {}}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[edgeParticles, 3]} /></bufferGeometry>
      <pointsMaterial color={color} size={.075} transparent opacity={.95} depthWrite={false} />
    </points>
    {[-.25, .25].map(x => <group key={x} position={[x, 0, .65]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, .38]}><coneGeometry args={[.12, .76, 12]} /><meshBasicMaterial color={color} transparent opacity={.65} /></mesh>
      <mesh position={[0, 0, .15]}><sphereGeometry args={[.14, 12, 8]} /><meshBasicMaterial color={color} /></mesh>
    </group>)}
  </group>;
}

function Combat({ game, input, theme, onHit, onUnlock }: {
  game: GalaxyGame; input: RefObject<GalaxyControls>; theme: GalaxyTheme;
  onHit: (shield: number) => void; onUnlock: (index: number) => void;
}) {
  const palette = galaxyPalette[theme];
  const ship = useRef<Group>(null);
  const target = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const lasers = useRef<Array<Mesh | null>>([]);
  const flash = useRef<Group>(null);
  const ray = useMemo(() => new Raycaster(), []);
  const plane = useMemo(() => new Plane(new Vector3(0, 0, 1), -targetDepth), []);
  const aim = useMemo(() => new Vector3(), []);
  const ndc = useMemo(() => new Vector2(), []);
  const cameraTarget = useMemo(() => new Vector3(), []);
  const hitTarget = useMemo(() => new Vector3(), []);
  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, .04);
    game.elapsed += dt;
    if (game.phase === "flight") {
      game.targetAge += dt;
      const position = targetPosition(game.index, game.targetAge);
      game.targetX = position.x;
      game.targetY = position.y;
      const controls = input.current;
      const shipLimit = Math.min(5.2, size.width / Math.max(1, size.height) * 3.7);
      const has = (...keys: string[]) => Number(keys.some(key => controls.keys.has(key)));
      const dx = has("d", "arrowright") - has("a", "arrowleft");
      const dy = has("w", "arrowup") - has("s", "arrowdown");
      if (dx || dy) controls.pointer = null;
      if (controls.pointer) {
        ndc.set(...controls.pointer);
        ray.setFromCamera(ndc, camera);
        ray.ray.intersectPlane(plane, aim);
        game.x = MathUtils.lerp(game.x, clamp(aim.x * .59, -shipLimit, shipLimit), 1 - Math.exp(-dt * 8));
        game.y = MathUtils.lerp(game.y, clamp(aim.y * .48, -1.8, 2.0), 1 - Math.exp(-dt * 8));
      } else {
        game.x = clamp(game.x + dx * dt * 5.7, -shipLimit, shipLimit);
        game.y = clamp(game.y + dy * dt * 5.7, -1.8, 2.0);
        aim.set(game.x, game.y, targetDepth);
      }
      game.cooldown = Math.max(0, game.cooldown - dt);
      if ((controls.firing || controls.shot || has(" ")) && !game.cooldown) {
        const laser = game.lasers.find(shot => !shot.active);
        if (laser) {
          laser.active = true;
          laser.x = game.x;
          laser.y = game.y;
          laser.z = shipDepth - 1.1;
          const travel = (laser.z - targetDepth) / 27;
          // A shot aimed at the moving shield leads it slightly so players
          // can aim directly at the visible target rather than guessing ahead.
          const aimedAtShield = Math.hypot(aim.x - game.targetX, aim.y - game.targetY) < 1.65;
          const destination = aimedAtShield ? targetPosition(game.index, game.targetAge + travel) : aim;
          laser.vx = (destination.x - laser.x) / travel;
          laser.vy = (destination.y - laser.y) / travel;
          game.cooldown = .16;
        }
      }
      controls.shot = false;
      for (const laser of game.lasers) {
        if (!laser.active) continue;
        const previousZ = laser.z;
        const previousX = laser.x;
        const previousY = laser.y;
        laser.z -= dt * 27;
        laser.x += laser.vx * dt;
        laser.y += laser.vy * dt;
        if (previousZ >= targetDepth && laser.z <= targetDepth) {
          const impact = (previousZ - targetDepth) / (previousZ - laser.z);
          const impactX = MathUtils.lerp(previousX, laser.x, impact);
          const impactY = MathUtils.lerp(previousY, laser.y, impact);
          if (Math.hypot(impactX - game.targetX, impactY - game.targetY) < 1.35) {
            laser.active = false;
            game.shield--;
            game.hitFlash = 1;
            hitTarget.set(game.targetX, game.targetY, targetDepth);
            onHit(game.shield);
            if (game.shield <= 0) {
              game.phase = "project";
              game.lasers.forEach(shot => { shot.active = false; });
              onUnlock(game.index);
              break;
            }
          }
        }
        if (laser.z < -42) laser.active = false;
      }
    }
    if (ship.current) {
      const previousX = ship.current.position.x;
      ship.current.position.set(game.x, game.y, shipDepth);
      ship.current.rotation.z = MathUtils.lerp(ship.current.rotation.z, -(game.x - previousX) * 2, .13);
      ship.current.rotation.x = -.08 + Math.sin(game.elapsed * 2) * .025;
    }
    if (target.current) {
      target.current.visible = game.phase === "flight";
      target.current.position.set(game.targetX, game.targetY, targetDepth);
      target.current.rotation.y += dt * .47;
      target.current.rotation.x = Math.sin(game.elapsed * .7) * .25;
      target.current.scale.setScalar(.88 + game.shield * .045);
    }
    if (ring.current) ring.current.rotation.z = game.elapsed * .48;
    game.lasers.forEach((laser, i) => {
      const visual = lasers.current[i];
      if (!visual) return;
      visual.visible = laser.active;
      if (laser.active) visual.position.set(laser.x, laser.y, laser.z);
    });
    game.hitFlash = Math.max(0, game.hitFlash - dt * 2.5);
    if (flash.current) {
      flash.current.visible = game.hitFlash > 0;
      flash.current.position.copy(hitTarget);
      flash.current.scale.setScalar(1 + (1 - game.hitFlash) * 2);
    }
    camera.position.lerp(cameraTarget.set(game.x * .13, 2.9 + game.y * .12, 13.5), 1 - Math.exp(-dt * 4));
    camera.lookAt(game.x * .07, .25 + game.y * .07, -11);
  });
  return <>
    <Spacecraft ship={ship} color={palette.signal} hull={palette.ground} />
    <group ref={target}>
      <mesh><icosahedronGeometry args={[1.13, 1]} /><meshBasicMaterial color={palette.defender} wireframe transparent opacity={.62} /></mesh>
      <SurfaceParticles radius={1.14} color={palette.signal} count={720} size={.085} />
      <mesh><icosahedronGeometry args={[.74, 0]} /><meshBasicMaterial color={palette.defender} wireframe transparent opacity={.55} /></mesh>
      <group ref={ring} rotation={[.35, .4, 0]}>
        <mesh><torusGeometry args={[1.48, .023, 6, 80]} /><meshBasicMaterial color={palette.signal} /></mesh>
        {Array.from({length: 6}, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 3) * 1.48, Math.sin(i * Math.PI / 3) * 1.48, 0]}><sphereGeometry args={[.065, 8, 8]} /><meshBasicMaterial color={palette.signal} /></mesh>)}
      </group>
    </group>
    <group ref={flash} visible={false}><SurfaceParticles radius={1.3} color={palette.signal} count={180} size={.11} /></group>
    {game.lasers.map((_, index) => <mesh key={index} ref={node => { lasers.current[index] = node; }} visible={false}>
      <boxGeometry args={[.045, .045, 1.12]} /><meshBasicMaterial color={palette.signal} toneMapped={false} />
    </mesh>)}
  </>;
}

export default function GalaxyScene(props: {
  game: GalaxyGame; input: RefObject<GalaxyControls>; theme: GalaxyTheme; visible: boolean;
  onHit: (shield: number) => void; onUnlock: (index: number) => void;
}) {
  const palette = galaxyPalette[props.theme];
  return <Canvas frameloop={props.visible ? "always" : "never"} dpr={[1, 1.4]} camera={{ position: [0, 2.9, 13.5], fov: 52, near: .1, far: 110 }}
    onCreated={({ camera }) => camera.lookAt(0, .25, -11)}
    gl={{ antialias: true, powerPreference: "high-performance" }}>
    <color attach="background" args={[palette.sky]} />
    <fog attach="fog" args={[palette.sky, 34, 99]} />
    <Starfield color={palette.signal} />
    <Combat {...props} />
    <EffectComposer multisampling={0}><Bloom intensity={props.theme === "light" ? .09 : .42} luminanceThreshold={.8} mipmapBlur /></EffectComposer>
  </Canvas>;
}
