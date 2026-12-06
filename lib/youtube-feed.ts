export type YouTubeVideo = { id: string; title: string; published: string; thumbnail?: string; views?: number };

function decodeXml(value: string) {
  const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, entity: string) => {
    if (!entity.startsWith("#")) return entities[entity.toLowerCase()] || match;
    const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : match;
  });
}

export function parseYouTubeFeed(xml: string): YouTubeVideo[] {
  const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, entry]) => {
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const rawThumbnail = entry.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1];
    const thumbnail = rawThumbnail && /^https:\/\/[a-z0-9.-]+\.ytimg\.com\//i.test(rawThumbnail) ? decodeXml(rawThumbnail) : undefined;
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1];
    const rawViews = entry.match(/<media:statistics\b[^>]*\bviews=["'](\d+)["']/)?.[1];
    const views = rawViews !== undefined && Number.isSafeInteger(Number(rawViews)) ? Number(rawViews) : undefined;
    return id && /^[\w-]{11}$/.test(id) && title && published && !Number.isNaN(Date.parse(published))
      ? [{ id, title: decodeXml(title.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")), published, thumbnail, ...(views !== undefined ? { views } : {}) }] : [];
  });
  return videos
    .filter((video, index, all) => all.findIndex((candidate) => candidate.id === video.id) === index)
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
    .slice(0, 6);
}

export async function getYouTubeVideos(channelId: string) {
  if (!/^UC[\w-]{22}$/.test(channelId)) return [];
  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
      next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
    if (!response.ok || !response.body || Number(response.headers.get("content-length")) > 1024 * 1024) { await response.body?.cancel(); return []; }
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 1024 * 1024) { await reader.cancel(); return []; }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const data = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { data.set(chunk, offset); offset += chunk.length; }
    return parseYouTubeFeed(new TextDecoder().decode(data));
  } catch { return []; }
}
