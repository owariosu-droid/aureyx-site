"use client";

import { useState } from "react";
import { Play } from "lucide-react";

export default function SoundCloudPlayer({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  return <details className="free-soundcloud-player" onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary><Play size={14} aria-hidden="true" />Open player</summary>
    {open && <iframe src={src} title={`${title} on SoundCloud`} loading="lazy" height="166" allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" />}
  </details>;
}
