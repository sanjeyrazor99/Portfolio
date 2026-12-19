import { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import type { Experience } from "@/data/portfolio";

export default function ProfessionalExperience({ roles }: { roles: readonly Experience[] }) {
  const run = useRef<HTMLDivElement>(null);
  const sphere = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ id: number; x: number; yaw: number } | null>(null);
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);
  const scrollTimer = useRef<number>(0);
  const updateActive = (index: number) => { activeRef.current = index; setActive(index); };
  const [staticLayout, setStaticLayout] = useState(false);

  useEffect(() => {
    const canvas = document.querySelector(".professional-particle-field canvas");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStaticLayout(motion.matches || canvas?.hasAttribute("data-unavailable") === true);
    const availability = new MutationObserver(update);
    if (canvas) availability.observe(canvas, { attributes: true, attributeFilter: ["data-unavailable"] });
    const followHash = (event?: Event) => {
      const match = /^#experience-role-(\d+)$/.exec(location.hash);
      if (match) {
        const index = Number(match[1]) - 1;
        if (index >= 0 && index < roles.length) {
          updateActive(index);
          if (event?.type === "hashchange" && run.current?.dataset.static !== "true") requestAnimationFrame(() => {
            const section = document.getElementById("experience");
            if (section) window.scrollTo({ top: scrollY + section.getBoundingClientRect().top, behavior: "instant" });
          });
        }
      } else if (location.hash === "#experience") {
        updateActive(-1);
      }
    };
    update();
    followHash();
    addEventListener("resize", update);
    addEventListener("hashchange", followHash);
    addEventListener("portfolio:experience-role", followHash);
    motion.addEventListener("change", update);
    return () => {
      availability.disconnect();
      removeEventListener("resize", update);
      removeEventListener("hashchange", followHash);
      removeEventListener("portfolio:experience-role", followHash);
      motion.removeEventListener("change", update);
    };
  }, [roles.length]);

  useEffect(() => {
    const root = run.current;
    if (!root || staticLayout) return;
    const turn = Math.PI * 2;
    const getProgress = () => {
      const bounds = root.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - innerHeight);
      return {
        travel,
        progress: Math.max(0, Math.min(1, -bounds.top / travel)),
        inside: bounds.top <= 1 && bounds.bottom >= innerHeight - 1,
      };
    };
    let lastProgress = getProgress().progress;
    let travelled = 0;
    let lastAutoRole = -1;
    const onScroll = () => {
      const { progress, travel, inside } = getProgress();
      const delta = (progress - lastProgress) * travel;
      lastProgress = progress;
      if (!inside || pointer.current) {
        travelled = 0;
        lastAutoRole = -1;
        clearTimeout(scrollTimer.current);
        return;
      }
      if (Math.abs(delta) < .5) return;
      clearTimeout(scrollTimer.current);
      travelled += Math.abs(delta);
      const current = Number(root.dataset.careerYaw ?? -Math.PI / 2);
      const yaw = current + delta / travel * turn;
      root.dataset.careerYaw = String(yaw);
      if (activeRef.current >= 0 && travelled < 22) return;
      if (activeRef.current >= 0) {
        updateActive(-1);
        if (/^#experience-role-\d+$/.test(location.hash)) history.replaceState(null, "", "#experience");
      }
      // The scroll angle is preserved when a card opens so successive small
      // scrolls keep turning the globe instead of snapping back to one role.
      if (travelled >= 48 && progress > .035 && progress < .955) {
        scrollTimer.current = window.setTimeout(() => {
          if (pointer.current || activeRef.current >= 0) return;
          const currentYaw = Number(root.dataset.careerYaw ?? 0);
          const angle = ((currentYaw + Math.PI / 2) % turn + turn) % turn;
          const index = Math.min(roles.length - 1, Math.floor(angle / turn * roles.length));
          if (index === lastAutoRole) return;
          lastAutoRole = index;
          updateActive(index);
          travelled = 0;
        }, 650);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(scrollTimer.current);
      removeEventListener("scroll", onScroll);
    };
  }, [roles.length, staticLayout]);

  const readYaw = () => Number(run.current?.dataset.careerCurrentYaw ?? 0);
  const setYaw = (yaw: number) => {
    if (run.current) run.current.dataset.careerYaw = String(yaw);
  };
  const faceRole = (index: number) => setYaw((index + .5) / roles.length * Math.PI * 2 - Math.PI / 2);

  function selectRole(index: number) {
    faceRole(index);
    clearTimeout(scrollTimer.current);
    updateActive(index);
    history.replaceState(null, "", `#experience-role-${index + 1}`);
    requestAnimationFrame(() => closeButton.current?.focus({ preventScroll: true }));
  }

  function returnToSphere() {
    clearTimeout(scrollTimer.current);
    updateActive(-1);
    if (/^#experience-role-\d+$/.test(location.hash)) history.replaceState(null, "", "#experience");
    requestAnimationFrame(() => sphere.current?.focus({ preventScroll: true }));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (active >= 0 || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    clearTimeout(scrollTimer.current);
    const yaw = readYaw();
    setYaw(yaw);
    pointer.current = { id: event.pointerId, x: event.clientX, yaw };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = "true";
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    const { x, yaw } = pointer.current;
    setYaw(yaw + (event.clientX - x) * .009);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    delete event.currentTarget.dataset.dragging;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function rotateWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && active >= 0) {
      event.preventDefault();
      returnToSphere();
    } else if (active < 0 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      setYaw(readYaw() + (event.key === "ArrowRight" ? .55 : -.55));
    }
  }

  return <div ref={run} className="professional-experience-run" data-static={staticLayout} data-career-role={active} data-career-open={active >= 0 ? 1 : 0}>
    <div className="professional-experience-stage" onKeyDown={rotateWithKeys}>
      <h2 id="experience-heading">Experience</h2>
      <div ref={sphere} className="professional-career-sphere" tabIndex={staticLayout || active >= 0 ? -1 : 0}
        aria-label="Career globe. Scroll, drag or use the left and right arrow keys to rotate. Select a role to read more."
        onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} />
      <div className="professional-experience-labels" inert={active >= 0 || staticLayout}>
        {roles.map((role, index) => <button key={role.org} type="button" data-career-label={index}
          onFocus={event => { if (event.currentTarget.matches(":focus-visible")) faceRole(index); }}
          onClick={() => selectRole(index)} aria-label={`View ${role.role} at ${role.org}`}>{role.org}</button>)}
      </div>
      <div className="professional-experience-intro" data-active={active < 0}>
        <p>Scroll or drag to rotate · Select an experience</p>
      </div>
      <div className="professional-experience-details">
        {roles.map((role, index) => <article key={role.org} id={`experience-role-${index + 1}`} className="professional-experience-role"
          data-active={active === index} inert={!staticLayout && active !== index} aria-labelledby={`experience-title-${index + 1}`}>
          {active === index && !staticLayout && <button className="professional-experience-close" ref={closeButton} type="button" onClick={returnToSphere} aria-label="Return to career globe"><X size={20} aria-hidden="true" /></button>}
          <header>
            <p className="professional-experience-org">{role.org}</p>
            <h3 id={`experience-title-${index + 1}`}>{role.role}</h3>
            <p className="professional-experience-meta">{[role.dates, role.type, role.location].filter(Boolean).join(" · ")}</p>
          </header>
          {role.bullets.length > 0 && <ul>{role.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}
          {role.aside && <p>{role.aside}</p>}
        </article>)}
      </div>
    </div>
  </div>;
}
