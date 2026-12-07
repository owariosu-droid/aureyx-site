export const MAX_PREVIEW_SECONDS = 15;

export type PreviewTrack = { title: string; image: string; src: string; link: string; slug?: string };

/** Only bounded, locally published music excerpts belong in the preview player. */
export function previewSource(value: string | null | undefined) {
  return value && /^\/(?:previews\/(?:bandcamp\/)?|hanatekk-previews\/)[a-zA-Z0-9_.-]+\.(?:m4a|wav|mp3)$/.test(value) ? value : null;
}

export function stopAtPreviewEnd(audio: HTMLMediaElement) {
  if (audio.currentTime >= MAX_PREVIEW_SECONDS) {
    audio.pause();
    if (audio.currentTime > MAX_PREVIEW_SECONDS) audio.currentTime = MAX_PREVIEW_SECONDS;
    return true;
  }
  return false;
}
