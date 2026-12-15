"use client";

import { useEffect, useRef, useState } from "react";
import { youtubeVideoId } from "@/lib/studio";
import { studioLimits } from "@/lib/studio-limits";

export default function AudioDownloads({ downloaderAvailable }: { downloaderAvailable: boolean }) {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ url: string; name: string } | null>(null);
  const resource = useRef<{ worker?: Worker; context?: AudioContext; controller?: AbortController; url?: string; probe?: HTMLAudioElement; probeUrl?: string }>({});
  const generation = useRef(0);
  function release() {
    generation.current++;
    resource.current.worker?.terminate(); resource.current.controller?.abort();
    if (resource.current.probe) { resource.current.probe.removeAttribute("src"); resource.current.probe.load(); }
    if (resource.current.probeUrl) URL.revokeObjectURL(resource.current.probeUrl);
    if (resource.current.context?.state !== "closed") void resource.current.context?.close().catch(() => {});
    if (resource.current.url) URL.revokeObjectURL(resource.current.url);
    resource.current = {};
  }
  useEffect(() => () => release(), []);
  function start() { release(); setResult(null); setError(""); setProgress(null); setBusy(true); return generation.current; }
  function finish(blob: Blob, name: string, version: number) {
    if (generation.current !== version) return;
    const url = URL.createObjectURL(blob); resource.current.url = url;
    setResult({ url, name }); setBusy(false); setProgress(null); setStatus("Your MP3 is ready.");
  }
  async function fromLink(event: React.FormEvent) {
    event.preventDefault();
    if (!youtubeVideoId(link)) { setError("Paste a YouTube video link, such as https://youtu.be/VIDEO_ID."); return; }
    const version = start(); setStatus("Preparing MP3…");
    const controller = new AbortController(); resource.current.controller = controller;
    try {
      const response = await fetch("/api/studio/youtube", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: link }), signal: controller.signal });
      if (!response.ok) { const payload = await response.json(); throw new Error(payload.error || "The video couldn’t be converted."); }
      finish(await response.blob(), "youtube-" + youtubeVideoId(link) + ".mp3", version);
    } catch (cause) { if (generation.current === version) { setBusy(false); setStatus(""); setError(cause instanceof Error ? cause.message : "Download failed."); } }
  }
  async function fromFile(file?: File) {
    if (!file) return;
    if (file.size > studioLimits.mp3MB * 1024 * 1024 || !file.size) { setError(`Choose a non-empty audio file up to ${studioLimits.mp3MB} MB for MP3 export.`); return; }
    const version = start(); setStatus("Decoding on your device…");
    try {
      // Inspect duration before expanding a compressed file into a large PCM buffer.
      const probe = new Audio(); const probeUrl = URL.createObjectURL(file);
      resource.current.probe = probe; resource.current.probeUrl = probeUrl;
      const duration = await new Promise<number>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error("This file’s duration couldn’t be read. Try a WAV or MP3.")), 15_000);
        probe.onloadedmetadata = () => { clearTimeout(timeout); resolve(probe.duration); };
        probe.onerror = () => { clearTimeout(timeout); reject(new Error("This audio format couldn’t be opened by your browser.")); };
        probe.preload = "metadata"; probe.src = probeUrl;
      });
      probe.onloadedmetadata = probe.onerror = null; probe.removeAttribute("src"); probe.load(); URL.revokeObjectURL(probeUrl);
      if (generation.current !== version) return;
      resource.current.probe = undefined; resource.current.probeUrl = undefined;
      if (!Number.isFinite(duration) || duration <= 0 || duration > studioLimits.mp3Seconds) throw new Error(`Choose audio up to ${studioLimits.mp3Seconds / 60} minutes long.`);
      const context = new AudioContext({ sampleRate: 44100 }); resource.current.context = context;
      const buffer = await context.decodeAudioData(await file.arrayBuffer());
      await context.close(); resource.current.context = undefined;
      if (generation.current !== version) return;
      if (buffer.duration > studioLimits.mp3Seconds || buffer.numberOfChannels > 2) throw new Error(`Use a mono or stereo file up to ${studioLimits.mp3Seconds / 60} minutes long.`);
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i).slice());
      const worker = new Worker(new URL("../../workers/mp3.worker.ts", import.meta.url)); resource.current.worker = worker;
      setStatus("Encoding MP3 on your device…"); setProgress(0);
      worker.onmessage = (event: MessageEvent<{ progress?: number; blob?: Blob; error?: string }>) => {
        if (generation.current !== version) return;
        if (event.data.progress !== undefined) setProgress(event.data.progress);
        if (event.data.error) { setError(event.data.error); setBusy(false); setStatus(""); worker.terminate(); }
        if (event.data.blob) { worker.terminate(); finish(event.data.blob, file.name.replace(/\.[^.]+$/, "") + ".mp3", version); }
      };
      worker.onerror = () => { if (generation.current === version) { setBusy(false); setError("Encoding stopped. Try a shorter file."); setStatus(""); } worker.terminate(); };
      worker.postMessage({ channels, rate: buffer.sampleRate }, channels.map(channel => channel.buffer));
    } catch (cause) { if (generation.current === version) { release(); setBusy(false); setStatus(""); setError(cause instanceof Error ? cause.message : "This audio format couldn’t be decoded by your browser."); } }
  }
  return <div className="studio-audio">
    <form onSubmit={fromLink}><label>YouTube video link<input type="url" required maxLength={2048} placeholder="https://www.youtube.com/watch?v=…" value={link} onChange={e => setLink(e.target.value)} disabled={busy} /></label>
      <p className="studio-note">One video at a time, up to 10 minutes. Use videos you own or have permission to download.</p>
      {!downloaderAvailable && <p className="studio-notice" role="status">YouTube downloads aren’t connected yet. The owner needs to connect the conversion service before this option can run. File-to-MP3 export below is available now.</p>}
      <button className="studio-action primary" type="submit" disabled={!downloaderAvailable || busy}>Make MP3 from link</button>
    </form>
    <hr />
    <h3>Already have the audio?</h3>
    <label className="studio-upload">Export a file as MP3<input type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" disabled={busy} onChange={e => { void fromFile(e.target.files?.[0]); e.target.value = ""; }} /><small>Free: up to {studioLimits.mp3MB} MB / {studioLimits.mp3Seconds / 60} minutes, mono or stereo. 192 kbps MP3. Browser format support varies.</small></label>
    <p role="status">{status}</p>
    {progress !== null && <label>Encoding: {progress}%<progress value={progress} max="100" /></label>}
    {busy && <button className="studio-action" type="button" onClick={() => { release(); setBusy(false); setProgress(null); setStatus("Canceled."); }}>Cancel</button>}
    {result && <a className="studio-action primary" href={result.url} download={result.name}>Download MP3</a>}
    {error && <p className="studio-error" role="alert">{error}</p>}
    <p className="studio-footnote">File conversion stays on your device. Link downloads are processed by the connected service. MP3 encoder: <a href="https://github.com/shijinyu/lamejs" target="_blank" rel="noopener noreferrer">lamejs</a> (<a href="/licenses/LGPL-3.0.txt" target="_blank" rel="noopener noreferrer">LGPL-3.0</a>), based on <a href="https://lame.sourceforge.io" target="_blank" rel="noopener noreferrer">LAME</a>.</p>
  </div>;
}
