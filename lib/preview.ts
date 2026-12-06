export const MAX_PREVIEW_SECONDS = 30;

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
