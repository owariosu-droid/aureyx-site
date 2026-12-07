"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Pause, Play, SkipBack, SkipForward, Volume2, X } from "lucide-react";
import { releases } from "@/lib/releases";
import { hanatekkPreviews } from "@/data/hanatekk-previews";
import { MAX_PREVIEW_SECONDS, previewSource, stopAtPreviewEnd, type PreviewTrack } from "@/lib/preview";

type PlayerContextValue = { current: PreviewTrack | null; playing: boolean; play: (track: PreviewTrack) => void; toggle: () => void };
const PlayerContext = createContext<PlayerContextValue | null>(null);
const time = (value: number) => Number.isFinite(value) ? `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2,"0")}` : "0:00";

export function useAudioPlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("useAudioPlayer must be used inside AudioPlayerProvider");
  return value;
}

export default function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<PreviewTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(MAX_PREVIEW_SECONDS);
  const [volume, setVolume] = useState(.85);
  const [minimized, setMinimized] = useState(false);
  const [error, setError] = useState("");
  const playlist = useMemo<PreviewTrack[]>(() => [...releases.filter(release => release.preview).map(release => ({ title:release.title,image:release.image,src:release.preview!,link:release.link,slug:release.slug })), ...hanatekkPreviews], []);

  const resume = useCallback(() => {
    const media = audio.current;
    if (!media) return;
    const end = Number.isFinite(media.duration) ? Math.min(media.duration, MAX_PREVIEW_SECONDS) : MAX_PREVIEW_SECONDS;
    if (media.ended || media.currentTime >= end - .05) { media.currentTime = 0; setElapsed(0); }
    setError("");
    const requested = media.src;
    void media.play().catch(reason => {
      if (media.src !== requested || reason?.name === "AbortError") return;
      setPlaying(false); setError("Preview unavailable. Try again or open the release.");
    });
  }, []);
  const play = useCallback((track: PreviewTrack) => {
    if (!previewSource(track.src)) return;
    setMinimized(false);
    if (current?.src === track.src) { if (audio.current?.paused) resume(); else audio.current?.pause(); return; }
    const media = audio.current;
    if (!media) return;
    media.pause();
    setElapsed(0); setDuration(MAX_PREVIEW_SECONDS); setError(""); setCurrent(track);
    media.src = track.src; media.load(); resume();
  }, [current, resume]);
  const toggle = useCallback(() => { if (audio.current?.paused) resume(); else audio.current?.pause(); }, [resume]);
  // Timeline updates stay inside the player instead of rerendering every release card.
  const contextValue = useMemo(() => ({ current, playing, play, toggle }), [current, playing, play, toggle]);
  const skip = (step: number) => {
    if (!current || !playlist.length) return;
    const index = playlist.findIndex(track => track.src === current.src);
    const next = index < 0 ? step > 0 ? 0 : playlist.length - 1 : (index + step + playlist.length) % playlist.length;
    play(playlist[next]);
  };
  useEffect(() => { if (audio.current) audio.current.volume = volume; }, [volume]);
  useEffect(() => { const media = audio.current; return () => { media?.pause(); }; }, []);
  const finished = elapsed >= duration - .05;

  return <PlayerContext.Provider value={contextValue}>
    {children}
    {current && <aside className={`persistent-player${minimized ? " is-minimized" : ""}`} aria-label="Audio preview player">
      <Image src={current.image} alt="" width={64} height={64} />
      <div className="player-track" aria-live="polite" aria-atomic="true"><span>{error || `${playing ? "Now playing" : finished ? "Preview ended" : "Paused"} · 15s preview`}</span>{current.slug ? <Link href={`/music/${current.slug}`}>{current.title}</Link> : <a href={current.link} target="_blank" rel="noopener noreferrer">{current.title}</a>}</div>
      <div className="player-controls"><button type="button" onClick={() => skip(-1)} aria-label="Previous preview"><SkipBack /></button><button type="button" className="player-primary" onClick={toggle} aria-label={playing ? "Pause preview" : "Play preview"}>{playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</button><button type="button" onClick={() => skip(1)} aria-label="Next preview"><SkipForward /></button></div>
      <div className="player-timeline"><span>{time(finished ? Math.ceil(duration) : elapsed)}</span><input aria-label="Preview position" type="range" min="0" max={duration} step="0.1" value={Math.min(elapsed,duration)} onChange={event => { const value = Math.min(Number(event.target.value), duration, MAX_PREVIEW_SECONDS); if (audio.current) audio.current.currentTime = value; setElapsed(value); }} /><span>{time(Math.ceil(duration))}</span></div>
      <label className="player-volume"><Volume2/><span className="sr-only">Volume</span><input aria-label="Volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={event => setVolume(Number(event.target.value))} /></label>
      <a className="player-external" href={current.link} target="_blank" rel="noopener noreferrer" aria-label="Open full release"><ExternalLink /></a>
      <button className="player-minimize" type="button" onClick={() => setMinimized(!minimized)} aria-label={minimized ? "Expand player" : "Minimize player"}>{minimized ? <ChevronUp/> : <ChevronDown/>}</button>
      <button className="player-close" type="button" onClick={() => { const media = audio.current; if (media) { media.pause(); media.removeAttribute("src"); media.load(); } setCurrent(null); setPlaying(false); setElapsed(0); }} aria-label="Close player"><X /></button>
    </aside>}
    <audio ref={audio} className="preview-audio" preload="none" controlsList="nodownload noplaybackrate" onLoadedMetadata={event => { const media = event.currentTarget; setDuration(Number.isFinite(media.duration) && media.duration > 0 ? Math.min(media.duration, MAX_PREVIEW_SECONDS) : MAX_PREVIEW_SECONDS); media.volume = volume; }} onTimeUpdate={event => { stopAtPreviewEnd(event.currentTarget); setElapsed(event.currentTarget.currentTime); }} onSeeked={event => { stopAtPreviewEnd(event.currentTarget); setElapsed(event.currentTarget.currentTime); }} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={event => { setPlaying(false); setElapsed(Math.min(event.currentTarget.duration, MAX_PREVIEW_SECONDS)); }} onError={() => { if (current) { setPlaying(false); setError("Preview unavailable. Open the release to listen."); } }} />
  </PlayerContext.Provider>;
}
