import { artistArtwork } from "@/data/artist-artwork";
import { getYouTubeVideos } from "@/lib/youtube-feed";
import VideoChannels from "@/components/VideoChannels";
import { mergedMusicVideos } from "@/data/music-youtube";

const channels = [
  { name: "Aureyx", handle: "@Aureyx-u6c", id: "UC2qP_-I9kcrSazQNUWNd6ag", avatar: "/members/youtube-aureyx.jpg" },
  { name: "Lyrlvst", handle: "@lyrlvst", id: "UC7xSxOfYmUlZ8jIp_567M6w", avatar: artistArtwork.lyrlvst.src },
  { name: "iyune", handle: "@iyuneofficial", id: "UCrNekfYIdOYln8PP1AcGWvA", avatar: artistArtwork.iyune.src },
  { name: "Dysto", handle: "@dystoftmusic23", id: "UCcKq5OXoC-guJU9hBcZjC3w", avatar: "/members/youtube-dysto.jpg" },
  { name: "Yoru Zenaku", handle: "@Yoru_zenaku", id: "UCe5zNYSQ3xVyss4hET5j7Cw", avatar: "/members/yoru-concept-01.jpg" },
];

export default async function HomeVideoFeeds({ compact = false }: { compact?: boolean }) {
  const feeds = await Promise.all(
    channels.map(async (channel) => {
      const live = await getYouTubeVideos(channel.id);
      return { ...channel, videos: mergedMusicVideos(channel.id, live).slice(0, compact ? 1 : 6) };
    }),
  );

  return <VideoChannels feeds={feeds} compact={compact} />;
}
