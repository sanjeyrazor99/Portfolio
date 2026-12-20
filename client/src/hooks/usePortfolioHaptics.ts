import { useEffect, useRef, type RefObject } from "react";
import { pulseHaptic } from "@/lib/haptics";

export function usePortfolioHaptics(rootRef: RefObject<HTMLDivElement | null>, chapter: string) {
  const previousChapter = useRef(chapter);
  const recentInteraction = useRef(-Infinity);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sparks = new Set<HTMLElement>();
    const timers = new Set<number>();
    function remember(event: Event) {
      if (event.isTrusted) recentInteraction.current = performance.now();
    }

    function tap(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("button, a[href], summary, [role=button]");
      if (!control || control.matches(":disabled, [aria-disabled=true]") || !root?.contains(control)) return;
      recentInteraction.current = performance.now();
      pulseHaptic(control.closest(".professional-dock") ? "chapter" : "tap");
      if (reduced.matches) return;
      const bounds = control.getBoundingClientRect();
      const x = event.detail === 0 ? bounds.left + bounds.width / 2 : event.clientX;
      const y = event.detail === 0 ? bounds.top + bounds.height / 2 : event.clientY;
      const spark = document.createElement("span");
      spark.className = "portfolio-tap-spark";
      spark.style.left = x + "px";
      spark.style.top = y + "px";
      spark.setAttribute("aria-hidden", "true");
      for (let index = 0; index < 8; index++) {
        const point = document.createElement("i");
        const angle = index * Math.PI / 4 + .13;
        const distance = 13 + (index % 3) * 4;
        point.style.setProperty("--spark-x", Math.cos(angle) * distance + "px");
        point.style.setProperty("--spark-y", Math.sin(angle) * distance + "px");
        spark.appendChild(point);
      }
      root.appendChild(spark);
      sparks.add(spark);
      const timer = window.setTimeout(() => {
        spark.remove();
        sparks.delete(spark);
        timers.delete(timer);
      }, 380);
      timers.add(timer);
    }

    root.addEventListener("click", tap, { capture: true });
    window.addEventListener("pointerdown", remember, { passive: true });
    window.addEventListener("wheel", remember, { passive: true });
    window.addEventListener("touchmove", remember, { passive: true });
    window.addEventListener("keydown", remember);
    return () => {
      root.removeEventListener("click", tap, true);
      window.removeEventListener("pointerdown", remember);
      window.removeEventListener("wheel", remember);
      window.removeEventListener("touchmove", remember);
      window.removeEventListener("keydown", remember);
      timers.forEach(timer => clearTimeout(timer));
      sparks.forEach(spark => spark.remove());
    };
  }, [rootRef]);

  useEffect(() => {
    if (previousChapter.current === chapter) return;
    previousChapter.current = chapter;
    if (performance.now() - recentInteraction.current < 1000) pulseHaptic("chapter");
  }, [chapter]);
}
