import Image from "next/image";
import { ExternalLink } from "lucide-react";
import snapshot from "@/data/external/osu-maps.json";
import { localMappingProjects } from "@/data/osu-local-projects";

type Project = typeof snapshot.maps[number];
const statuses: Record<string, string> = {
  wip: "Started", pending: "Pending", ranked: "Ranked", approved: "Approved",
  qualified: "Qualified", loved: "Loved", graveyard: "Graveyard",
};

function MappingCard({ project }: { project: Project }) {
  const difficulties = project.difficulties;
  const stars = difficulties.map(difficulty => difficulty.stars);
  const lowest = Math.min(...stars).toFixed(2);
  const highest = Math.max(...stars).toFixed(2);
  const range = lowest === highest ? `${lowest}★` : `${lowest}–${highest}★`;
  return <article className="osu-project-card">
    {project.cover && <div className="osu-project-art"><Image src={project.cover} alt={project.title + " mapping artwork"} width={800} height={800} sizes="(max-width:700px) 90vw, 500px" /></div>}
    <div className="osu-project-copy">
      <p className="osu-project-status">{statuses[project.status] ?? project.status}</p>
      <h3>{project.title}</h3>
      <p className="osu-map-artist">{project.artist}</p>
      <p className="osu-map-metadata">{range} · {project.bpm} BPM</p>
      <details className="osu-map-difficulties">
        <summary>{difficulties.length} {difficulties.length === 1 ? "difficulty" : "difficulties"}</summary>
        <ul>{difficulties.map(difficulty => <li key={difficulty.id}>
          <a href={`https://osu.ppy.sh/beatmapsets/${project.id}#${difficulty.mode}/${difficulty.id}`} target="_blank" rel="noopener noreferrer">{difficulty.name}</a>
          <span>{difficulty.stars.toFixed(2)}★</span>
        </li>)}</ul>
      </details>
      <a className="osu-project-link" href={`https://osu.ppy.sh/beatmapsets/${project.id}`} target="_blank" rel="noopener noreferrer">View beatmap <ExternalLink size={15} aria-hidden="true" /></a>
    </div>
  </article>;
}

export default function OsuMapping() {
  const current = snapshot.maps.filter(project => project.status !== "graveyard");
  const archived = snapshot.maps.filter(project => project.status === "graveyard");
  const uploadedTitles = new Set(snapshot.maps.map(project => project.title.trim().toLowerCase()));
  const localProjects = localMappingProjects.filter(project => !uploadedTitles.has(project.title.trim().toLowerCase()));
  return <section id="mapping" className="osu-panel osu-organized-section osu-mapping-section" aria-labelledby="mapping-heading">
    <div className="osu-organized-heading"><h2 id="mapping-heading">Mapping projects</h2><span>{current.length} uploaded</span></div>
    <p className="osu-section-intro">Current beatmaps from osu!. Work in progress maps are marked as started.</p>
    <div className="osu-project-grid">{current.map(project => <MappingCard key={project.id} project={project} />)}</div>
    {localProjects.length > 0 && <><h3 className="osu-local-mapping-heading">Other projects</h3>
    <div className="osu-project-grid">{localProjects.map(project => <article className="osu-project-card" key={project.title}>
      {project.cover && <div className="osu-project-art"><Image src={project.cover} alt={project.title + " mapping artwork"} width={800} height={800} sizes="(max-width:700px) 90vw, 500px" /></div>}
      <div className="osu-project-copy">
        <p className="osu-project-status">{project.status}</p><h3>{project.title}</h3>
        {project.artist && <p className="osu-map-artist">{project.artist}</p>}
        {project.stars && <><p className="osu-map-metadata">{project.stars.length} difficulties</p><p className="osu-map-metadata">{project.stars.map(stars => `${stars.toFixed(1)}★`).join(" · ")}</p></>}
        {project.details && <p className="osu-map-metadata">{project.details}</p>}
        <p className="osu-map-metadata">No public beatmap link yet.</p>
      </div>
    </article>)}</div></>}
    {archived.length > 0 && <details className="osu-mapping-archive">
      <summary>Graveyard beatmaps <span>{archived.length} sets</span></summary>
      <div className="osu-project-grid">{archived.map(project => <MappingCard key={project.id} project={project} />)}</div>
    </details>}
  </section>;
}
