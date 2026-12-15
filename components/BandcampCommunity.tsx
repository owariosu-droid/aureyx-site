import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import styles from "./BandcampCommunity.module.css";

export default function BandcampCommunity() {
  return <section id="community" className={styles.section} aria-labelledby="community-heading">
    <p className={styles.eyebrow}>BANDCAMP SUBSCRIPTION</p>
    <h2 id="community-heading">Support Lyrlvst</h2>
    <a className={styles.preview} href="https://lyrlvst.bandcamp.com/vip-membership" target="_blank" rel="noopener noreferrer" data-hover-sound>
      <div className={styles.art}><Image src="/members/lyrlvst-bandcamp-community.jpg" alt="Lyrlvst’s Bandcamp profile artwork" fill sizes="(max-width: 650px) 90vw, 280px" /></div>
      <div className={styles.copy}>
        <span className={styles.source}><MessageCircle size={17} aria-hidden="true" />lyrlvst.bandcamp.com</span>
        <h3>VIP membership</h3>
        <p>Subscribe for new music, selected back-catalog releases, subscriber-only specials, and exclusive messages from Lyrlvst.</p>
        <span className={styles.action}>View subscription on Bandcamp <ArrowUpRight size={18} aria-hidden="true" /></span>
        <small>Monthly subscription, billed by Bandcamp. Check the current price and included releases there before subscribing.</small>
      </div>
    </a>
  </section>;
}
