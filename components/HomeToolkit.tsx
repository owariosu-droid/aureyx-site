import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, Crop, Download, FileAudio, Mic, Waves } from "lucide-react";
import ToolkitBanner from "@/components/ToolkitBanner";
import { desktopToolkit } from "@/data/desktop-toolkit";

const tools = [
  { id: "crop", name: "Image cropper", description: "Frame and download your artwork", icon: Crop, color: "#c1a4e4" },
  { id: "audio", name: "MP3 converter", description: "Export your audio files as MP3", icon: FileAudio, color: "#e1bf79" },
  { id: "pitch", name: "Pitch detector", description: "Find the note you sing or hum", icon: Mic, color: "#83c5b0" },
  { id: "bpm", name: "BPM finder", description: "Check the tempo of a track", icon: Waves, color: "#8bbad9" },
];

export default function HomeToolkit() {
  return (
    <section id="toolkit" className="transmission-section nox-feature home-toolkit" aria-labelledby="toolkit-heading">
      <div>
        <ToolkitBanner className="home-toolkit-banner" sizes="(max-width: 760px) 90vw, 50vw" />
        <p className="transmission-eyebrow">The app / macOS {desktopToolkit.minimumMacOS}+</p>
        <h2 id="toolkit-heading">Aureyx Toolkit</h2>
        <span className="home-toolkit-version">Version {desktopToolkit.version} · Apple Silicon &amp; Intel</span>
        <p>Download media, convert audio and video, and keep your files organized in one Mac app.</p>
        <div className="home-toolkit-actions">
          <a className="transmission-button primary" href={desktopToolkit.downloadUrl}>Download for Mac <Download size={17} aria-hidden="true" /></a>
          <Link className="transmission-button" href="/studio">View Toolkit <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="home-toolkit-browser">
        <h3>Browser tools</h3>
        <div className="home-toolkit-tools">
        {tools.map(({ id, name, description, icon: Icon, color }) => (
          <Link
            key={id}
            href={`/studio?tool=${id}#browser-tools`}
            className="home-toolkit-tool"
            data-hover-sound
            style={{ "--tool-accent": color } as CSSProperties}
          >
            <Icon size={28} aria-hidden="true" />
            <strong>{name}</strong>
            <small>{description}</small>
            <ArrowUpRight className="home-toolkit-arrow" size={16} aria-hidden="true" />
          </Link>
        ))}
        </div>
      </div>
    </section>
  );
}
