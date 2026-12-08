export const BUTTON_SOUNDS_KEY = "aureyx-button-sounds";
export const BUTTON_SOUNDS_EVENT = "aureyx-button-sounds-change";
export const HOVER_SOUNDS_KEY = "aureyx-hover-sounds";
export const HOVER_SOUNDS_EVENT = "aureyx-hover-sounds-change";
export const TAP_SECONDS = 0.035;
export const TAP_VOLUME = 0.14;
export const HOVER_SECONDS = 0.17;
export const HOVER_VOLUME = 0.075;
export const HOVER_COOLDOWN_MS = 120;
const HOVER_VOICES = [
  { start: 280, end: 920, harmonic: .18, glass: 0, pulse: 0 },
  { start: 440, end: 1320, harmonic: .08, glass: .17, pulse: 0 },
  { start: 190, end: 690, harmonic: .26, glass: 0, pulse: .24 },
] as const;
export const HOVER_SOUND_COUNT = HOVER_VOICES.length;
export const CARD_HOVER_SELECTOR = '.artist-directory-card,.artist-profile-card,.transmission-artist,.transmission-founder-image,.transmission-founder-copy,.transmission-release,.home-video-channel,.home-video-card,.artist-video-card,.linked-channel,.linked-channel-videos>article,.geometry-video-grid>article,.free-media-card,.home-linktree-card,.transmission-explore-card,.nox-feature,.fun-card,.fun-app,.osu-project-card,.osu-live-score,.osu-score-recording,.gallery-open,.home-music-covers,.studio-dock button,[data-hover-sound]';

export function buttonSoundsPreference(value: unknown) {
  return value !== "off";
}

export function storedButtonSounds(storage: Pick<Storage, "getItem">) {
  try { return buttonSoundsPreference(storage.getItem(BUTTON_SOUNDS_KEY)); }
  catch { return true; }
}

export function buttonSoundsSnapshot() {
  const current = document.documentElement.dataset.buttonSounds;
  if (current === "on" || current === "off") return current === "on";
  try { return storedButtonSounds(localStorage); }
  catch { return true; }
}

export function subscribeButtonSounds(notify: () => void) {
  const update = () => notify();
  const storage = (event: StorageEvent) => {
    if (event.key !== BUTTON_SOUNDS_KEY && event.key !== null) return;
    document.documentElement.dataset.buttonSounds = buttonSoundsPreference(event.key === null ? null : event.newValue) ? "on" : "off";
    notify();
  };
  window.addEventListener(BUTTON_SOUNDS_EVENT, update);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(BUTTON_SOUNDS_EVENT, update);
    window.removeEventListener("storage", storage);
  };
}

export function setButtonSounds(enabled: boolean) {
  const value = enabled ? "on" : "off";
  document.documentElement.dataset.buttonSounds = value;
  try { localStorage.setItem(BUTTON_SOUNDS_KEY, value); }
  catch { /* This tab can still be muted when storage is blocked. */ }
  window.dispatchEvent(new Event(BUTTON_SOUNDS_EVENT));
}

export function hoverSoundsSnapshot() {
  const current = document.documentElement.dataset.hoverSounds;
  if (current === "on" || current === "off") return current === "on";
  try { return buttonSoundsPreference(localStorage.getItem(HOVER_SOUNDS_KEY)); }
  catch { return true; }
}

export function subscribeHoverSounds(notify: () => void) {
  const update = () => notify();
  const storage = (event: StorageEvent) => {
    if (event.key !== HOVER_SOUNDS_KEY && event.key !== null) return;
    document.documentElement.dataset.hoverSounds = buttonSoundsPreference(event.key === null ? null : event.newValue) ? "on" : "off";
    notify();
  };
  window.addEventListener(HOVER_SOUNDS_EVENT, update);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(HOVER_SOUNDS_EVENT, update);
    window.removeEventListener("storage", storage);
  };
}

export function setHoverSounds(enabled: boolean) {
  const value = enabled ? "on" : "off";
  document.documentElement.dataset.hoverSounds = value;
  try { localStorage.setItem(HOVER_SOUNDS_KEY, value); }
  catch { /* Hover can still be muted in this tab when storage is blocked. */ }
  window.dispatchEvent(new Event(HOVER_SOUNDS_EVENT));
}

export function clickSoundTarget(event: Pick<MouseEvent, "target" | "button" | "isTrusted">) {
  if (!event.isTrusted || event.button !== 0 || !(event.target instanceof Element)) return null;
  const button = event.target.closest<HTMLElement>('button,a[href],input:not([type="hidden"]),select,textarea,[role="button"],[role="tab"],[role="switch"],summary,audio[controls],video[controls]');
  if (!button || button.matches(":disabled") || button.closest('[inert],[aria-disabled="true"],[data-no-click-sound]')) return null;
  return button;
}

export function hoverSoundTarget(event: Pick<PointerEvent, "target" | "relatedTarget" | "isTrusted" | "pointerType">) {
  if (!event.isTrusted || event.pointerType !== "mouse" || !(event.target instanceof Element)) return null;
  const card = event.target.closest<HTMLElement>(CARD_HOVER_SELECTOR);
  if (!card || card.matches(":disabled") || card.closest('[inert],[aria-disabled="true"],[data-no-hover-sound],[data-no-click-sound]')) return null;
  // Entering a child or returning from a nested card is still inside this card.
  return event.relatedTarget instanceof Element && card.contains(event.relatedTarget) ? null : card;
}

/** Three short tonal risers: a sweep, a glassy chime, and a low pulse. */
export function makeHoverWave(sampleRate: number, variant = 0) {
  if (!Number.isFinite(sampleRate) || sampleRate < 8000 || sampleRate > 192000) throw new RangeError("Unsupported sample rate");
  if (!Number.isInteger(variant) || variant < 0 || variant >= HOVER_SOUND_COUNT) throw new RangeError("Unsupported hover sound");
  const voice = HOVER_VOICES[variant];
  const samples = new Float32Array(Math.ceil(sampleRate * HOVER_SECONDS));
  const sweepRate = Math.log(voice.end / voice.start) / HOVER_SECONDS;
  for (let index = 0; index < samples.length; index++) {
    const seconds = index / sampleRate;
    const phase = 2 * Math.PI * voice.start * Math.expm1(sweepRate * seconds) / sweepRate;
    const attack = Math.min(1, seconds / .008);
    const release = Math.min(1, (samples.length - 1 - index) / (sampleRate * .045));
    const rise = .45 + .55 * index / samples.length;
    const pulse = 1 - voice.pulse * (.5 - .5 * Math.cos(2 * Math.PI * 24 * seconds));
    samples[index] = (.7 * Math.sin(phase) + voice.harmonic * Math.sin(phase * 2) + .06 * Math.sin(phase * 3) + voice.glass * Math.sin(phase * 1.5)) * pulse * attack * release * rise * .7;
  }
  return samples;
}

/** A short, quiet tap with a gentle attack and no audio files to download. */
export function makeTapWave(sampleRate: number) {
  if (!Number.isFinite(sampleRate) || sampleRate < 8000 || sampleRate > 192000) throw new RangeError("Unsupported sample rate");
  const samples = new Float32Array(Math.ceil(sampleRate * TAP_SECONDS));
  for (let index = 0; index < samples.length; index++) {
    const seconds = index / sampleRate;
    const attack = Math.min(seconds / 0.0015, 1);
    const release = Math.min((samples.length - 1 - index) / (sampleRate * 0.004), 1);
    const envelope = attack * release * Math.exp(-seconds * 135);
    samples[index] = envelope * (Math.sin(2 * Math.PI * 1400 * seconds) + 0.3 * Math.sin(2 * Math.PI * 2200 * seconds)) * 0.42;
  }
  return samples;
}
