import aureyx from "./external/youtube-aureyx.json";
import lyrlvst from "./external/youtube-lyrlvst.json";
import iyune from "./external/youtube-iyune.json";
import dysto from "./external/youtube-dysto.json";
import yoru from "./external/youtube-yoru.json";
import type { YouTubeVideo } from "@/lib/youtube-feed";
export function savedMusicVideos(channelId: string): YouTubeVideo[] {
  return [aureyx, lyrlvst, iyune, dysto, yoru].find(channel => channel.channelId === channelId)?.videos || [];
}
