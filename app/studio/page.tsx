import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Studio from "@/components/studio/Studio";
import ToolkitBanner from "@/components/ToolkitBanner";
import { pageMetadata, serializeJsonLd, SITE_URL } from "@/lib/seo";
import { studioTool } from "@/lib/studio";
import "@/app/home.css";
import "@/app/for-fun/pitch-detector/pitch.css";
import "@/app/for-fun/bpm-finder/bpm.css";
import "./studio.css";

export const metadata = pageMetadata("Aureyx Toolkit | Free image cropper & music tools", "Crop images, export audio as MP3, find a note with your microphone, and check BPM in Aureyx Toolkit. Free tools for making music and artwork.", "/studio");

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const params = await searchParams;
  return <div className="studio-world"><Navbar /><main className="studio-page">
    <header className="studio-heading studio-heading-branded">
      <div className="studio-heading-copy"><p>AUREYX / FREE CREATIVE TOOLS</p><h1>Aureyx Toolkit</h1><p>Crop images, export audio as MP3, find a note, or check the BPM. Free tools for your artwork and music.</p></div>
      <ToolkitBanner className="studio-banner" sizes="(max-width: 850px) 90vw, (max-width: 1580px) 43vw, 600px" preload />
    </header>
    <Studio initialTool={studioTool(params.tool)} downloaderAvailable={Boolean(process.env.STUDIO_MEDIA_SERVICE_URL && process.env.STUDIO_MEDIA_SERVICE_TOKEN)} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@type": "WebApplication", name: "Aureyx Toolkit", alternateName: "Aureyx Studio", url: SITE_URL + "/studio", applicationCategory: "MultimediaApplication", operatingSystem: "Web browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, featureList: ["Image cropping", "Local MP3 export", "Voice pitch detection", "BPM analysis"] }) }} />
  </main><Footer /></div>;
}
