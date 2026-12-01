import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReleasePlayButton from "@/components/ReleasePlayButton";
import { getRelease, releaseDateLabel, releases } from "@/lib/releases";
import { releasePrices } from "@/data/release-prices";
import { notFound } from "next/navigation";
import "@/app/home.css";

export function generateStaticParams() { return releases.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params:Promise<{slug:string}> }):Promise<Metadata> {
  const release = getRelease((await params).slug); if (!release) return { title:"Release not found | Aureyx" };
  return { title:`${release.title} | Aureyx`, description:`${release.format} by ${release.artist}. Listen to a preview and find the full release.`, alternates:{canonical:`/music/${release.slug}`}, twitter:{card:"summary_large_image",title:release.title,description:`${release.format} by ${release.artist}.`,images:[release.image]}, openGraph:{ url:`/music/${release.slug}`, title:release.title,description:`${release.format} by ${release.artist}.`,images:[release.image],type:release.format === "Album" ? "music.album" : "music.song" } };
}
export default async function ReleasePage({ params }: { params:Promise<{slug:string}> }) {
  const release = getRelease((await params).slug); if (!release) notFound();
  const related = releases.filter((item) => item.link !== release.link && (item.artist === release.artist || item.contributors.some((name) => release.contributors.includes(name)))).slice(0,3);
  return <div className="transmission-home release-page"><Navbar/><main className="release-detail">
    <Link href="/music" className="release-detail-back">← Discography</Link>
    <article><div className="release-detail-art"><Image src={release.image} alt={`${release.title} cover`} fill priority sizes="(max-width:800px) 92vw, 48vw" /></div><div className="release-detail-copy"><p className="transmission-eyebrow">{release.catalogNumber} / Aureyx</p><h1>{release.title}</h1><dl><div><dt>Artist</dt><dd>{release.artist}</dd></div><div><dt>Format</dt><dd>{release.format}</dd></div><div><dt>Platform</dt><dd>{release.platform}</dd></div>{releasePrices[release.link] && <div><dt>Price</dt><dd>{releasePrices[release.link]}</dd></div>}{releaseDateLabel(release.released) && <div><dt>Released</dt><dd>{releaseDateLabel(release.released)}</dd></div>}</dl>{release.contributors.length > 0 && <p className="release-credits"><span>Credits</span>{release.contributors.join(" · ")}</p>}<div className="release-detail-actions"><ReleasePlayButton release={release}/><a href={release.link} target="_blank" rel="noopener noreferrer">{release.access === "supporter" ? "Buy on Bandcamp" : "Full release"} <ArrowUpRight/></a></div>{!release.preview && release.access !== "supporter" && release.embed && <iframe src={release.embed} title={`${release.title} player`} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" className="mt-6 h-[160px] w-full border-0" />}<p>{release.access === "supporter" ? release.preview ? "This is a short preview. Buy the full release on Bandcamp to support the artist." : "There’s no preview for this release yet. You can find it on Bandcamp." : "Listen on the release’s original platform."}</p></div></article>
    {related.length > 0 && <section><p className="transmission-eyebrow">More from {release.artist}</p><div>{related.map((item) => <Link href={`/music/${item.slug}`} key={item.slug}><Image src={item.image} alt="" width={180} height={180}/><span>{item.title}</span></Link>)}</div></section>}
  </main><Footer/></div>;
}
