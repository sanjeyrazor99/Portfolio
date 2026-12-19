import { useEffect, type RefObject } from "react";

export function useStudioMotion(rootRef: RefObject<HTMLDivElement | null>, onActiveProject: (id: string) => void, onChapterChange: (id: string) => void) {
  useEffect(() => {
    const root = rootRef.current;
    const hero = root?.querySelector<HTMLElement>(".studio-hero");
    if (!root || !hero) return;

    const professional = root.classList.contains("professional-mode");
    const dock = professional ? root.querySelector<HTMLElement>(".professional-dock") : null;
    const updateDock = (chapter: string) => {
      const link = dock?.querySelector<HTMLElement>(`a[href="#${chapter}"]`);
      if (!dock || !link) return;
      const left = `${link.offsetLeft}px`;
      const width = `${link.offsetWidth}px`;
      if (dock.style.getPropertyValue("--dock-active-left") !== left) dock.style.setProperty("--dock-active-left", left);
      if (dock.style.getPropertyValue("--dock-active-width") !== width) dock.style.setProperty("--dock-active-width", width);
      if (!dock.hasAttribute("data-dock-ready")) dock.dataset.dockReady = "true";
    };
    const professionalSelector = [
      ".studio-gallery-sidebar > h2", ".project-view-options", ".studio-project-index", ".studio-search",
      ".studio-filters", ".studio-gallery-count", ".studio-project-heading", ".studio-project-notes",
      ".studio-project > a", ".studio-project-figure figcaption", ".studio-role-gallery-index > h2",
      ".studio-role-gallery-index nav", ".studio-role-screen-header", ".studio-role-screen-body",
      ".studio-section-head", ".studio-skills-categories", ".studio-skill-bank", ".studio-skill-inspector",
      ".studio-education > div", ".personality-content > .match-heading", ".personality-gallery-tile > h3",
      ".movie-favorites", ".match-contact > .match-heading", ".portfolio-chat",
    ].join(", ");
    const professionalTargets = new Set<HTMLElement>();
    const refreshProfessionalTargets = () => {
      if (!professional) return;
      const current = Array.from(root.querySelectorAll<HTMLElement>(professionalSelector));
      current.forEach((target, index) => {
        if (professionalTargets.has(target)) return;
        professionalTargets.add(target);
        target.dataset.professionalScroll = "true";
        target.style.setProperty("--professional-delay", `${(index % 4) * 46}ms`);
      });
      for (const target of professionalTargets) {
        if (!root.contains(target)) professionalTargets.delete(target);
      }
    };
    const smoothstep = (n: number) => n * n * (3 - 2 * n);
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    const drawProfessional = (viewport: number) => {
      refreshProfessionalTargets();
      // Layout is read in one pass and writes are batched afterward.
      const frames = Array.from(professionalTargets, target => ({ target, bounds: target.getBoundingClientRect() }));
      for (const { target, bounds } of frames) {
        const entry = smoothstep(clamp((viewport * .98 - bounds.top) / (viewport * .36)));
        const exit = smoothstep(clamp((bounds.bottom - viewport * .03) / (viewport * .19)));
        const visibility = Math.min(entry, exit);
        const shift = (1 - entry) * 30 - (1 - exit) * 12;
        const visibilityValue = visibility.toFixed(3);
        const shiftValue = `${shift.toFixed(2)}px`;
        if (target.style.getPropertyValue("--professional-visibility") !== visibilityValue) target.style.setProperty("--professional-visibility", visibilityValue);
        if (target.style.getPropertyValue("--professional-shift") !== shiftValue) target.style.setProperty("--professional-shift", shiftValue);
        const wasVisible = target.hasAttribute("data-professional-inview");
        const visible = wasVisible
          ? bounds.bottom > -12 && bounds.top < viewport + 12
          : bounds.bottom > viewport * .07 && bounds.top < viewport * .88;
        if (wasVisible !== visible) target.toggleAttribute("data-professional-inview", visible);
      }
    };
    const clearProfessional = () => {
      for (const target of professionalTargets) {
        target.removeAttribute("data-professional-scroll");
        target.removeAttribute("data-professional-inview");
        target.style.removeProperty("--professional-delay");
        target.style.removeProperty("--professional-visibility");
        target.style.removeProperty("--professional-shift");
      }
      professionalTargets.clear();
    };
    const chapters = Array.from(root.querySelectorAll<HTMLElement>("#main > .studio-section"));
    const pinnedChapters = Array.from(root.querySelectorAll<HTMLElement>(
      "#skills > .studio-wrap, #contact > .studio-wrap",
    ));
    const measurePins = () => {
      pinnedChapters.forEach(panel => {
        const inset = Math.min(16, window.innerHeight - panel.offsetHeight - 56);
        panel.style.setProperty("--chapter-pin-top", inset + "px");
      });
    };
    const pinGeometry = new ResizeObserver(measurePins);
    pinnedChapters.forEach(panel => pinGeometry.observe(panel));
    measurePins();
    window.addEventListener("resize", measurePins);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const previewMotion = import.meta.env.DEV && new URLSearchParams(location.search).get("motion") === "on";
    const motionEnabled = () => previewMotion || !preference.matches;
    const tileSelector = ".studio-project, .studio-role-panel, .studio-skill-grid > div, .studio-education > div, .portfolio-chat";
    let tile: HTMLElement | null = null;
    let pointerFrame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;

    function clearTile() {
      tile?.removeAttribute("data-studio-lit");
      tile = null;
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
    }

    function lightTile(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !motionEnabled()) return;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(tileSelector) : null;
      if (tile !== next) {
        clearTile();
        tile = next;
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!tile || pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (!tile) return;
        const rect = tile.getBoundingClientRect();
        tile.style.setProperty("--tile-light-x", (pointerX - rect.left) + "px");
        tile.style.setProperty("--tile-light-y", (pointerY - rect.top) + "px");
        tile.setAttribute("data-studio-lit", "");
      });
    }
    let reveal: IntersectionObserver | undefined;

    let activeProject = "";
    let currentChapter = "home";
    const about = root.querySelector("#about");

    function draw() {
      frame = 0;
      if (!root || !hero) return;
      const viewport = window.innerHeight;
      const scroll = Math.max(0, window.scrollY);
      const range = document.documentElement.scrollHeight - viewport;
      const progress = range > 0 ? Math.min(1, scroll / range) : 0;
      root.style.setProperty("--studio-progress", String(progress));
      const motion = motionEnabled();
      let closest = "";
      let distance = Infinity;
      for (const card of root.querySelectorAll<HTMLElement>("#project-carousel > .studio-project")) {
        const figure = card.querySelector<HTMLElement>(".studio-project-figure");
        if (!figure) continue;
        const bounds = figure.getBoundingClientRect();
        const center = root.classList.contains("professional-mode") ? bounds.top + bounds.height / 2 : card.getBoundingClientRect().top + figure.offsetHeight / 2;
        const offset = (center - viewport * .48) / (viewport * .6);
        if (motion) card.style.setProperty("--project-offset", String(Math.max(-1, Math.min(1, offset))));
        if (Math.abs(offset) < distance) {
          distance = Math.abs(offset);
          closest = card.id.slice("project-".length);
        }
      }
      if (closest !== activeProject) {
        activeProject = closest;
        onActiveProject(closest);
      }
      const scenes = chapters.map(chapter => ({ chapter, bounds: chapter.getBoundingClientRect() }));
      const aboutThreshold = root.classList.contains("professional-mode") ? Math.max(110, viewport * .13) : 1;
      let nextChapter = about && about.getBoundingClientRect().top <= aboutThreshold ? "about" : "home";
      for (const { chapter, bounds } of scenes) {
        if (bounds.top <= viewport * .38) nextChapter = chapter.id;
      }
      if (currentChapter !== nextChapter) {
        currentChapter = nextChapter;
        onChapterChange(nextChapter);
      }
      if (professional) updateDock(nextChapter);
      if (!motion) return;
      if (professional) drawProfessional(viewport);

      const first = scenes[0]?.bounds.top ?? viewport;
      root.style.setProperty("--cover-exit", String(1 - Math.max(0, Math.min(1, first / viewport))));
      for (const { chapter, bounds } of scenes) {
        const top = bounds.top;
        const entry = Math.max(0, Math.min(1, (viewport - top) / (viewport * .82)));
        const depth = 1 - entry * entry * (3 - 2 * entry);
        chapter.style.setProperty("--chapter-depth", String(depth));
        const exit = 1 - Math.max(0, Math.min(1, bounds.bottom / (viewport * .62)));
        chapter.style.setProperty("--scene-exit", String(exit));
      }

    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function stopReveals() {
      reveal?.disconnect();
      root?.querySelectorAll("[data-studio-enter]").forEach(element => {
        element.removeAttribute("data-studio-enter");
      });
    }

    function setMotion() {
      clearTile();
      stopReveals();
      schedule();
      if (!root) return;
      root.toggleAttribute("data-studio-motion", motionEnabled());
      if (professional) {
        if (!motionEnabled()) clearProfessional();
        return;
      }
      if (typeof IntersectionObserver === "undefined") return;

      reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-studio-enter", "ready");
          reveal?.unobserve(entry.target);
        }
      }, { rootMargin: "0px 0px -2% 0px" });

      function register(elements: Iterable<Element>) {
        if (!motionEnabled()) return;
        for (const element of elements) {
          if (element.hasAttribute("data-studio-enter")) continue;
          if (element.getBoundingClientRect().top < window.innerHeight) continue;
          element.setAttribute("data-studio-enter", "waiting");
          reveal?.observe(element);
        }
      }

      register(root.querySelectorAll("[data-reveal]"));

    }

    setMotion();
    root.addEventListener("pointermove", lightTile, { passive: true });
    root.addEventListener("pointerleave", clearTile);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", setMotion);
    const size = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    size?.observe(root);
    if (dock) size?.observe(dock);
    return () => {
      stopReveals();
      clearProfessional();
      clearTile();
      root.removeEventListener("pointermove", lightTile);
      root.removeEventListener("pointerleave", clearTile);
      root.removeAttribute("data-studio-motion");
      dock?.removeAttribute("data-dock-ready");
      size?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("resize", measurePins);
      pinGeometry.disconnect();
      preference.removeEventListener("change", setMotion);
    };
  }, [rootRef, onActiveProject, onChapterChange]);
}
