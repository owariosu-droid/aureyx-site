import { artistArtwork } from "@/data/artist-artwork";
import Image from "next/image";
import SocialIcon from "@/components/SocialIcon";

const profiles = [
  {
    name: "Aureyx",
    handle: "linktr.ee/dystofuturemusic23",
    href: "https://linktr.ee/dystofuturemusic23",
    image: "/aureyx-space-background.jpg",
    links: [
      ["Instagram", "https://instagram.com/aureyx_music"],
      ["TikTok", "https://www.tiktok.com/@aureyxcollective"],
      ["YouTube", "https://www.youtube.com/@Aureyx-u6c"],
      ["SoundCloud", "https://soundcloud.com/dysto-music-318311836"],
      ["Spotify", "https://open.spotify.com/artist/1IwiBlGpQaMr8dV7u5LtjI"],
    ],
  },
  {
    name: "Lyrlvst",
    handle: "linktr.ee/lyrlvst",
    href: "https://linktr.ee/lyrlvst",
    image: artistArtwork.lyrlvst.src,
    links: [
      ["YouTube", "https://www.youtube.com/@lyrlvst"],
      ["Bandcamp", "https://lyrlvst.bandcamp.com"],
      ["Spotify", "https://open.spotify.com/artist/1rrhBuwyg1lxQpoQDqDUr0"],
      ["SoundCloud", "https://soundcloud.com/user-738144184"],
    ],
  },
];

const directLinks = [
  ["ic4ntb3m0r3a1ive", "https://www.youtube.com/@icantbemorealive"],
  ["iyune", "https://www.youtube.com/@iyuneofficial"],
  ["Dysto", "https://www.youtube.com/@dystoftmusic23"],
  ["Yoru Zenaku", "https://www.youtube.com/@Yoru_zenaku"],
];

export default function HomeLinks() {
  return (
    <div className="home-links-grid">
      {profiles.map((profile) => (
        <article className="home-linktree-card" key={profile.href}>
          <Image src={profile.image} alt="" fill sizes="(max-width: 800px) 92vw, 44vw" />
          <span className="home-linktree-shade" />
          <div className="home-linktree-content">
            <p className="home-linktree-brand"><SocialIcon platform="Linktree" size={22} /> Linktree</p>
            <h3>{profile.name}</h3>
            <a className="home-linktree-handle social-icon-link" href={profile.href} target="_blank" rel="noopener noreferrer"><SocialIcon platform="Linktree" />{profile.handle} ↗</a>
            <div className="home-linktree-links">{profile.links.map(([label, href]) => <a className="social-icon-link" href={href} target="_blank" rel="noopener noreferrer" key={label}><SocialIcon platform={label} />{label} ↗</a>)}</div>
          </div>
        </article>
      ))}
      <aside className="home-direct-links"><p>More artist links</p>{directLinks.map(([label, href]) => <a href={href} target="_blank" rel="noopener noreferrer" key={label}>{label}<span><SocialIcon platform="YouTube" /> YouTube ↗</span></a>)}</aside>
    </div>
  );
}
