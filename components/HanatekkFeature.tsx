"use client";

import Image from "next/image";
import { artistArtwork, artistImageStyle } from "@/data/artist-artwork";
import { useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import { hanatekkPreviews as previews } from "@/data/hanatekk-previews";
import { useAudioPlayer } from "@/components/AudioPlayerProvider";

const artists = [
  { name: "0KAMI", image: "/hanatekk/okami.png", region: "Japan" },
  { name: "luvnozomi", image: "/hanatekk/luvnozomi.jpg", region: "Japan" },
  { name: "Dysto", image: "/hanatekk/dysto.jpg", region: "United States" },
  { name: "iyune", image: artistArtwork.iyune.src, region: "United States" },
];

export default function HanatekkFeature() {
  const player = useAudioPlayer();
  const [selection, setSelection] = useState(0);
  const active = previews.findIndex(track => track.src === player.current?.src);
  const current = active < 0 ? selection : active;
  const playing = active >= 0 && player.playing;

  const shuffle = () => {
    const offset = 1 + Math.floor(Math.random() * (previews.length - 1));
    const index = (current + offset) % previews.length;
    setSelection(index); player.play(previews[index]);
  };

  return (
    <section className="transmission-section hanatekk-section" aria-labelledby="hanatekk-heading">
      <div className="hanatekk-player">
        <button type="button" className="hanatekk-logo-wrap" data-protected-image data-hover-sound aria-label={`${playing ? "Pause" : "Play"} ${previews[current].title} preview`} onClick={() => player.play(previews[current])}>
          <Image src="/hanatekk-logo.png" alt="Hanatekk JEDM lotus logo" width={1254} height={1254} sizes="(max-width: 700px) 82vw, 470px" priority={false} />
          <span className="hanatekk-play-state" aria-hidden="true">{playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</span>
        </button>
        <div className="hanatekk-preview-status"><span>{playing ? "Now playing" : "15-second preview"}</span><strong>{previews[current].title}</strong></div>
        <button type="button" className="hanatekk-shuffle" onClick={shuffle}><Shuffle size={15} aria-hidden="true" /> Try another track</button>
        <p>Tap the logo to listen. Playback controls appear below.</p>
      </div>
      <div className="hanatekk-copy">
        <p className="transmission-eyebrow">04 / Connected label</p>
        <h2 id="hanatekk-heading">Hanatekk<br /><em>JEDM</em></h2>
        <p>Hanatekk JEDM is a Japanese hardcore and EDM label featuring Japanese artists 0KAMI and luvnozomi, alongside American artists Dysto and iyune.</p>
        <div className="hanatekk-artist-row" aria-label="Featured artists">
          <span className="hanatekk-with">with</span>
          {artists.map((artist) => <span className="hanatekk-artist" key={artist.name}><Image src={artist.image} style={artistImageStyle(artist.name.toLowerCase())} alt="" width={32} height={32} /><span><strong>{artist.name}</strong><small>{artist.region}</small></span></span>)}
        </div>
        <div className="hanatekk-id">{"// HANATEKK // KYOUKI 001"}</div>
      </div>
    </section>
  );
}
