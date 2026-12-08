"use client";

import { useEffect } from "react";
import { buttonSoundsSnapshot, hoverSoundsSnapshot, clickSoundTarget, hoverSoundTarget, makeHoverWave, makeTapWave, subscribeButtonSounds, subscribeHoverSounds, TAP_VOLUME, HOVER_VOLUME, HOVER_COOLDOWN_MS, HOVER_SOUND_COUNT } from "@/lib/interaction-sounds";

type Sound = "tap" | "typing" | "hover";

export default function InteractionSounds() {
  useEffect(() => {
    let enabled = buttonSoundsSnapshot();
    let hoverEnabled = hoverSoundsSnapshot();
    let context: AudioContext | null = null;
    let tapBuffer: AudioBuffer | null = null;
    let hoverBuffers: AudioBuffer[] = [];
    let hoverIndex = 0;
    const sources = new Set<AudioBufferSourceNode>();
    const hoverQuery = matchMedia("(hover: hover) and (pointer: fine)");
    let hoverVoice: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
    let hoverTarget: HTMLElement | null = null;
    let suspendTimer: ReturnType<typeof setTimeout> | undefined;
    let lastTap = -Infinity;
    let lastHover = -Infinity;
    let disposed = false;
    let unlocked = false;

    function idle(audio: AudioContext) {
      clearTimeout(suspendTimer);
      suspendTimer = setTimeout(() => { if (audio.state === "running") void audio.suspend().catch(() => {}); }, 4000);
    }

    function fadeHover() {
      if (!hoverVoice || !context) return;
      const voice = hoverVoice; hoverVoice = null;
      const now = context.currentTime;
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0, now, .008);
      try { voice.source.stop(now + .03); } catch { /* The sweep may have ended already. */ }
    }

    function stopAll() {
      hoverTarget = null; hoverVoice = null;
      for (const source of sources) {
        try { source.stop(); } catch { /* A sound may already have ended. */ }
      }
      sources.clear();
    }

    const unsubscribe = subscribeButtonSounds(() => {
      enabled = buttonSoundsSnapshot();
      if (!enabled) {
        stopAll(); clearTimeout(suspendTimer);
        if (context?.state === "running") void context.suspend().catch(() => {});
      }
    });
    const unsubscribeHover = subscribeHoverSounds(() => {
      hoverEnabled = hoverSoundsSnapshot();
      if (!hoverEnabled) { hoverTarget = null; fadeHover(); }
    });

    function audioContext() {
      if (disposed || !enabled || document.hidden) return null;
      if (!context || context.state === "closed") {
        const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Audio) return null;
        context = new Audio(); tapBuffer = null; hoverBuffers = []; unlocked = context.state === "running";
      }
      return context;
    }

    function startSound(audio: AudioContext, kind: Sound) {
      if (disposed || !enabled || document.hidden || audio.state !== "running") return;
      unlocked = true;
      if (kind === "hover" && (!hoverEnabled || !hoverQuery.matches || !hoverTarget?.matches(":hover"))) return;
      let buffer = kind === "hover" ? hoverBuffers[hoverIndex] : tapBuffer;
      if (!buffer) {
        const samples = kind === "hover" ? makeHoverWave(audio.sampleRate, hoverIndex) : makeTapWave(audio.sampleRate);
        buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
        buffer.copyToChannel(samples, 0);
        if (kind === "hover") hoverBuffers[hoverIndex] = buffer;
        else tapBuffer = buffer;
      }
      if (kind === "hover") fadeHover();
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      source.playbackRate.value = kind === "typing" ? 1.5 + Math.random() * .25 : 1;
      gain.gain.value = kind === "hover" ? HOVER_VOLUME : TAP_VOLUME * (kind === "typing" ? .45 : 1);
      source.connect(gain); gain.connect(audio.destination); sources.add(source);
      if (kind === "hover") hoverVoice = { source, gain };
      source.onended = () => {
        source.disconnect(); gain.disconnect(); sources.delete(source);
        if (hoverVoice?.source === source) hoverVoice = null;
      };
      source.start();
      if (kind === "hover") hoverIndex = (hoverIndex + 1) % HOVER_SOUND_COUNT;
      idle(audio);
    }

    function play(kind: Sound = "tap") {
      if (!enabled || disposed || document.hidden) return;
      const now = performance.now();
      if (kind === "hover") {
        // Browsers require a click/key interaction before hover audio can play.
        if (!hoverEnabled || !context || !unlocked || now - lastHover < HOVER_COOLDOWN_MS) return;
        lastHover = now;
      } else {
        if (now - lastTap < 35) return;
        lastTap = now;
      }
      try {
        const audio = audioContext();
        if (!audio) return;
        const card = hoverTarget;
        if (audio.state !== "running") {
          void audio.resume().then(() => { try { if (kind !== "hover" || hoverTarget === card) startSound(audio, kind); } catch { /* Audio can be unavailable. */ } }).catch(() => {});
        } else startSound(audio, kind);
      } catch { /* Audio never interrupts the site's controls. */ }
    }

    function unlock(event: Event) {
      if (!event.isTrusted || !hoverQuery.matches || !enabled) return;
      if (event instanceof PointerEvent && (event.pointerType !== "mouse" || event.button !== 0)) return;
      try {
        const audio = audioContext();
        if (audio) { if (audio.state !== "running") void audio.resume().then(() => { if (!disposed && audio.state === "running") unlocked = true; }).catch(() => {}); idle(audio); }
      } catch { /* Leave the controls usable if the browser declines sound. */ }
    }
    function enter(event: PointerEvent) {
      if (!enabled || !hoverEnabled || !hoverQuery.matches) return;
      const card = hoverSoundTarget(event);
      if (!card) return;
      hoverTarget = card; play("hover");
    }
    function leave(event: PointerEvent) {
      if (!hoverTarget || !(event.target instanceof Element) || !hoverTarget.contains(event.target)) return;
      if (event.relatedTarget instanceof Element && hoverTarget.contains(event.relatedTarget)) return;
      hoverTarget = null; fadeHover();
    }
    function click(event: MouseEvent) { if (clickSoundTarget(event)) play(); }
    function change(event: Event) {
      if (!event.isTrusted || !(event.target instanceof Element) || !event.target.matches('select,input[type="range"],input[type="checkbox"],input[type="radio"],input[type="file"]') || event.target.closest('[inert],[aria-disabled="true"],[data-no-click-sound]')) return;
      play();
    }
    function visibility() {
      if (!document.hidden) return;
      stopAll(); clearTimeout(suspendTimer);
      if (context?.state === "running") void context.suspend().catch(() => {});
    }
    let lastKey = 0;
    function typing(event: KeyboardEvent) {
      unlock(event);
      if (!event.isTrusted || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || !(event.target instanceof HTMLInputElement)
        || !event.target.matches('.site-search-panel input[type="search"]') || !(event.key.length === 1 || ["Backspace", "Delete"].includes(event.key))) return;
      const now = performance.now();
      if (now - lastKey < 40) return;
      lastKey = now; play("typing");
    }
    const hoverCapability = () => { if (!hoverQuery.matches) { hoverTarget = null; fadeHover(); } };
    document.addEventListener("pointerdown", unlock, { capture: true, passive: true });
    document.addEventListener("pointerover", enter, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", typing, true);
    document.addEventListener("change", change, true);
    document.addEventListener("visibilitychange", visibility);
    hoverQuery.addEventListener("change", hoverCapability);
    return () => {
      disposed = true;
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("pointerover", enter);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", typing, true);
      document.removeEventListener("change", change, true);
      document.removeEventListener("visibilitychange", visibility);
      hoverQuery.removeEventListener("change", hoverCapability);
      clearTimeout(suspendTimer); unsubscribe(); unsubscribeHover(); stopAll();
      if (context && context.state !== "closed") void context.close().catch(() => {});
    };
  }, []);
  return null;
}
