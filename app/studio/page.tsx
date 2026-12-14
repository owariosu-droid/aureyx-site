import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Studio from "@/components/studio/Studio";
import ToolkitBanner from "@/components/ToolkitBanner";
import { ArrowUpRight, Download } from "lucide-react";
import { desktopToolkit } from "@/data/desktop-toolkit";
import { pageMetadata, serializeJsonLd, SITE_URL } from "@/lib/seo";
import { studioTool } from "@/lib/studio";
import "@/app/home.css";
import "@/app/for-fun/pitch-detector/pitch.css";
import "@/app/for-fun/bpm-finder/bpm.css";
import "./studio.css";

export const metadata = pageMetadata(`Aureyx Toolkit ${desktopToolkit.version} | Download for Mac`, `Download Aureyx Toolkit ${desktopToolkit.version} for macOS ${desktopToolkit.minimumMacOS} and later, with Apple Silicon and Intel support. Download media, convert files, and organize your library.`, "/studio");

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const params = await searchParams;
  return <div className="studio-world"><Navbar /><main className="studio-page">
    <header className="studio-heading studio-heading-branded">
      <div className="studio-heading-copy">
        <p>AUREYX / MAC APP</p>
        <h1>Aureyx Toolkit</h1>
        <span className="studio-release-version">Version {desktopToolkit.version} · macOS {desktopToolkit.minimumMacOS}+</span>
        <p className="studio-release-description">Download media, convert audio and video, and keep your files organized in one Mac app.</p>
        <div className="studio-release-actions">
          <a className="studio-action primary" href={desktopToolkit.downloadUrl}>Download for Mac <Download size={18} aria-hidden="true" /></a>
          <a className="studio-action" href={desktopToolkit.releaseUrl} target="_blank" rel="noopener noreferrer">Release notes <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <p className="studio-release-platform">Apple Silicon &amp; Intel · ZIP, 2.4 MB</p>
      </div>
      <ToolkitBanner className="studio-banner" sizes="(max-width: 850px) 90vw, (max-width: 1580px) 43vw, 600px" preload />
    </header>
    <details className="studio-install">
      <summary>Installation and updates</summary>
      <div>
        <p>Unzip the download and move Aureyx Toolkit.app to your user Applications folder (<code>~/Applications</code>) before opening it.</p>
        <p>This release is ad-hoc signed and isn’t notarized by Apple. macOS may ask you to approve opening it. Media processing uses yt-dlp, FFmpeg, and Deno; see the release notes for setup.</p>
        <p>Updating from 4.0.2? <a href={desktopToolkit.updateUrl}>Download the 4.1.0 update package</a> and select Updates → Choose file → Update and restart in the app.</p>
        <a className="studio-action" href={desktopToolkit.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub project <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
    </details>
    <section id="browser-tools" className="studio-browser-tools" aria-labelledby="browser-tools-heading">
      <div className="studio-browser-intro"><h2 id="browser-tools-heading">Browser tools</h2><p>Crop images, export MP3s, find a note, or check the tempo here on the site.</p></div>
      <Studio initialTool={studioTool(params.tool)} downloaderAvailable={Boolean(process.env.STUDIO_MEDIA_SERVICE_URL && process.env.STUDIO_MEDIA_SERVICE_TOKEN)} />
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@graph": [
      { "@type": "SoftwareApplication", name: desktopToolkit.name, softwareVersion: desktopToolkit.version, url: SITE_URL + "/studio", downloadUrl: desktopToolkit.downloadUrl, releaseNotes: desktopToolkit.releaseUrl, sameAs: desktopToolkit.repositoryUrl, applicationCategory: "MultimediaApplication", operatingSystem: `macOS ${desktopToolkit.minimumMacOS} or later`, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      { "@type": "WebApplication", name: "Aureyx browser tools", alternateName: "Aureyx Studio", url: SITE_URL + "/studio#browser-tools", applicationCategory: "MultimediaApplication", operatingSystem: "Web browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, featureList: ["Image cropping", "Local MP3 export", "Voice pitch detection", "BPM analysis"] },
    ] }) }} />
  </main><Footer /></div>;
}
