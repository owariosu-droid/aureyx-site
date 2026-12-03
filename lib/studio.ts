export const studioTools = ["crop", "audio", "pitch", "bpm", "nox"] as const;
export type StudioTool = typeof studioTools[number];
export function studioTool(value?: string): StudioTool {
  return studioTools.includes(value as StudioTool) ? value as StudioTool : "crop";
}

export function youtubeVideoId(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
      if (url.pathname === "/watch") id = url.searchParams.get("v");
      else id = /^\/(?:shorts|embed|live)\/([^/]+)$/.exec(url.pathname)?.[1] ?? null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function cropGeometry(width: number, height: number, ratio: number, zoom: number, x: number, y: number) {
  const baseWidth = Math.min(width, height * ratio);
  const cropWidth = baseWidth / Math.max(1, Math.min(4, zoom));
  const cropHeight = cropWidth / ratio;
  return { x: (width - cropWidth) * Math.max(0, Math.min(1, x)), y: (height - cropHeight) * Math.max(0, Math.min(1, y)), width: cropWidth, height: cropHeight };
}
