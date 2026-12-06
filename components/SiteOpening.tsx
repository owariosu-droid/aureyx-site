"use client";

import { useEffect, useRef, useState } from "react";
import "./site-opening.css";

const OPENING_SESSION_KEY = "aureyx-opening-seen-v2";

export default function SiteOpening() {
  const [visible, setVisible] = useState(true);
  const layer = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const dismiss = useRef<() => void>(() => {});
  useEffect(() => {
    if (!visible) return;
    const main = document.getElementById("main-content");
    const previous = document.activeElement;
    const originalInert = main?.inert ?? false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const started = performance.now();
    let finished = false;
    let minimum: ReturnType<typeof setTimeout> | undefined;
    let exit: ReturnType<typeof setTimeout> | undefined;
    const restore = () => {
      if (main) main.inert = originalInert;
      if (layer.current?.contains(document.activeElement)) {
        if (previous instanceof HTMLElement && previous !== document.body && previous.isConnected) previous.focus({ preventScroll: true });
        else skip.current?.blur();
      }
    };
    const finish = (immediate = false) => {
      if (finished) return;
      finished = true;
      clearTimeout(minimum);
      restore();
      if (layer.current) layer.current.dataset.leaving = "true";
      exit = setTimeout(() => setVisible(false), immediate ? 0 : 220);
    };
    const maximum = setTimeout(() => finish(), 3800);
    dismiss.current = () => finish();
    let seen = false;
    try { seen = sessionStorage.getItem(OPENING_SESSION_KEY) === "yes"; sessionStorage.setItem(OPENING_SESSION_KEY, "yes"); } catch { /* The intro still exits when browser storage is unavailable. */ }
    const expired = layer.current && getComputedStyle(layer.current).visibility === "hidden";
    if (seen || motion.matches || document.hidden || expired) { finish(true); return () => { clearTimeout(maximum); clearTimeout(exit); restore(); }; }
    if (main) main.inert = true;
    skip.current?.focus({ preventScroll: true });
    const ready = () => {
      if (finished) return;
      minimum = setTimeout(() => finish(), Math.max(0, 2800 - (performance.now() - started)));
    };
    const loaded = () => { void document.fonts.ready.then(ready, ready); };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
      if (event.key === "Tab" && !finished) { event.preventDefault(); skip.current?.focus({ preventScroll: true }); }
    };
    const hidden = () => { if (document.hidden) finish(true); };
    if (document.readyState === "complete") loaded();
    else window.addEventListener("load", loaded, { once: true });
    document.addEventListener("keydown", key, true);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      finished = true;
      clearTimeout(maximum); clearTimeout(minimum); clearTimeout(exit);
      window.removeEventListener("load", loaded);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("visibilitychange", hidden);
      restore();
    };
  }, [visible]);
  if (!visible) return null;
  return <div ref={layer} className="site-opening" role="dialog" aria-modal="true" aria-label="Opening Aureyx">
    <div className="opening-grain" aria-hidden="true" />
    <div className="opening-orbit" aria-hidden="true" />
    <div className="opening-center"><p className="opening-kicker">INDEPENDENT MUSIC &amp; ART</p><div className="opening-wordmark" aria-hidden="true"><span>Aureyx</span><span>Aureyx</span></div><div className="opening-signal" aria-hidden="true"><i /></div><p className="opening-status" role="status">Opening Aureyx</p></div>
    <button ref={skip} className="opening-skip" type="button" onClick={() => dismiss.current()}>Skip intro <span aria-hidden="true">↗</span></button>
  </div>;
}
