"use client";

import { useEffect, useRef } from "react";
import "./home-helix.css";

export default function HomeHelix() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = canvas.current;
    const paper = target?.closest<HTMLElement>(".home-paper");
    const context = target?.getContext("2d", { alpha: true });
    if (!target || !paper || !context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 760px)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    let width = 0, height = 0, frame = 0, last = 0, phase = 0;
    let onScreen = false, scroll = window.scrollY, smoothScroll = scroll;
    let paperTop = 0, paperBottom = 0;
    let disposed = false;
    let light = document.documentElement.dataset.theme === "light";
    let colors: string[] = [];
    let sprites: HTMLCanvasElement[] = [];
    const points: { x: number; y: number; depth: number; strand: number; size: number }[] = [];
    const palette = () => {
      light = document.documentElement.dataset.theme === "light";
      colors = light ? ["97,74,139", "62,112,156", "151,119,70"] : ["202,180,236", "146,191,220", "227,207,166"];
      sprites = colors.map(rgb => {
        const sprite = document.createElement("canvas"); sprite.width = sprite.height = 48;
        const ctx = sprite.getContext("2d")!;
        const glow = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
        glow.addColorStop(0, `rgba(${rgb},1)`); glow.addColorStop(.15, `rgba(${rgb},.85)`); glow.addColorStop(.4, `rgba(${rgb},.2)`); glow.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = glow; ctx.fillRect(0, 0, 48, 48); return sprite;
      });
    };
    const draw = (timestamp: number) => {
      frame = 0;
      if (disposed || document.hidden || !onScreen || Math.min(height, paperBottom - scroll) - Math.max(0, paperTop - scroll) <= 1) return;
      const constrained = mobile.matches || device.connection?.saveData || navigator.hardwareConcurrency <= 4 || (device.deviceMemory !== undefined && device.deviceMemory <= 4);
      const interval = constrained ? 1000 / 24 : 1000 / 30;
      if (!motion.matches && timestamp - last < interval) { frame = requestAnimationFrame(draw); return; }
      const delta = last ? Math.min(80, timestamp - last) : 0;
      last = timestamp;
      if (!motion.matches) phase += delta * .00024;
      smoothScroll += (scroll - smoothScroll) * (motion.matches ? 1 : .12);
      context.clearRect(0, 0, width, height);
      const count = constrained ? 65 : 125;
      const radius = Math.min(width * .26, 230);
      const center = width * (mobile.matches ? .5 : .66);
      const turn = phase + smoothScroll * .0012;
      points.length = 0;
      for (let index = 0; index < count; index++) {
        const unit = index / (count - 1);
        const angle = unit * Math.PI * 5 + turn;
        const y = (unit * 1.3 - .15) * height;
        for (let strand = 0; strand < 2; strand++) {
          const theta = angle + strand * Math.PI;
          const depth = (Math.sin(theta) + 1) / 2;
          points.push({ x: center + Math.cos(theta) * radius * (.7 + .3 * Math.sin(unit * Math.PI)), y, depth, strand, size: 2.8 + depth * 4 });
        }
        if (index % 6 === 0) {
          context.beginPath();
          context.moveTo(center + Math.cos(angle) * radius * (.7 + .3 * Math.sin(unit * Math.PI)), y);
          context.lineTo(center - Math.cos(angle) * radius * (.7 + .3 * Math.sin(unit * Math.PI)), y);
          context.strokeStyle = `rgba(${colors[2]},${light ? .12 : .16})`; context.lineWidth = .6; context.stroke();
        }
      }
      for (let strand = 0; strand < 2; strand++) {
        context.beginPath();
        for (let index = strand; index < points.length; index += 2) {
          const point = points[index];
          if (index === strand) context.moveTo(point.x, point.y);
          else context.lineTo(point.x, point.y);
        }
        context.strokeStyle = `rgba(${colors[strand]},${light ? .14 : .2})`;
        context.lineWidth = .7; context.stroke();
      }
      // Back-to-front glow sprites create depth without WebGL or per-dot filters.
      points.sort((a, b) => a.depth - b.depth);
      for (const point of points) {
        const edge = Math.max(0, Math.min(1, point.y / (height * .2), (height - point.y) / (height * .18)));
        context.globalAlpha = (.24 + point.depth * .7) * edge;
        const size = point.size * (constrained ? 2.4 : 2.8);
        context.drawImage(sprites[point.strand], point.x - size / 2, point.y - size / 2, size, size);
      }
      context.globalAlpha = 1;
      // A sparse outer dust field follows the same scroll phase.
      for (let index = 0; index < (constrained ? 18 : 36); index++) {
        const x = ((index * 179.17 + Math.sin(turn * .4 + index) * 30) % width + width) % width;
        const y = ((index * 97.13 - smoothScroll * .065 + phase * 14) % height + height) % height;
        context.fillStyle = `rgba(${colors[index % 3]},${light ? .22 : .32})`;
        const size = index % 3 === 0 ? 1.5 : 1;
        context.fillRect(x, y, size, size);
      }
      if (!motion.matches) frame = requestAnimationFrame(draw);
    };
    const start = () => { if (!frame && !disposed && onScreen && !document.hidden && Math.min(height, paperBottom - scroll) - Math.max(0, paperTop - scroll) > 1) frame = requestAnimationFrame(draw); };
    const clip = () => {
      target.style.clipPath = `inset(${Math.max(0, Math.min(height, paperTop - scroll))}px 0 ${Math.max(0, Math.min(height, scroll + height - paperBottom))}px 0)`;
    };
    const bounds = () => {
      const rect = paper.getBoundingClientRect();
      paperTop = rect.top + window.scrollY; paperBottom = paperTop + rect.height; clip();
    };
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight;
      const ratio = Math.min(devicePixelRatio || 1, mobile.matches ? 1.25 : 1.5);
      target.width = Math.round(width * ratio); target.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0); last = 0; bounds(); start();
    };
    const visibility = () => {
      cancelAnimationFrame(frame); frame = 0; last = 0; start();
    };
    const updateScroll = () => { scroll = window.scrollY; clip(); start(); };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      target.dataset.active = onScreen ? "true" : "false";
      visibility();
    });
    const theme = new MutationObserver(() => { palette(); start(); });
    const layout = new ResizeObserver(bounds);
    palette(); resize(); observer.observe(paper);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    layout.observe(paper);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", visibility);
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); theme.disconnect(); layout.disconnect();
      window.removeEventListener("resize", resize); window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", visibility); motion.removeEventListener("change", visibility);
      sprites.forEach(sprite => { sprite.width = sprite.height = 1; });
      target.width = target.height = 1;
    };
  }, []);
  return <canvas ref={canvas} className="home-helix" aria-hidden="true" />;
}
