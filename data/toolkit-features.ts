// Verified against the Aureyx-Toolkit v4.1.0 README and native UI.
export const toolkitFeatures = [
  {
    title: "Downloads",
    items: [
      "Paste or drag public media links, including batches separated by spaces or new lines.",
      "YouTube videos and explicit playlist links; Pinterest main images, covers, and videos.",
      "Public Reddit, X, Instagram, TikTok, Vimeo, SoundCloud, and Twitch clips, where the source allows access.",
      "Spotify title and artwork lookup, with saved links that open in Spotify. Spotify audio is not downloaded.",
      "Choose an output format, quality, and destination folder. Multi-item posts use the first item by default.",
    ],
  },
  {
    title: "Local conversion",
    items: [
      "Choose or drop audio and video files from Finder. FFmpeg processes them on your Mac.",
      "Export MP3, WAV, M4A, or MP4. Audio exports need an audio track; MP4 needs video.",
      "Trim with start and end times in seconds or hh:mm:ss. Downloads fetch the original before trimming.",
      "Optional loudness normalization to −16 LUFS, plus metadata and cover art where the format supports them.",
      "Process batches and preserve existing files. Optional folder organization groups Music, Videos, Images, and saved Links.",
    ],
  },
  {
    title: "Library",
    items: [
      "Search downloads, conversions, and files imported from Finder.",
      "Filter by Music, Videos, Images, Links, Stars, or Offline; sort your library and star favorites.",
      "Preview compatible files or open them in another app.",
      "Copy selected files to a drive without replacing existing files; reconnect missing or moved files.",
      "Remove a library entry while keeping the file, with undo for the last removed group before leaving Library.",
      "Skip repeat jobs when the recorded output still exists, using source paths or links and matching settings rather than audio fingerprinting.",
    ],
  },
  {
    title: "Queue and preferences",
    items: [
      "One queue for downloads and conversions, with pause between jobs, resume, retry, and cancel controls.",
      "Close the window to continue queued work and reopen it from the menu bar. Quitting ends the queue.",
      "Optional completion notifications, with macOS permission.",
      "Optional clipboard link detection, off by default. Accepted YouTube links can request previews from YouTube.",
      "Choose your own background artwork, keep a local collection, and adjust dimming. Your choice is remembered.",
    ],
  },
  {
    title: "Repository updates",
    items: [
      "Check GitHub Releases at launch and every six hours while the app window is running, with online checks you can disable.",
      "Verify signed update packages before installing, including packages selected from a local file.",
      "Optional automatic restart waits until the app is in the background with no jobs or transfers running.",
      "Keep previous app backups and update logs for recovery. Updates require Apple Command Line Tools.",
    ],
  },
] as const;
