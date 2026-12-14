type LocalMappingProject = {
  title: string;
  status: "Started";
  artist?: string;
  cover?: string;
  stars?: number[];
};

export const localMappingProjects: LocalMappingProject[] = [
  { title: "Dork After Dark", status: "Started", artist: "Cynthoni", cover: "/osu/dork-after-dark.png" },
  { title: "Even Further Down the Drain", status: "Started", stars: [7.4, 6.6, 5.2] },
];
