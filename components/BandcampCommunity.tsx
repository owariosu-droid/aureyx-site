import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import styles from "./BandcampCommunity.module.css";

export default function BandcampCommunity() {
  return <section id="community" className={styles.section} aria-labelledby="community-heading">
    <p className={styles.eyebrow}>BANDCAMP COMMUNITY</p>
    <h2 id="community-heading">Keep up with Lyrlvst</h2>
    <a className={styles.preview} href="https://lyrlvst.bandcamp.com/community" target="_blank" rel="noopener noreferrer" data-hover-sound>
      <div className={styles.art}><Image src="/members/lyrlvst-bandcamp-community.jpg" alt="Lyrlvst’s Bandcamp community artwork" fill sizes="(max-width: 650px) 90vw, 280px" /></div>
      <div className={styles.copy}>
        <span className={styles.source}><MessageCircle size={17} aria-hidden="true" />lyrlvst.bandcamp.com</span>
        <h3>Lyrlvst’s Community</h3>
        <p>Messages from Lyrlvst, fan comments, and news about music and merch.</p>
        <span className={styles.action}>Open community on Bandcamp <ArrowUpRight size={18} aria-hidden="true" /></span>
        <small>Community preview · Some posts are for supporters. Read and reply on Bandcamp.</small>
      </div>
    </a>
  </section>;
}
