import aureyx from "./external/youtube-aureyx.json";
import lyrlvst from "./external/youtube-lyrlvst.json";
import iyune from "./external/youtube-iyune.json";
import dysto from "./external/youtube-dysto.json";
import yoru from "./external/youtube-yoru.json";
import type { YouTubeVideo } from "@/lib/youtube-feed";
export function savedMusicVideos(channelId: string): YouTubeVideo[] {
  return [aureyx, lyrlvst, iyune, dysto, yoru].find(channel => channel.channelId === channelId)?.videos || [];
}
export function mergedMusicVideos(channelId: string, live: YouTubeVideo[]): YouTubeVideo[] {
  const combined = [...live, ...savedMusicVideos(channelId)];
  return combined.filter((video, index) => combined.findIndex(item => item.id === video.id) === index)
    .map(video => {
      const saved = savedMusicVideos(channelId).find(item => item.id === video.id);
      return video.views === undefined && saved?.views !== undefined ? { ...video, views: saved.views } : video;
    })
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published)).slice(0, 6);
}
