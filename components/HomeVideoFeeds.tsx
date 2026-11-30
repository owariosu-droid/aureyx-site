import { getYouTubeVideos } from "@/lib/youtube-feed";
import VideoChannels from "@/components/VideoChannels";
import { savedMusicVideos } from "@/data/music-youtube";

const channels = [
  { name: "Aureyx", handle: "@Aureyx-u6c", id: "UC2qP_-I9kcrSazQNUWNd6ag", avatar: "/members/youtube-aureyx.jpg" },
  { name: "Lyrlvst", handle: "@lyrlvst", id: "UC7xSxOfYmUlZ8jIp_567M6w", avatar: "/members/youtube-lyrlvst.jpg" },
  { name: "iyune", handle: "@iyuneofficial", id: "UCrNekfYIdOYln8PP1AcGWvA", avatar: "/members/youtube-iyune.jpg" },
  { name: "Dysto", handle: "@dystoftmusic23", id: "UCcKq5OXoC-guJU9hBcZjC3w", avatar: "/members/youtube-dysto.jpg" },
  { name: "Yoru Zenaku", handle: "@Yoru_zenaku", id: "UCe5zNYSQ3xVyss4hET5j7Cw", avatar: "/members/yoru-concept-01.jpg" },
];

export default async function HomeVideoFeeds({ compact = false }: { compact?: boolean }) {
  const feeds = await Promise.all(
    channels.map(async (channel) => ({
      ...channel,
      videos: await (async () => { const live = await getYouTubeVideos(channel.id); return (live.length ? live : savedMusicVideos(channel.id)).slice(0, compact ? 1 : 6); })(),
    })),
  );

  return <VideoChannels feeds={feeds} compact={compact} />;
}
