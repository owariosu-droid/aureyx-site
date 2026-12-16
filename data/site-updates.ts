export const siteUpdates = [
  {
    date: "2026-12-16",
    title: "Dysto’s new profile banner",
    changes: ["Replaced the repeated profile picture in Dysto’s banner with an extended, upscaled neon city panorama based on the selected artwork."],
    href: "/artists/dysto",
    linkText: "Visit Dysto’s profile",
  },
  {
    date: "2026-12-15",
    title: "Blissful Overdose artwork",
    changes: ["Added the selected Blissful Overdose artwork to its mapping project, with the original 1280 × 720 PNG available to download for osu! beatmaps."],
    href: "/gaming/osu#beatmap-backgrounds",
    linkText: "View the beatmap backgrounds",
  },
  {
    date: "2026-12-15",
    title: "A lighter homepage and corrected beatmap art",
    changes: ["The homepage header now follows light mode, with an ink-colored logo, carved shadows, and pale gothic details.", "Corrected Even Further Down the Drain’s mapping artwork and widescreen download to the selected starfield portrait. The osu! page keeps its separate monochrome wallpaper in light mode."],
    href: "/gaming/osu#beatmap-backgrounds",
    linkText: "View the corrected background",
  },
  {
    date: "2026-12-15",
    title: "Widescreen osu! background",
    changes: ["Added a widescreen adaptation of the selected black-and-white artwork for Even Further Down the Drain, with a 1920 × 1080 JPEG download for osu! beatmaps and a matching light-mode wallpaper."],
    href: "/gaming/osu#beatmap-backgrounds",
    linkText: "Download the widescreen background",
  },
  {
    date: "2026-12-15",
    title: "osu! light-mode wallpaper",
    changes: ["Added the selected monochrome wallpaper to the osu! page in light mode. Dark mode keeps its existing background."],
    href: "/gaming/osu",
    linkText: "Visit the osu! profile",
  },
  {
    date: "2026-12-15",
    title: "Lyrlvst’s Bandcamp subscription",
    changes: ["Updated Lyrlvst’s profile preview to focus on the VIP membership subscription and link directly to Bandcamp’s subscription page.", "Added Lyrlvst’s updated bio to the artist profile and homepage card."],
    href: "/artists/lyrlvst#community",
    linkText: "View the Bandcamp subscription preview",
  },
  {
    date: "2026-12-15",
    title: "Lyrlvst’s Bandcamp community",
    changes: ["Added a community preview and direct Bandcamp link to Lyrlvst’s artist profile."],
    href: "/artists/lyrlvst#community",
    linkText: "Visit Lyrlvst’s community preview",
  },
  {
    date: "2026-12-15",
    title: "Code cleanup",
    changes: [
      "Removed unused components, duplicate artist data, and styling left over from earlier designs.",
      "Removed an unused animation dependency. The current pages keep their layout and features.",
    ],
    href: "/",
    linkText: "Visit the homepage",
  },
  {
    date: "2026-12-15",
    title: "A closer look at Toolkit",
    changes: [
      "Added a guide to the Mac app’s Download, Convert, and Library views, plus its full feature list.",
      "Outlined the upcoming US$12 one-time and US$2/month plans. Purchases stay closed until checkout and delivery are connected.",
      "Kept browser tools free with visible file and session limits.",
      "Simplified the header. More now holds extra links, appearance settings, and sound switches.",
      "Added this update log at the bottom of the site.",
    ],
    href: "/studio",
    linkText: "Explore Toolkit",
  },
  {
    date: "2026-12-14",
    title: "More mapping projects",
    changes: [
      "Added Blissful Overdose as started: one full-song difficulty with no drain time.",
      "Added Even Further Down the Drain as started, with planned 7.4★, 6.6★, and 5.2★ difficulties.",
    ],
    href: "/gaming/osu#mapping",
    linkText: "View mapping projects",
  },
  {
    date: "2026-12-14",
    title: "osu! profile refresh",
    changes: [
      "Refreshed the public mapping catalog, top scores, and pinned scores from the osu! profile.",
      "Marked Mousou Happy End and Death of the Endless as started, with their public difficulty listings.",
      "Kept older projects in a collapsible archive and preserved the favorite-play videos.",
    ],
    href: "/gaming/osu",
    linkText: "Open the osu! profile",
  },
  {
    date: "2026-12-14",
    title: "Toolkit 4.1.0 for Mac",
    changes: [
      "Added the native Mac app’s download, requirements, installation notes, and release links to the Toolkit page.",
      "Added homepage shortcuts to image cropping, MP3 conversion, pitch detection, and BPM analysis.",
    ],
    href: "/studio",
    linkText: "View the app and browser tools",
  },
] as const;

export function updateDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(value + "T12:00:00Z"));
}
