import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { siteUpdates, updateDate } from "@/data/site-updates";
import { pageMetadata } from "@/lib/seo";
import styles from "./updates.module.css";

export const metadata = pageMetadata("Site update log | Aureyx", "Recent changes to Aureyx, from music and artist pages to Toolkit and the gaming profiles.", "/updates");

export default function UpdatesPage() {
  return <div className={styles.world}><Navbar /><main className={styles.page}>
    <header><p>AUREYX / UPDATES</p><h1>What’s changed</h1><p>A few notes on the latest additions and fixes around the site.</p></header>
    <div className={styles.timeline}>{siteUpdates.map(update => <article key={update.title}><time dateTime={update.date}>{updateDate(update.date)}</time><div><h2>{update.title}</h2><ul>{update.changes.map(change => <li key={change}>{change}</li>)}</ul><Link href={update.href}>{update.linkText} ↗</Link></div></article>)}</div>
  </main><Footer /></div>;
}
