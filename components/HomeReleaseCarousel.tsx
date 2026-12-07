"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

type Cover = { title: string; artist: string; image: string; slug: string };

export default function HomeReleaseCarousel({ tracks }: { tracks: Cover[] }) {
  const [index, setIndex] = useState(0);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const ignoreClick = useRef(false);
  if (!tracks.length) return null;
  const current = tracks[index];
  const move = (step: number) => setIndex(value => (value + step + tracks.length) % tracks.length);
  const offsets = tracks.length > 2 ? [-1, 0, 1] : tracks.length === 2 ? [0, 1] : [0];

  return <div className="home-release-carousel" role="region" aria-roledescription="carousel" aria-label="Browse release covers" tabIndex={0}
    onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1); }
    }}>
    <div className="home-release-stage" id="home-release-stage"
      onPointerDown={event => { ignoreClick.current = false; if (event.pointerType !== "mouse") gesture.current = { x: event.clientX, y: event.clientY }; }}
      onPointerCancel={() => { gesture.current = null; }}
      onPointerUp={event => {
        const start = gesture.current; gesture.current = null;
        if (!start) return;
        const x = event.clientX - start.x, y = event.clientY - start.y;
        if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.2) { ignoreClick.current = true; move(x < 0 ? 1 : -1); }
      }}
      onClickCapture={event => { if (ignoreClick.current) { event.preventDefault(); ignoreClick.current = false; } }}>
      {offsets.map(offset => {
        const position = (index + offset + tracks.length) % tracks.length;
        const track = tracks[position];
        return <div key={track.slug} className="home-release-cover" data-position={offset} role="group" aria-roledescription="slide" aria-label={`${position + 1} of ${tracks.length}`}>
          <Link href={`/music/${track.slug}`} tabIndex={offset === 0 ? 0 : -1} data-hover-sound aria-label={`View ${track.title} by ${track.artist}`}>
            <Image src={track.image} alt={`${track.title} cover`} fill sizes="(max-width: 600px) 65vw, 300px" draggable={false} />
            <span className="home-release-cover-open" aria-hidden="true"><ArrowUpRight size={20} /></span>
          </Link>
        </div>;
      })}
    </div>
    <div className="home-release-caption" aria-live="polite" aria-atomic="true"><p>{current.artist}</p><Link href={`/music/${current.slug}`}>{current.title} <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
    <div className="home-release-navigation"><button type="button" onClick={() => move(-1)} disabled={tracks.length < 2} aria-label="Previous cover" aria-controls="home-release-stage"><ChevronLeft size={20} /></button><span>{String(index + 1).padStart(2, "0")} <i aria-hidden="true" /> {String(tracks.length).padStart(2, "0")}</span><button type="button" onClick={() => move(1)} disabled={tracks.length < 2} aria-label="Next cover" aria-controls="home-release-stage"><ChevronRight size={20} /></button></div>
  </div>;
}
