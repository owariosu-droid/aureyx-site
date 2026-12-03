"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function SiteAtmosphere() {
  const progress = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const allowsMicrophone = (path: string) => path === "/studio" || path === "/for-fun/pitch-detector" || path === "/for-fun/bpm-finder";
  const documentMicrophonePolicy = useRef(allowsMicrophone(pathname));

  useEffect(() => {
    // Permissions-Policy belongs to the document, not an RSC/navigation response.
    // Reload only when crossing this boundary; never globally enable the microphone.
    if (documentMicrophonePolicy.current !== allowsMicrophone(pathname)) {
      window.location.replace(window.location.href);
      return;
    }
    let frame = 0;
    let available = 0;
    const updateProgress = () => {
      if (frame || document.hidden) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const value = available > 0 ? Math.min(1, window.scrollY / available) : 0;
        progress.current?.style.setProperty("--scroll-progress", String(value));
      });
    };
    const measure = () => {
      available = document.documentElement.scrollHeight - window.innerHeight;
      updateProgress();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    measure();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    // Keep decoration, but only animate it while its section can be seen.
    const animatedRegions = document.querySelectorAll<HTMLElement>(".transmission-hero,.transmission-section,.transmission-ticker,.iyune-dream-section");
    const animationObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute("data-animation-paused", !entry.isIntersecting);
      }
    });
    animatedRegions.forEach((target) => animationObserver.observe(target));
    const visibilityChanged = () => {
      document.documentElement.toggleAttribute("data-animation-paused", document.hidden);
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else measure();
    };
    document.addEventListener("visibilitychange", visibilityChanged);
    visibilityChanged();
    const targets = document.querySelectorAll<HTMLElement>("main > header, main > section, .artist-directory-card, .artist-profile-card, .osu-panel, .home-video-channel, .transmission-release, .home-linktree-card, .fun-card");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -5%" });
    targets.forEach((target, index) => {
      target.classList.add("site-reveal");
      target.style.setProperty("--reveal-delay", `${(index % 5) * 55}ms`);
      if (reduceMotion) target.classList.add("is-visible");
      else observer.observe(target);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", visibilityChanged);
      document.documentElement.removeAttribute("data-animation-paused");
      animatedRegions.forEach((target) => target.removeAttribute("data-animation-paused"));
      animationObserver.disconnect();
      resize.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return <div ref={progress} className="site-scroll-progress" aria-hidden="true" />;
}
