import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Maximize, Minimize, RotateCcw, Crosshair, Shield, Zap, Radio } from "lucide-react";
import { matchProjects } from "@/data/projects";
import { pulseHaptic } from "@/lib/haptics";
import { PitchCanvasBoundary } from "../PitchBall";
import GalaxyProjectVisual from "./GalaxyProjectVisual";
import SignalChallenge from "./SignalChallenge";
import { signalRewards, type SignalTier } from "./decoder";
import type { GalaxyTheme } from "./appearance";
import GalaxyScene from "./GalaxyScene";
import { advanceGalaxy, createGalaxy, initialSwarmCharge, playerShield, retryGalaxy, swarmCosts, targetShieldFor, type GalaxyControls, type GalaxyPhase, type SwarmAbility } from "./game";

export default function PlayableGalaxy({ theme, onExit }: { theme: GalaxyTheme; onExit: () => void }) {
  const [game] = useState(createGalaxy);
  const [phase, setPhase] = useState<GalaxyPhase>("flight");
  const [shield, setShield] = useState(targetShieldFor(0));
  const [hull, setHull] = useState(playerShield);
  const [swarmCharge, setSwarmCharge] = useState(initialSwarmCharge);
  const [signalResult, setSignalResult] = useState("");
  const revealRef = useRef<HTMLElement>(null);
  const [unlocked, setUnlocked] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [visible, setVisible] = useState(true);
  const region = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const input = useRef<GalaxyControls>({ keys: new Set(), pointer: null, firing: false, shot: false, ability: null });

  useEffect(() => {
    const node = region.current;
    if (node) window.scrollTo({ top: scrollY + node.getBoundingClientRect().top, behavior: "instant" });
    node?.focus({ preventScroll: true });
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) {
        input.current.keys.clear();
        input.current.firing = false;
        input.current.shot = false;
        input.current.ability = null;
      }
    });
    if (node) observer.observe(node);
    const change = () => setFullscreen(document.fullscreenElement === node);
    document.addEventListener("fullscreenchange", change);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", change);
    };
  }, []);

  function clearInput() {
    input.current.keys.clear();
    input.current.firing = false;
    input.current.shot = false;
    input.current.ability = null;
  }

  function openSignal() {
    if (game.signalUsed || game.phase !== "flight") return;
    clearInput();
    game.signalUsed = true;
    game.phase = "signal";
    setSignalResult("");
    setPhase("signal");
  }

  function closeSignal(tier?: SignalTier, answer?: string) {
    if (game.phase !== "signal") return;
    clearInput();
    if (tier) {
      const reward = signalRewards[tier];
      game.signalDamage = reward.damage;
      game.swarmCharge = Math.min(100, game.swarmCharge + reward.charge);
      setSignalResult(`${tier} · ${answer} · ${reward.damage} shield damage`);
    } else {
      setSignalResult("Signal closed");
    }
    game.phase = "flight";
    setPhase("flight");
    requestAnimationFrame(() => region.current?.focus({ preventScroll: true }));
  }

  function resume() {
    advanceGalaxy(game);
    setSignalResult("");
    clearInput();
    setShield(game.shield);
    setHull(game.hull);
    setSwarmCharge(Math.floor(game.swarmCharge));
    setPhase(game.phase);
    requestAnimationFrame(() => region.current?.focus({ preventScroll: true }));
  }

  function retry() {
    retryGalaxy(game);
    setSignalResult("");
    clearInput();
    input.current.pointer = null;
    setShield(game.shield);
    setHull(game.hull);
    setSwarmCharge(Math.floor(game.swarmCharge));
    setPhase("flight");
    requestAnimationFrame(() => region.current?.focus({ preventScroll: true }));
  }

  function restart() {
    const fresh = createGalaxy();
    Object.assign(game, fresh);
    setSignalResult("");
    clearInput();
    input.current.pointer = null;
    setShield(targetShieldFor(0));
    setHull(playerShield);
    setSwarmCharge(initialSwarmCharge);
    setUnlocked(0);
    setPhase("flight");
    requestAnimationFrame(() => region.current?.focus({ preventScroll: true }));
  }

  function activateSwarm(ability: SwarmAbility) {
    region.current?.focus({ preventScroll: true });
    input.current.ability = ability;
  }

  async function toggleFullscreen() {
    const node = region.current;
    if (!node) return;
    try {
      setFullscreenError(false);
      if (document.fullscreenElement === node) await document.exitFullscreen();
      else await node.requestFullscreen();
      node.focus({ preventScroll: true });
    } catch {
      setFullscreenError(true);
    }
  }

  function aim(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    input.current.pointer = [x * 2 - 1, 1 - y * 2];
    if (cursor.current) {
      cursor.current.style.left = `${x * 100}%`;
      cursor.current.style.top = `${y * 100}%`;
      cursor.current.dataset.visible = "true";
    }
  }

  return <div ref={region} className="play-match galaxy-game" data-match-theme={theme} tabIndex={0} aria-label="Playable galaxy portfolio"
    onKeyDown={event => {
      if (event.target !== event.currentTarget) return;
      const key = event.key.toLowerCase();
      if (key === "escape") { if (!document.fullscreenElement) onExit(); return; }
      if (key === "t") { event.preventDefault(); openSignal(); return; }
      if (key === "q" || key === "e") {
        event.preventDefault();
        if (!event.repeat) input.current.ability = key === "q" ? "shield" : "lance";
        return;
      }
      if (!["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright"," "].includes(key)) return;
      event.preventDefault();
      input.current.keys.add(key);
      if (key !== " ") {
        input.current.pointer = null;
        if (cursor.current) delete cursor.current.dataset.visible;
      }
    }}
    onKeyUp={event => input.current.keys.delete(event.key.toLowerCase())} onBlur={clearInput}>
    <div className="galaxy-scene"
      onPointerMove={event => { if (phase === "flight") aim(event); }}
      onPointerDown={event => {
        if (phase !== "flight" || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        region.current?.focus({ preventScroll: true });
        aim(event);
        input.current.firing = true;
        input.current.shot = true;
      }}
      onPointerUp={() => { input.current.firing = false; }}
      onPointerCancel={() => { input.current.firing = false; }}
      onLostPointerCapture={() => { input.current.firing = false; }}
      onPointerLeave={() => { if (cursor.current) delete cursor.current.dataset.visible; }}>
      <PitchCanvasBoundary>
        <GalaxyScene game={game} input={input} theme={theme} visible={visible} revealRef={revealRef} onHit={remaining => {
          setShield(remaining);
          if (remaining > 0) pulseHaptic("hit");
          if (remaining > 0 && !game.signalUsed) openSignal();
        }} onHullHit={remaining => { setHull(remaining); pulseHaptic("damage"); }} onSwarmCharge={setSwarmCharge} onRetry={() => { clearInput(); setPhase("retry"); }} onUnlock={index => {
          pulseHaptic("unlock");
          clearInput();
          setUnlocked(index + 1);
          setPhase("project");
        }} />
      </PitchCanvasBoundary>
      {phase === "flight" && <span ref={cursor} className="galaxy-crosshair" aria-hidden="true"><Crosshair size={28} strokeWidth={1.2} /></span>}
    </div>
    <header className="galaxy-hud">
      <div className="galaxy-title"><span>Selected work</span><h3>Galaxy</h3></div>
      <div className="galaxy-mission-progress" aria-label={`${unlocked} of ${matchProjects.length} projects unlocked`}>
        <span>{unlocked} / {matchProjects.length}</span>
        <div aria-hidden="true">{matchProjects.map((project, index) => <i key={project.id} data-unlocked={index < unlocked} />)}</div>
        <small>Projects unlocked</small>
      </div>
      <div className="galaxy-options">
        <button type="button" onClick={toggleFullscreen} aria-pressed={fullscreen}>{fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}<span>{fullscreen ? "Exit fullscreen" : "Fullscreen"}</span></button>
        <button type="button" onClick={onExit}>Scroll projects</button>
      </div>
    </header>
    {fullscreenError && <p className="play-match-fullscreen-error" role="status">Fullscreen is unavailable in this browser.</p>}
    {phase === "flight" && <>
      <div className="galaxy-target" aria-live="polite"><span>Target {game.index + 1}</span><strong>{matchProjects[game.index].title}</strong>
        <div className="galaxy-shield" aria-label={`Shield ${shield} of ${targetShieldFor(game.index)}`}>{Array.from({length: targetShieldFor(game.index)}, (_, index) => <i key={index} data-active={index < shield} />)}</div>
      </div>
      {!game.signalUsed && <button className="galaxy-signal-trigger" type="button" onClick={openSignal}>
        <Radio size={14} /> Decode signal <kbd>T</kbd>
      </button>}
      {signalResult && <p className="galaxy-signal-result" role="status">{signalResult}</p>}
      <div className="galaxy-hull" aria-label={`Hull ${hull} of ${playerShield}`}>
        <span>Hull integrity</span><div className="galaxy-shield">{Array.from({length: playerShield}, (_, index) => <i key={index} data-active={index < hull} />)}</div>
      </div>
      <div className="galaxy-swarm-controls">
        <div className="galaxy-swarm-status"><span>Swarm charge</span><strong>{swarmCharge}%</strong></div>
        <div className="galaxy-swarm-meter" role="progressbar" aria-label="Swarm charge" aria-valuemin={0} aria-valuemax={100} aria-valuenow={swarmCharge}>
          <i style={{width: `${swarmCharge}%`}} />
        </div>
        <div className="galaxy-swarm-actions">
          <button type="button" disabled={swarmCharge < swarmCosts.shield || !!game.swarmMode} onClick={() => activateSwarm("shield")} title="Protect against incoming fire. Costs 35% charge">
            <Shield size={14} /> Shield <kbd>Q</kbd>
          </button>
          <button type="button" disabled={swarmCharge < swarmCosts.lance || !!game.swarmMode} onClick={() => activateSwarm("lance")} title="Aim at the target and fire a concentrated particle beam. Costs 60% charge">
            <Zap size={14} /> Lance <kbd>E</kbd>
          </button>
        </div>
      </div>
      <p className="galaxy-controls"><span className="galaxy-controls-desktop">Aim and fire. Type answers to incoming signals for extra damage. Q shields, E fires a lance.</span><span className="galaxy-controls-touch">Drag to aim and fire. Decode signals by typing an answer.</span></p>
      <button className="galaxy-fire" type="button" onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        input.current.firing = true;
        input.current.shot = true;
      }} onPointerUp={() => { input.current.firing = false; }} onPointerCancel={() => { input.current.firing = false; }}
        onLostPointerCapture={() => { input.current.firing = false; }} onClick={() => { input.current.shot = true; region.current?.focus({ preventScroll: true }); }}>
        <Crosshair size={18} /> Fire
      </button>
    </>}
    {phase === "signal" && <SignalChallenge index={game.index} revealRef={revealRef} onSuccess={closeSignal} onSkip={() => closeSignal()} />}
    {phase === "project" && <ProjectReveal index={unlocked - 1} signalResult={signalResult} revealRef={revealRef} onContinue={resume} />}
    {phase === "retry" && <div className="galaxy-complete galaxy-retry" role="status">
      <h3>Hull breached</h3><p>Keep moving when the enemy charges. Your unlocked projects are saved.</p>
      <button type="button" onClick={retry} autoFocus><RotateCcw size={16} /> Retry target</button>
    </div>}
    {phase === "complete" && <div className="galaxy-complete" role="status">
      <h3>Mission complete</h3><p>All {matchProjects.length} projects unlocked.</p>
      <button type="button" onClick={restart}><RotateCcw size={16} /> Play again</button>
    </div>}
  </div>;
}

function ProjectReveal({ index, revealRef, onContinue, signalResult }: {
  index: number; revealRef: React.RefObject<HTMLElement | null>; onContinue: () => void; signalResult: string;
}) {
  const project = matchProjects[index];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  if (!project) return null;
  return <section ref={revealRef} className="galaxy-project-reveal" aria-labelledby="galaxy-project-title">
    <div className="galaxy-reveal-content">
      <div className="galaxy-reveal-visual"><GalaxyProjectVisual kind={project.kind} /></div>
      <div className="galaxy-reveal-details">
        <p className="galaxy-reveal-status">Project unlocked · {project.role}</p>
        {signalResult && signalResult !== "Signal closed" && <p className="galaxy-reveal-signal-score">{signalResult}</p>}
        <h2 ref={heading} tabIndex={-1} id="galaxy-project-title">{project.title}</h2>
        <p className="galaxy-reveal-subtitle">{project.subtitle}</p>
        <p className="galaxy-reveal-description">{project.description}</p>
        <ul className="galaxy-reveal-tags" aria-label="Technologies and metrics">
          {[...project.techStack, ...project.metrics].map(tag => <li key={tag}>{tag}</li>)}
        </ul>
        <div className="galaxy-reveal-actions">
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo ↗</a>}
          {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
          <button type="button" onClick={onContinue}>{index === matchProjects.length - 1 ? "Finish mission" : "Continue mission"} <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </div>
  </section>;
}
