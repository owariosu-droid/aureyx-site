"use client";

import { useEffect } from "react";
import { buttonSoundsSnapshot, clickSoundTarget, makeTapWave, subscribeButtonSounds, TAP_VOLUME } from "@/lib/interaction-sounds";

export default function InteractionSounds() {
  useEffect(() => {
    let enabled = buttonSoundsSnapshot();
    let context: AudioContext | null = null;
    let buffer: AudioBuffer | null = null;
    const sources = new Set<AudioBufferSourceNode>();
    let suspendTimer: ReturnType<typeof setTimeout> | undefined;
    let lastTap = -Infinity;

    function stopTaps() {
      for (const source of sources) {
        try { source.stop(); } catch { /* A tap may already have ended. */ }
      }
      sources.clear();
    }

    const unsubscribe = subscribeButtonSounds(() => {
      enabled = buttonSoundsSnapshot();
      if (!enabled) stopTaps();
    });

    function startTap(audio: AudioContext, typing = false) {
      if (!enabled || audio.state !== "running") return;
      if (!buffer) {
        const samples = makeTapWave(audio.sampleRate);
        buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
        buffer.copyToChannel(samples, 0);
      }
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      source.playbackRate.value = typing ? 1.5 + Math.random() * .25 : 1;
      gain.gain.value = TAP_VOLUME * (typing ? .45 : 1);
      source.connect(gain);
      gain.connect(audio.destination);
      sources.add(source);
      source.onended = () => { source.disconnect(); gain.disconnect(); sources.delete(source); };
      source.start();
      clearTimeout(suspendTimer);
      suspendTimer = setTimeout(() => { if (audio.state === "running") void audio.suspend().catch(() => {}); }, 4000);
    }

    function playTap(typing = false) {
      if (!enabled) return;
      const now = performance.now();
      // Native labels and select controls can produce a click and a change.
      if (now - lastTap < 35) return;
      lastTap = now;
      try {
        if (!context || context.state === "closed") {
          const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Audio) return;
          context = new Audio();
          buffer = null;
        }
        const audio = context;
        if (audio.state !== "running") {
          void audio.resume().then(() => { try { startTap(audio, typing); } catch { /* Audio may be unavailable on this device. */ } }).catch(() => {});
        } else startTap(audio, typing);
      } catch { /* Browsers can decline audio without interrupting the button action. */ }
    }
    function click(event: MouseEvent) { if (clickSoundTarget(event)) playTap(); }
    function change(event: Event) {
      if (!event.isTrusted || !(event.target instanceof Element) || !event.target.matches('select,input[type="range"],input[type="checkbox"],input[type="radio"],input[type="file"]') || event.target.closest('[inert],[aria-disabled="true"],[data-no-click-sound]')) return;
      playTap();
    }
    function visibility() {
      if (!document.hidden) return;
      stopTaps(); clearTimeout(suspendTimer);
      if (context?.state === "running") void context.suspend().catch(() => {});
    }
    let lastKey = 0;
    function typing(event: KeyboardEvent) {
      if (!event.isTrusted || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || !(event.target instanceof HTMLInputElement)
        || !event.target.matches('.site-search-panel input[type="search"]') || !(event.key.length === 1 || ["Backspace", "Delete"].includes(event.key))) return;
      const now = performance.now();
      if (now - lastKey < 40) return;
      lastKey = now;
      playTap(true);
    }

    // Click also covers keyboard activation, with no second pointer/key listener.
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", typing, true);
    document.addEventListener("change", change, true);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", typing, true);
      document.removeEventListener("change", change, true);
      document.removeEventListener("visibilitychange", visibility);
      clearTimeout(suspendTimer);
      unsubscribe();
      stopTaps();
      if (context && context.state !== "closed") void context.close().catch(() => {});
    };
  }, []);
  return null;
}
