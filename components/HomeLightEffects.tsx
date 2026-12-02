"use client";
import { useEffect } from "react";

export default function HomeLightEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home-editorial");
    if (!root) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let active: HTMLElement | null = null;
    let x = 50, y = 50;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      active?.style.removeProperty("--light-x");
      active?.style.removeProperty("--light-y");
      active?.removeAttribute("data-light-hover");
      active = null;
    };
    const paint = () => {
      frame = 0;
      active?.style.setProperty("--light-x", `${x}%`);
      active?.style.setProperty("--light-y", `${y}%`);
    };
    const move = (event: PointerEvent) => {
      if (document.documentElement.dataset.theme !== "light" || motion.matches || !pointer.matches || event.pointerType !== "mouse") { reset(); return; }
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(".transmission-founder-copy,.home-video-channel,.home-linktree-card,.transmission-explore-card") : null;
      if (!target || !root.contains(target)) { reset(); return; }
      if (target !== active) { reset(); active = target; active.dataset.lightHover = "true"; }
      const rect = target.getBoundingClientRect();
      x = Math.min(100, Math.max(0, (event.clientX - rect.left) / rect.width * 100));
      y = Math.min(100, Math.max(0, (event.clientY - rect.top) / rect.height * 100));
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const hidden = () => { if (document.hidden) reset(); };
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", hidden);
    motion.addEventListener("change", reset);
    pointer.addEventListener("change", reset);
    return () => {
      reset(); root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", hidden); motion.removeEventListener("change", reset); pointer.removeEventListener("change", reset);
    };
  }, []);
  return null;
}
