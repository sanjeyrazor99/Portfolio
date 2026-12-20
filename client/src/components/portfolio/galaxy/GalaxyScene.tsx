import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef, type RefObject } from "react";
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MathUtils, Plane, Raycaster, Vector2, Vector3, type Group, type Mesh, type Points } from "three";
import { galaxyPalette, type GalaxyTheme } from "./appearance";
import SurfaceParticles from "./SurfaceParticles";
import { clearShots, enemyInterval, enemySpeed, swarmCosts, shipDepth, targetDepth, type GalaxyControls, type GalaxyGame } from "./game";

const clamp = MathUtils.clamp;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));

function targetPosition(index: number, age: number) {
  return {
    x: Math.sin(age * (.92 + index * .17) + index * 1.7) * (2.55 + index * .16) + Math.sin(age * (1.7 + index * .2)) * .45,
    y: Math.cos(age * (.82 + index * .15) + index * .9) * 1.65 + Math.sin(age * 1.8) * .35,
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

function Combat({ game, input, theme, onHit, onUnlock, onHullHit, onRetry, revealRef, onSwarmCharge }: {
  game: GalaxyGame; input: RefObject<GalaxyControls>; theme: GalaxyTheme;
  onHit: (shield: number) => void; onUnlock: (index: number) => void;
  onHullHit: (hull: number) => void; onSwarmCharge: (charge: number) => void; onRetry: () => void; revealRef: RefObject<HTMLElement | null>;
}) {
  const palette = galaxyPalette[theme];
  const ship = useRef<Group>(null);
  const target = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const lasers = useRef<Array<Mesh | null>>([]);
  const flash = useRef<Group>(null);
  const enemies = useRef<Array<Mesh | null>>([]);
  const charge = useRef<Group>(null);
  const swarm = useRef<Points>(null);
  const swarmPositions = useMemo(() => new Float32Array(520 * 3), []);
  const displayedCharge = useRef(-1);
  const swarmVector = useMemo(() => new Vector3(), []);
  function addCharge(amount: number) {
    game.swarmCharge = clamp(game.swarmCharge + amount, 0, 100);
  }
  function damageTarget(amount: number) {
    game.shield = Math.max(0, game.shield - amount);
    game.hitFlash = 1;
    hitTarget.set(game.targetX, game.targetY, targetDepth);
    addCharge(25);
    onHit(game.shield);
    if (game.shield === 0) {
      game.phase = "project";
      clearShots(game);
      onUnlock(game.index);
    }
  }
  const reveal = useRef<Points>(null);
  const revealAge = useRef(0);
  const revealPhase = useRef(game.phase);
  const revealPositions = useMemo(() => new Float32Array(840 * 3), []);
  const corners = useMemo(() => Array.from({length: 4}, () => new Vector3()), []);
  const revealPlane = useMemo(() => new Plane(new Vector3(0, 0, 1), 1), []);
  const danger = theme === "dark" ? "#ff9b80" : "#a53640";
  const ray = useMemo(() => new Raycaster(), []);
  const plane = useMemo(() => new Plane(new Vector3(0, 0, 1), -targetDepth), []);
  const aim = useMemo(() => new Vector3(), []);
  const ndc = useMemo(() => new Vector2(), []);
  const cameraTarget = useMemo(() => new Vector3(), []);
  const hitTarget = useMemo(() => new Vector3(), []);
  useFrame(({ camera, size, gl }, delta) => {
    const dt = Math.min(delta, .04);
    game.elapsed += dt;
    if (game.phase === "flight") {
      game.targetAge += dt;
      const position = targetPosition(game.index, game.targetAge);
      game.targetX = position.x;
      game.targetY = position.y;
      if (game.signalDamage > 0) {
        const amount = game.signalDamage;
        game.signalDamage = 0;
        game.swarmMode = "lance";
        game.swarmTime = .8;
        game.lanceX = game.targetX;
        game.lanceY = game.targetY;
        damageTarget(amount);
      }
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
      game.swarmTime = Math.max(0, game.swarmTime - dt);
      if (game.swarmTime === 0) game.swarmMode = null;
      addCharge(dt * 3);
      const ability = controls.ability;
      controls.ability = null;
      if (ability && !game.swarmMode && game.swarmCharge >= swarmCosts[ability]) {
        addCharge(-swarmCosts[ability]);
        game.swarmMode = ability;
        game.swarmTime = ability === "shield" ? 1.7 : .65;
        if (ability === "lance") {
          game.lanceX = aim.x;
          game.lanceY = aim.y;
          if (Math.hypot(aim.x - game.targetX, aim.y - game.targetY) < 1.25) {
            damageTarget(2);
          }
        }
      }
      game.cooldown = Math.max(0, game.cooldown - dt);
      if (game.phase === "flight" && (controls.firing || controls.shot || has(" ")) && !game.cooldown) {
        const laser = game.lasers.find(shot => !shot.active);
        if (laser) {
          laser.active = true;
          laser.x = game.x;
          laser.y = game.y;
          laser.z = shipDepth - 1.1;
          const travel = (laser.z - targetDepth) / 39;
          const aimedAtShield = Math.hypot(aim.x - game.targetX, aim.y - game.targetY) < .62;
          const destination = aimedAtShield ? targetPosition(game.index, game.targetAge + travel * .8) : aim;
          laser.vx = (destination.x - laser.x) / travel;
          laser.vy = (destination.y - laser.y) / travel;
          game.cooldown = .23;
        }
      }
      controls.shot = false;
      for (const laser of game.lasers) {
        if (!laser.active) continue;
        const previousZ = laser.z;
        const previousX = laser.x;
        const previousY = laser.y;
        laser.z -= dt * 39;
        laser.x += laser.vx * dt;
        laser.y += laser.vy * dt;
        if (previousZ >= targetDepth && laser.z <= targetDepth) {
          const impact = (previousZ - targetDepth) / (previousZ - laser.z);
          const impactX = MathUtils.lerp(previousX, laser.x, impact);
          const impactY = MathUtils.lerp(previousY, laser.y, impact);
          if (Math.hypot(impactX - game.targetX, impactY - game.targetY) < 1.13 - game.index * .075) {
            laser.active = false;
            damageTarget(1);
            if (game.phase !== "flight") break;
          }
        }
        if (laser.z < -42) laser.active = false;
      }
      if (game.phase === "flight") {
        game.invulnerability = Math.max(0, game.invulnerability - dt);
        game.enemyCooldown -= dt;
        if (game.enemyCooldown <= 0) {
          const speed = enemySpeed(game.index);
          const travel = (shipDepth - targetDepth) / speed;
          const offsets = game.index >= 2 ? [-1.25, 0, 1.25] : [0];
          for (const offset of offsets) {
            const shot = game.enemies.find(enemy => !enemy.active);
            if (!shot) break;
            Object.assign(shot, {
              active: true, x: game.targetX, y: game.targetY, z: targetDepth,
              vx: (game.x + offset - game.targetX) / travel,
              vy: (game.y - game.targetY) / travel,
            });
          }
          game.enemyCooldown = enemyInterval(game.index);
        }
        for (const shot of game.enemies) {
          if (!shot.active) continue;
          const speed = enemySpeed(game.index);
          const previousZ = shot.z;
          shot.z += dt * speed;
          shot.x += shot.vx * dt;
          shot.y += shot.vy * dt;
          if (previousZ < shipDepth && shot.z >= shipDepth) {
            const excess = (shot.z - shipDepth) / speed;
            const distance = Math.hypot(shot.x - shot.vx * excess - game.x, shot.y - shot.vy * excess - game.y);
            if (game.swarmMode === "shield" && distance < 1.45) {
              addCharge(8);
            } else if (distance < .85 && game.invulnerability === 0) {
              game.hull--;
              game.invulnerability = .8;
              onHullHit(game.hull);
              if (game.hull <= 0) {
                clearShots(game);
                game.phase = "retry";
                onRetry();
                break;
              }
            } else if (distance >= .85) {
              addCharge(6);
            }
            shot.active = false;
          }
        }
      }
    }
    const currentCharge = Math.floor(game.swarmCharge);
    if (displayedCharge.current !== currentCharge) {
      displayedCharge.current = currentCharge;
      onSwarmCharge(currentCharge);
    }
    if (swarm.current) {
      swarm.current.visible = game.phase === "flight" || game.phase === "signal";
      if (game.phase === "flight") {
        const count = swarmPositions.length / 3;
        const active = Math.round(count * (.25 + game.swarmCharge / 100 * .75));
        const blend = 1 - Math.exp(-dt * 12);
        for (let i = 0; i < count; i++) {
          const angle = i * goldenAngle + game.elapsed * 2.4;
          const latitude = 1 - 2 * i / (count - 1);
          const radius = Math.sqrt(1 - latitude * latitude);
          if (game.swarmMode === "shield") {
            const distance = 1.65;
            swarmVector.set(game.x + Math.cos(angle) * radius * distance,
              game.y + latitude * distance, shipDepth + Math.sin(angle) * radius * distance);
          } else if (game.swarmMode === "lance") {
            const progress = ((i * .618 + game.elapsed * 2.5) % 1);
            const width = .33 * Math.sin(progress * Math.PI);
            swarmVector.set(MathUtils.lerp(game.x, game.lanceX, progress) + Math.cos(angle) * width,
              MathUtils.lerp(game.y, game.lanceY, progress) + Math.sin(angle) * width,
              MathUtils.lerp(shipDepth - .8, targetDepth, progress));
          } else {
            const orbit = 1.25 + (i % 7) * .06;
            swarmVector.set(game.x + Math.cos(angle) * orbit, game.y + Math.sin(angle) * orbit * .31,
              shipDepth + Math.sin(angle) * .72 + (i % 3) * .14);
          }
          const offset = i * 3;
          swarmPositions[offset] = MathUtils.lerp(swarmPositions[offset], swarmVector.x, blend);
          swarmPositions[offset + 1] = MathUtils.lerp(swarmPositions[offset + 1], swarmVector.y, blend);
          swarmPositions[offset + 2] = MathUtils.lerp(swarmPositions[offset + 2], swarmVector.z, blend);
        }
        swarm.current.geometry.setDrawRange(0, game.swarmMode ? count : active);
        swarm.current.geometry.attributes.position.needsUpdate = true;
      }
    }
    if (ship.current) {
      const previousX = ship.current.position.x;
      ship.current.position.set(game.x, game.y, shipDepth);
      ship.current.visible = (game.phase === "flight" || game.phase === "signal") && (game.invulnerability === 0 || Math.floor(game.elapsed * 15) % 2 === 0);
      ship.current.rotation.z = MathUtils.lerp(ship.current.rotation.z, -(game.x - previousX) * 2, .13);
      ship.current.rotation.x = -.08 + Math.sin(game.elapsed * 2) * .025;
    }
    if (target.current) {
      target.current.visible = game.phase === "flight" || game.phase === "signal";
      target.current.position.set(game.targetX, game.targetY, targetDepth);
      target.current.rotation.y += dt * .47;
      target.current.rotation.x = Math.sin(game.elapsed * .7) * .25;
      target.current.scale.setScalar(1 - game.index * .045);
    }
    if (ring.current) ring.current.rotation.z = game.elapsed * .48;
    game.lasers.forEach((laser, i) => {
      const visual = lasers.current[i];
      if (!visual) return;
      visual.visible = laser.active;
      if (laser.active) visual.position.set(laser.x, laser.y, laser.z);
    });
    if (charge.current) {
      charge.current.visible = game.phase === "flight" && game.enemyCooldown < .8;
      charge.current.position.set(game.targetX, game.targetY, targetDepth);
      charge.current.scale.setScalar(1 + Math.max(0, game.enemyCooldown) * .7);
    }
    game.enemies.forEach((shot, i) => {
      const visual = enemies.current[i];
      if (!visual) return;
      visual.visible = shot.active;
      if (shot.active) {
        visual.position.set(shot.x, shot.y, shot.z);
        visual.rotation.set(-Math.atan2(shot.vy, enemySpeed(game.index)), Math.atan2(shot.vx, enemySpeed(game.index)), 0);
      }
    });
    game.hitFlash = Math.max(0, game.hitFlash - dt * 2.5);
    if (flash.current) {
      flash.current.visible = game.hitFlash > 0;
      flash.current.position.copy(hitTarget);
      flash.current.scale.setScalar(1 + (1 - game.hitFlash) * 2);
    }
    camera.position.lerp(cameraTarget.set(game.x * .13, 2.9 + game.y * .12, 13.5), 1 - Math.exp(-dt * 4));
    camera.lookAt(game.x * .07, .25 + game.y * .07, -11);
    camera.updateMatrixWorld();

    if (reveal.current) {
      const showFrame = game.phase === "project" || game.phase === "signal";
      if (revealPhase.current !== game.phase) {
        revealAge.current = 0;
        revealPhase.current = game.phase;
      }
      reveal.current.visible = showFrame;
      if (!showFrame) {
        revealAge.current = 0;
      } else {
        revealAge.current += dt;
        const bounds = revealRef.current?.getBoundingClientRect();
        const canvas = gl.domElement.getBoundingClientRect();
        if (bounds && canvas.width && canvas.height) {
          const padding = 9;
          const edges = [
            [bounds.left - padding, bounds.top - padding],
            [bounds.right + padding, bounds.top - padding],
            [bounds.right + padding, bounds.bottom + padding],
            [bounds.left - padding, bounds.bottom + padding],
          ];
          edges.forEach(([x, y], i) => {
            ndc.set((x - canvas.left) / canvas.width * 2 - 1, 1 - (y - canvas.top) / canvas.height * 2);
            ray.setFromCamera(ndc, camera);
            ray.ray.intersectPlane(revealPlane, corners[i]);
          });
          const progress = MathUtils.smoothstep(revealAge.current, .08, 1.15);
          const burst = Math.sin(progress * Math.PI) * 3.5;
          for (let i = 0; i < revealPositions.length / 3; i++) {
            const edge = i % 4;
            const t = Math.floor(i / 4) / (revealPositions.length / 12);
            const a = corners[edge], b = corners[(edge + 1) % 4];
            const angle = i * goldenAngle;
            const drift = Math.sin(i * 19.3 + game.elapsed * 1.1) * .045;
            revealPositions[i * 3] = MathUtils.lerp(game.targetX, MathUtils.lerp(a.x, b.x, t), progress) + Math.cos(angle) * (burst + drift);
            revealPositions[i * 3 + 1] = MathUtils.lerp(game.targetY, MathUtils.lerp(a.y, b.y, t), progress) + Math.sin(angle) * (burst + drift);
            revealPositions[i * 3 + 2] = MathUtils.lerp(targetDepth, MathUtils.lerp(a.z, b.z, t), progress) + Math.sin(i * 2.1) * burst;
          }
          reveal.current.geometry.attributes.position.needsUpdate = true;
        }
      }
    }
  });
  return <>
    <points ref={swarm} frustumCulled={false} visible={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[swarmPositions, 3]} /></bufferGeometry>
      <pointsMaterial color={palette.signal} size={.045} opacity={.85} transparent depthWrite={false} toneMapped={false} />
    </points>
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
    <group ref={charge} visible={false}>
      <mesh><torusGeometry args={[1.6, .025, 8, 72]} /><meshBasicMaterial color={danger} toneMapped={false} /></mesh>
      <SurfaceParticles radius={1.5} color={danger} count={90} size={.08} />
    </group>
    <points ref={reveal} visible={false} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[revealPositions, 3]} /></bufferGeometry>
      <pointsMaterial color={palette.signal} size={.035} transparent opacity={.88} depthWrite={false} toneMapped={false} />
    </points>
    {game.enemies.map((_, index) => <mesh key={index} ref={node => { enemies.current[index] = node; }} visible={false}>
      <boxGeometry args={[.13, .13, .85]} /><meshBasicMaterial color={danger} toneMapped={false} />
    </mesh>)}
    {game.lasers.map((_, index) => <mesh key={index} ref={node => { lasers.current[index] = node; }} visible={false}>
      <boxGeometry args={[.045, .045, 1.12]} /><meshBasicMaterial color={palette.signal} toneMapped={false} />
    </mesh>)}
  </>;
}

export default function GalaxyScene(props: {
  game: GalaxyGame; input: RefObject<GalaxyControls>; theme: GalaxyTheme; visible: boolean;
  onHit: (shield: number) => void; onUnlock: (index: number) => void;
  onHullHit: (hull: number) => void; onSwarmCharge: (charge: number) => void; onRetry: () => void; revealRef: RefObject<HTMLElement | null>;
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
