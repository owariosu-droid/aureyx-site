import Link from "next/link";
import { siteUpdates, updateDate } from "@/data/site-updates";
import styles from "./FooterUpdates.module.css";

export default function FooterUpdates() {
  return <details id="site-updates" className={styles.log}>
    <summary>Site update log <span>What’s changed lately</span></summary>
    <div className={styles.entries}>{siteUpdates.slice(0, 3).map(update => <article key={update.title}><time dateTime={update.date}>{updateDate(update.date)}</time><h3>{update.title}</h3><p>{update.changes[0]}</p><Link href={update.href}>{update.linkText} ↗</Link></article>)}</div>
    <Link className={styles.all} href="/updates">Read all updates →</Link>
  </details>;
}
