import { SITE_TITLE, pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import LinkedYouTubeChannel from "@/components/LinkedYouTubeChannel";
import iyuneChannel from "@/data/external/iyune-channel.json";
import HeroWordmark from "@/components/HeroWordmark";
import HomeLightEffects from "@/components/HomeLightEffects";
import HomeHelix from "@/components/HomeHelix";
import Footer from "@/components/Footer";
import HomeVideoFeeds from "@/components/HomeVideoFeeds";
import HomeLinks from "@/components/HomeLinks";
import HomeReleaseCarousel from "@/components/HomeReleaseCarousel";
import HanatekkFeature from "@/components/HanatekkFeature";
import SocialIcon from "@/components/SocialIcon";
import { artists } from "@/data/artists";
import { artistArtwork, artistImageStyle } from "@/data/artist-artwork";
import { albums } from "@/data/albums";
import { releases } from "@/lib/releases";
import "./home.css";
import "./home-editorial.css";
import "./home-light-effects.css";
import "./home-release-carousel.css";


export const metadata = pageMetadata(SITE_TITLE, "Music and releases from Aureyx artists, plus free pitch and BPM tools.", "/");

export default function Home() {
  const covers = releases.filter((release, index) => releases.findIndex(item => item.image === release.image) === index)
    .map(({ title, artist, image, slug }) => ({ title, artist, image, slug }));
  return (
    <div className="transmission-home home-editorial">
      <HomeLightEffects />
      <Navbar />
      <main>
        <section className="transmission-hero" aria-labelledby="home-title">
          <Image src="/aureyx-space-background.jpg" alt="" fill priority sizes="100vw" className="transmission-backdrop" />
          <div className="transmission-texture" aria-hidden="true" />
          <div className="gothic-vault" aria-hidden="true"><svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" fill="none"><path d="M180 900V470Q180 235 600 40Q1020 235 1020 470V900M220 900V490Q220 270 600 90Q980 270 980 490V900M300 900V550Q300 350 600 170Q900 350 900 550V900" /><path d="M55 900V620Q55 465 180 350M1145 900V620Q1145 465 1020 350M180 470H1020M220 490H980" /></svg></div>
          <div className="transmission-topline"><span><i /> Independent producers</span><span>Electronic music collective</span></div>
          <div className="transmission-center">
            <p className="transmission-eyebrow gothic-kicker"><span aria-hidden="true">✦</span> Independent music &amp; art <span aria-hidden="true">✦</span></p>
            <h1 id="home-title" className="transmission-wordmark gothic-wordmark" aria-label="Aureyx"><HeroWordmark /></h1>
            <p className="transmission-tagline">Electronic music from Aureyx and friends.</p>
            <div className="transmission-actions"><Link className="transmission-button primary" href="/music">Discography <ArrowUpRight size={17} /></Link><Link className="transmission-button" href="/artists">Aureyx Collaborators <ArrowUpRight size={17} /></Link></div>
          </div>
          <div className="transmission-bottomline"><span>Founded by <Link href="/artists/iyune">iyune ↗</Link></span><a href="#collective">More about Aureyx <ArrowDown size={14} /></a><span>Made by independent artists.</span></div>
        </section>

        <div className="home-paper">
        <HomeHelix />
        <div className="transmission-ticker" aria-hidden="true"><span>INDEPENDENT ARTISTS</span><b>✦</b><span>ELECTRONIC MUSIC</span><b>✦</b><span>AUREYX COLLECTIVE</span><b>✦</b><span>MUSIC &amp; ART</span></div>

        <section id="collective" className="transmission-section transmission-intro">
          <Image src="/aureyx-youtube-banner.jpg" alt="" fill sizes="(max-width: 1320px) 100vw, 1320px" className="transmission-about-banner" />
          <div><p className="transmission-eyebrow">01 / The collective</p><h2>About Aureyx</h2></div>
          <div className="transmission-intro-copy"><p>Aureyx is an independent electronic music label and collective for growing artists.</p><p>iyune founded Aureyx. The artists here make and release music together.</p><Link className="transmission-text-link" href="/artists">Meet the collective <ArrowUpRight size={18} /></Link></div>
        </section>

        <section className="transmission-section transmission-founder" aria-labelledby="founder-heading">
          <Link href="/artists/iyune" className="transmission-founder-image"><Image src={artistArtwork.iyune.src} style={artistImageStyle("iyune")} alt="iyune, founder of Aureyx" fill sizes="(max-width: 700px) 100vw, 45vw" /></Link>
          <div className="transmission-founder-copy"><h2 id="founder-heading">iyune<span>Founder / Artist / Producer</span></h2><p>iyune makes gothic electronic music and founded Aureyx.</p><Link className="transmission-button" href="/artists/iyune">View iyune’s profile <ArrowUpRight size={17} /></Link><LinkedYouTubeChannel channel={iyuneChannel} compact /><span className="transmission-founder-mark" aria-hidden="true">A / 01</span></div>
        </section>

        <section className="transmission-section home-music-gateway" aria-labelledby="music-heading">
          <div className="home-music-copy"><p className="transmission-eyebrow">02 / Music</p><h2 id="music-heading">Aureyx discography</h2><p>{albums.length} releases and collaborations from Aureyx artists.</p><Link className="transmission-button primary" href="/music">Open discography <ArrowUpRight size={17} /></Link></div>
          <HomeReleaseCarousel tracks={covers} />
        </section>

        <section className="transmission-section home-artists-section" aria-labelledby="artists-heading"><div className="transmission-section-heading"><div><p className="transmission-eyebrow">03 / The people</p><h2 id="artists-heading">Artists</h2></div><Link className="transmission-text-link" href="/artists">All artist profiles <ArrowUpRight size={18} /></Link></div><div className="transmission-artists">{artists.slice(0,4).map((artist, index) => <Link className="transmission-artist" href={`/artists/${artist.slug}`} key={artist.slug}><div className="transmission-artist-photo">{artist.image ? <Image src={artist.image} style={artistImageStyle(artist.slug)} alt="" fill sizes="(max-width: 700px) 84vw, 28vw" /> : <span>{artist.name.charAt(0)}</span>}<span className="transmission-artist-number">0{index + 1}</span></div><div className="transmission-artist-info"><span>{artist.role}</span><h3>{artist.name}</h3><p>{artist.bio}</p></div><ArrowUpRight className="transmission-artist-arrow" size={24} /></Link>)}</div></section>

        <HanatekkFeature />

        <section className="transmission-section nox-feature" aria-labelledby="studio-heading"><div><p className="transmission-eyebrow">The app / Free creative tools</p><h2 id="studio-heading">Aureyx Studio</h2><p>Crop a cover, export an MP3, find a note, or check a track’s tempo. One place for the small jobs between making music.</p><Link className="transmission-button" href="/studio">Open Studio <ArrowUpRight size={17} /></Link></div><div className="nox-feature-sigil" aria-hidden="true"><span>A / S</span></div></section>

        <section className="transmission-section nox-feature" aria-labelledby="nox-heading">
          <div><p className="transmission-eyebrow">Connected project / Nox</p><h2 id="nox-heading">Listen with Nox.</h2><p>A music player with audio-reactive visuals and a private library for your music.</p><a className="transmission-button" href="https://aureyxneuralnetwork.vercel.app" target="_blank" rel="noopener noreferrer">Open Nox <ArrowUpRight size={17} /></a></div>
          <div className="nox-feature-sigil" aria-hidden="true"><span>nox</span></div>
        </section>

        <section id="videos" className="transmission-section transmission-videos" aria-labelledby="videos-heading">
          <div className="transmission-section-heading"><div><p className="transmission-eyebrow">05 / Watch</p><h2 className="heading-with-brand" id="videos-heading">Videos <SocialIcon platform="YouTube" size={38} /></h2></div><Link className="transmission-text-link" href="/videos">All videos <ArrowUpRight size={18} /></Link></div>
          <HomeVideoFeeds compact />
        </section>

        <section id="links" className="transmission-section transmission-links" aria-labelledby="links-heading">
          <div className="transmission-section-heading"><div><p className="transmission-eyebrow">06 / Links</p><h2 id="links-heading">Find everyone</h2></div><p>Artist Linktrees and channels.</p></div>
          <HomeLinks />
        </section>

        <section className="transmission-section transmission-explore" aria-label="More from Aureyx"><a id="nocturna" className="transmission-explore-card nocturna-card" href="https://nocturnakits.gumroad.com/l/oeveok" target="_blank" rel="noopener noreferrer"><Image src="/nocturna-cover.png" alt="" fill sizes="(max-width: 700px) 92vw, 45vw" className="nocturna-card-art" /><span className="nocturna-card-shade" /><div><p className="transmission-eyebrow">07 / Sound kits</p><ArrowUpRight className="transmission-explore-arrow" /><span className="nocturna-moon" role="img" aria-label="Nocturna crescent moon logo from the cover" /><h2>Nocturna</h2><p>Sounds by iyune, used in music across Aureyx.</p><strong>$2</strong><span>Browse sound kits ↗</span></div></a><Link className="transmission-explore-card" href="/artists"><p className="transmission-eyebrow">08 / The collective</p><ArrowUpRight className="transmission-explore-arrow" /><h2>Meet the<br /><em>artists.</em></h2><p>Get to know the artists and hear their music.</p><span>View artist profiles ↗</span></Link></section>
        <div className="transmission-signoff"><Image src="/aureyx-space-background.jpg" alt="" fill sizes="(max-width: 1200px) 100vw, 1200px" className="transmission-signoff-art" /><h2 className="transmission-endmark gothic-wordmark gothic-wordmark--footer"><a href="https://linktr.ee/dystofuturemusic23" target="_blank" rel="noopener noreferrer" aria-label="Open the Aureyx Linktree"><span>Aureyx</span></a></h2><p>Independent electronic music.</p><div><a className="social-icon-link" href="https://open.spotify.com/artist/1IwiBlGpQaMr8dV7u5LtjI" target="_blank" rel="noopener noreferrer"><SocialIcon platform="Spotify" />Spotify</a><a className="social-icon-link" href="https://dystofuturemusic.bandcamp.com/" target="_blank" rel="noopener noreferrer"><SocialIcon platform="Bandcamp" />Bandcamp</a><a className="social-icon-link" href="https://linktr.ee/dystofuturemusic23" target="_blank" rel="noopener noreferrer"><SocialIcon platform="Linktree" />Connect</a></div></div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
