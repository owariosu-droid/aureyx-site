"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./site-opening.css";

const OPENING_SESSION_KEY = "aureyx-opening-seen-v3";
const tones = [5, 10, 17, 24, 13, 20, 28, 16, 23, 12, 19, 9, 5];
const sparks = [[12, 25], [24, 72], [33, 14], [68, 19], [86, 32], [77, 76], [54, 84], [16, 54], [89, 61], [42, 79], [61, 11], [72, 46]];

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
    <div className="opening-frame" aria-hidden="true"><span /><span /><span /><span /></div>
    <div className="opening-eclipse" aria-hidden="true" />
    <svg className="opening-astrolabe" viewBox="0 0 700 700" fill="none" stroke="url(#opening-silver)" strokeWidth="1" aria-hidden="true" focusable="false">
      <defs><linearGradient id="opening-silver" x1="100" y1="80" x2="580" y2="620" gradientUnits="userSpaceOnUse"><stop stopColor="#ebe1cf" stopOpacity=".7" /><stop offset=".45" stopColor="#b6a5d2" stopOpacity=".06" /><stop offset="1" stopColor="#b9cde4" stopOpacity=".5" /></linearGradient></defs>
      <g className="opening-arches"><path d="M150 555V350Q150 220 350 102Q550 220 550 350V555M190 580V365Q190 270 350 170Q510 270 510 365V580" /><path d="M80 350h65m410 0h65M350 55v65m0 460v65" /><path d="m350 30 7 17-7 17-7-17Zm0 606 7 17-7 17-7-17ZM30 350l17-7 17 7-17 7Zm606 0 17-7 17 7-17 7Z" /></g>
      <g className="opening-dial-outer"><circle cx="350" cy="350" r="294" strokeDasharray="1 12" /><circle cx="350" cy="350" r="309" strokeDasharray="120 365" /><circle cx="350" cy="56" r="3" className="opening-orbit-light" /></g>
      <g className="opening-dial-inner"><circle cx="350" cy="350" r="269" /><path d="M81 350a269 269 0 0 1 269-269m0 538a269 269 0 0 0 269-269" strokeWidth="2" /><circle cx="81" cy="350" r="2" className="opening-orbit-light" /></g>
      <circle cx="350" cy="350" r="236" className="opening-inner-ring" />
    </svg>
    <div className="opening-constellation" aria-hidden="true">{sparks.map(([x, y], index) => <i key={index} style={{ "--spark-x": `${x}%`, "--spark-y": `${y}%`, "--spark-delay": `${index * -.19}s` } as CSSProperties} />)}</div>
    <div className="opening-center"><p className="opening-kicker"><span aria-hidden="true">✦</span> INDEPENDENT MUSIC &amp; ART <span aria-hidden="true">✦</span></p><div className="opening-wordmark" aria-hidden="true"><span>Aureyx</span><span>Aureyx</span></div><div className="opening-signal" aria-hidden="true">{tones.map((height, index) => <i key={index} style={{ height, "--tone": index } as CSSProperties} />)}</div><p className="opening-status" role="status">Opening Aureyx</p></div>
    <p className="opening-caption" aria-hidden="true">SOUND <span>✧</span> IMAGE</p>
    <button ref={skip} className="opening-skip" type="button" onClick={() => dismiss.current()}>Skip intro <span aria-hidden="true">↗</span></button>
  </div>;
}
