type LocalMappingProject = {
  title: string;
  status: "Started";
  artist?: string;
  cover?: string;
  stars?: number[];
  details?: string;
};

export const localMappingProjects: LocalMappingProject[] = [
  { title: "Dork After Dark", status: "Started", artist: "Cynthoni", cover: "/osu/dork-after-dark.png" },
  { title: "Even Further Down the Drain", status: "Started", cover: "/osu/even-further-down-the-drain-starfield.jpg", stars: [7.4, 6.6, 5.2] },
  { title: "Blissful Overdose", status: "Started", cover: "/osu/blissful-overdose-background.png", details: "1 difficulty · Full song · No drain time" },
];
