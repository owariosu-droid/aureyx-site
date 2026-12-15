"use client";

import { useId, useState } from "react";
import { Download, FolderOpen, ImageIcon, ListMusic, Link2, SlidersHorizontal } from "lucide-react";

const views = ["Download", "Convert", "Library"] as const;
type View = typeof views[number];

export default function ToolkitGuide() {
  const [view, setView] = useState<View>("Download");
  const id = useId();
  return <div className="toolkit-guide">
    <div className="toolkit-guide-tabs" role="group" aria-label="Interface guide views">
      {views.map(item => <button type="button" key={item} aria-pressed={view === item} aria-controls={id} onClick={() => setView(item)}>{item}</button>)}
    </div>
    <div id={id} className="toolkit-guide-body" aria-live="polite" aria-atomic="true">
      <div className="toolkit-guide-title"><h3>{view === "Download" ? "New download" : view === "Convert" ? "Convert files" : "Your library"}</h3><span><SlidersHorizontal size={16} aria-hidden="true" /> {view === "Library" ? "Filters" : "Options"}</span></div>
      {view === "Library" ? <>
        <div className="toolkit-guide-field"><ListMusic size={19} aria-hidden="true" /><span>Search your library</span></div>
        <p className="toolkit-guide-filters">Music · Videos · Images · Links · Stars · Offline</p>
        <div className="toolkit-guide-empty"><FolderOpen size={42} aria-hidden="true" /><strong>A place for your finished files</strong><p>Find a download, preview a file, or copy a selection to a drive.</p></div>
      </> : <>
        <div className="toolkit-guide-field">{view === "Download" ? <Link2 size={20} aria-hidden="true" /> : <FolderOpen size={20} aria-hidden="true" />}<span>{view === "Download" ? "Paste one or more links" : "Choose files or drop them here"}</span></div>
        <p className="toolkit-guide-filters">{view === "Download" ? "Public media links · Batch queue · Saved Spotify links" : "Local audio and video · Trimming · Loudness normalization"}</p>
        <dl className="toolkit-guide-options"><div><dt>Format</dt><dd>MP3 / WAV / M4A / MP4</dd></div><div><dt>Quality</dt><dd>Your choice</dd></div><div><dt>Save to</dt><dd>~/Downloads/Aureyx Toolkit</dd></div></dl>
        <div className="toolkit-guide-export"><Download size={18} aria-hidden="true" /><span>{view === "Download" ? "Download to your Mac" : "Convert on your Mac"}</span></div>
      </>}
    </div>
    <p className="toolkit-guide-caption"><ImageIcon size={15} aria-hidden="true" />Interface guide for version 4.1.0. This illustration is not a running app or an original screenshot.</p>
  </div>;
}
