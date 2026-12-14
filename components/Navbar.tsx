"use client";

import Link from "next/link";
import { Menu, Search, Volume2, VolumeX, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import SocialIcon from "@/components/SocialIcon";
import ThemePicker from "@/components/ThemePicker";
import { artists } from "@/data/artists";
import { releases } from "@/lib/releases";
import { desktopToolkit } from "@/data/desktop-toolkit";
import { buttonSoundsSnapshot, setButtonSounds, subscribeButtonSounds, hoverSoundsSnapshot, setHoverSounds, subscribeHoverSounds } from "@/lib/interaction-sounds";

const links = [
  { name: "Home", href: "/" }, { name: "Artists", href: "/artists" },
  { name: "Music", href: "/music" }, { name: "Videos", href: "/videos", icon: "YouTube" },
  { name: "Toolkit", href: "/studio" }, { name: "For Fun", href: "/for-fun" },
  { name: "Nocturna", href: "https://nocturnakits.gumroad.com/l/oeveok", external: true },
];

export default function Navbar() {
  const buttonSounds = useSyncExternalStore(subscribeButtonSounds, buttonSoundsSnapshot, () => true);
  const hoverSounds = useSyncExternalStore(subscribeHoverSounds, hoverSoundsSnapshot, () => true);
  const HoverIcon = hoverSounds ? Volume2 : VolumeX;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!searching) return;
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const panel = document.querySelector(".site-search-panel");
      const controls = Array.from(panel?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled)') || []);
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", trap);
    return () => { document.removeEventListener("keydown", trap); document.querySelector<HTMLElement>(".nav-search")?.focus(); };
  }, [searching]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSearching(true); }
      if (event.key === "Escape") { setSearching(false); setOpen(false); }
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const previous = document.body.style.overflow;
    if (open || searching) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open, searching]);
  const results = useMemo(() => {
    const value = query.trim().toLowerCase(); if (!value) return [];
    const destinations = [
      { label:`Aureyx Toolkit ${desktopToolkit.version}`, type:"Mac app & browser tools", href:"/studio", terms:"studio toolkit mac macos apple silicon intel github crop image artwork mp3 download youtube convert pitch bpm tools" },
      { label:"Geometry Dash", type:"Personal showcase", href:"/gaming/geometry-dash", terms:"geometry dash game progress videos" },
      { label:"Audio BPM Finder", type:"Music tool", href:"/studio?tool=bpm#browser-tools", terms:"tempo beat bpm audio song loop detector" },
      { label:"Nox — music player", type:"Connected project", href:"https://aureyxneuralnetwork.vercel.app", terms:"nox vault audio visualizer private music" },
      { label:"Voice Pitch Detector", type:"Music tool", href:"/studio?tool=pitch#browser-tools", terms:"microphone singing hum note tuner pitch frequency" },
      { label:"Aureyx videos", type:"Page", href:"/videos", terms:"youtube channels music videos" },
      { label:"Yoru Zenaku concept art", type:"Artwork", href:"/artists/yoru-zenaku#concept-art", terms:"gallery art yoru" },
      { label:"osu! mapping projects", type:"For fun", href:"/gaming/osu", terms:"gaming maps rhythm" },
      { label:"Nocturna sound kits", type:"Sound design", href:"/#nocturna", terms:"samples sounds iyune" },
    ];
    return [
      ...artists.filter((item) => `${item.name} ${item.role} ${item.bio}`.toLowerCase().includes(value)).map((item) => ({ label:item.name, type:"Artist", href:`/artists/${item.slug}` })),
      ...releases.filter((item) => `${item.title} ${item.artist} ${item.format}`.toLowerCase().includes(value)).slice(0,8).map((item) => ({ label:item.title, type:item.format, href:`/music/${item.slug}` })),
      ...destinations.filter((item) => `${item.label} ${item.terms}`.toLowerCase().includes(value)),
    ].slice(0,12);
  }, [query]);
  return <>
    <nav aria-label="Main navigation" className={`aureyx-nav${open ? " is-open" : ""}`}>
      <div>
        <Link href="/" aria-label="Aureyx home" className="nav-brand">Aureyx</Link>
        <button className="nav-search" type="button" onClick={() => setSearching(true)} aria-label="Search Aureyx"><Search /> <span>Search</span><kbd>⌘K</kbd></button>
        <ThemePicker />
        <button className="nav-hover-sounds" type="button" role="switch" aria-label="Hover sounds" aria-checked={hoverSounds} title={hoverSounds ? "Turn hover sounds off" : "Turn hover sounds on"} data-no-click-sound onClick={() => setHoverSounds(!hoverSounds)}><HoverIcon size={16} aria-hidden="true" /><span aria-hidden="true">Hover</span></button>
        <button className="nav-menu" type="button" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}<span>{open ? "Close" : "Menu"}</span></button>
        <ul id="main-menu">
          {links.map((link) => { const active = !link.external && (link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)); return <li key={link.href}>{link.external ? <a href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>{link.name} ↗</a> : <Link href={link.href} className={active ? "is-active" : undefined} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}><span className="nav-link-label">{link.name}{link.icon && <SocialIcon platform={link.icon} size={15} />}</span></Link>}</li>; })}
        </ul>
      </div>
    </nav>
    {searching && <div className="site-search-backdrop" role="dialog" aria-modal="true" aria-label="Search Aureyx" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearching(false); }}>
      <div className="site-search-panel"><div><Search /><input autoFocus type="search" aria-label="Search Aureyx" placeholder="Search Aureyx" value={query} onChange={(event) => setQuery(event.target.value)} /><button type="button" onClick={() => setSearching(false)} aria-label="Close search"><X /></button></div>
      <ul>{query && !results.length ? <li className="site-search-empty">No matches</li> : results.map((result) => <li key={result.href}>{(result.href.startsWith("https://") || result.href === "/for-fun/pitch-detector" || result.href === "/for-fun/bpm-finder") ? <a href={result.href} target={result.href.startsWith("https://") ? "_blank" : undefined} rel={result.href.startsWith("https://") ? "noopener noreferrer" : undefined} onClick={() => { setSearching(false); setQuery(""); }}><span>{result.label} ↗</span><small>{result.type}</small></a> : <Link href={result.href} onClick={() => { setSearching(false); setQuery(""); }}><span>{result.label}</span><small>{result.type}</small></Link>}</li>)}</ul><p>Press Esc to close <span aria-hidden="true">· </span><button type="button" role="switch" aria-label="Site sounds" aria-checked={buttonSounds} data-no-click-sound onClick={() => setButtonSounds(!buttonSounds)} style={{ display: "inline", color: "#c9c2d2", textDecoration: "underline", textUnderlineOffset: "3px" }}>Site sounds: {buttonSounds ? "On" : "Off"}</button></p></div>
    </div>}
  </>;
}
