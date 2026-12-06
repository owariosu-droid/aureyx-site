"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, Play } from "lucide-react";
import { validViewCount, videoViewLabel } from "@/lib/video-views";
import "./video-views.css";

export default function YouTubePlayer({ id, title, views }: { id: string; title: string; views?: number }) {
  const [playing, setPlaying] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const metrics = <p className="youtube-views" title={validViewCount(views) ? `${views.toLocaleString("en-US")} views reported by YouTube. Counts refresh periodically.` : "YouTube hasn’t supplied a count for this saved video."}><Eye size={13} aria-hidden="true" />{videoViewLabel(views) ?? <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Views on YouTube ↗</a>}</p>;
  if (playing) return <div className="youtube-video"><div className="youtube-player-shell"><iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`} title={title} allow="autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>{metrics}<a className="transmission-text-link" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div>;
  return (
    <div className="youtube-video"><button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${title}`} data-protected-image className="youtube-player-shell group relative block w-full cursor-pointer overflow-hidden bg-[#20191b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400">
      {!imageFailed && <Image src={`/api/youtube-thumbnail/${encodeURIComponent(id)}`} alt={`${title} thumbnail`} fill loading="lazy" quality={72} sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" onError={() => setImageFailed(true)} />}
      <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/30" />
      <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/50 bg-black/65 text-white transition-colors group-hover:bg-red-600"><Play aria-hidden="true" size={23} fill="currentColor" /></span></span>
      {imageFailed && <span className="absolute bottom-3 left-3 right-3 text-sm text-white">Watch on YouTube</span>}
    </button>{metrics}</div>
  );
}
