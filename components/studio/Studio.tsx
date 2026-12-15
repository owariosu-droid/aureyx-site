"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Crop, Download, Mic, Radio, Waves, ArrowUpRight } from "lucide-react";
import { type StudioTool } from "@/lib/studio";

const loading = () => <p role="status">Opening tool…</p>;
const ImageCropper = dynamic(() => import("./ImageCropper"), { loading });
const AudioDownloads = dynamic(() => import("./AudioDownloads"), { loading });
const VoicePitch = dynamic(() => import("../VoicePitchDetector"), { loading });
const BpmFinder = dynamic(() => import("../AudioBpmFinder"), { loading });
const tools = [
  { id: "crop", label: "Image cropper", hint: "Frame your next cover", icon: Crop },
  { id: "audio", label: "MP3 & downloads", hint: "Links and audio files", icon: Download },
  { id: "pitch", label: "Voice pitch", hint: "Find the note", icon: Mic },
  { id: "bpm", label: "BPM finder", hint: "Find the tempo", icon: Waves },
  { id: "nox", label: "Nox", hint: "Your listening space", icon: Radio },
] as const;

export default function Studio({ initialTool, downloaderAvailable }: { initialTool: StudioTool; downloaderAvailable: boolean }) {
  const [active, setActive] = useState(initialTool);
  return <div className="studio-shell">
    <nav className="studio-dock" aria-label="Toolkit tools">{tools.map(({ id, label, hint, icon: Icon }) => <button key={id} type="button" aria-pressed={active === id} aria-controls="studio-workspace" onClick={() => {
      setActive(id); window.history.replaceState(null, "", "/studio?tool=" + id + "#browser-tools");
    }}><Icon aria-hidden="true" /><span>{label}<small>{hint}</small></span></button>)}</nav>
    <section id="studio-workspace" className="studio-workspace" aria-label={tools.find(t => t.id === active)?.label} key={active}>
      <div className="studio-tool-heading"><h2>{tools.find(t => t.id === active)?.label}</h2><span>Free to use</span></div>
      {active === "crop" && <ImageCropper />}
      {active === "audio" && <AudioDownloads downloaderAvailable={downloaderAvailable} />}
      {active === "pitch" && <><p className="studio-note">Sing or hum one steady note. Start the microphone when you’re ready.</p><VoicePitch /></>}
      {active === "bpm" && <><p className="studio-note">Drop in a track or listen through your microphone. For the clearest result, use a steady beat.</p><BpmFinder /></>}
      {active === "nox" && <div className="studio-nox"><Radio size={64} /><h3>Take a listening break.</h3><p>Nox is Aureyx’s separate music player. It opens in its own tab.</p><a className="studio-action" href="https://aureyxneuralnetwork.vercel.app" target="_blank" rel="noopener noreferrer">Open Nox <ArrowUpRight size={18} /></a></div>}
    </section>
    <p className="studio-footnote">Image cropping, file conversion, pitch, and BPM run on your device. Switching tools stops the active microphone or conversion.</p>
  </div>;
}
