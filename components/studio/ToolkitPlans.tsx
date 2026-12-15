import { ArrowUpRight, Check } from "lucide-react";
import type { ToolkitCheckout } from "@/lib/toolkit-checkout";
import { studioLimits } from "@/lib/studio-limits";

export default function ToolkitPlans({ checkout }: { checkout: ToolkitCheckout }) {
  return <section id="toolkit-plans" className="toolkit-section" aria-labelledby="toolkit-plans-heading">
    <div className="toolkit-section-heading"><p>AUREYX TOOLKIT / PLANS</p><h2 id="toolkit-plans-heading">Choose how you use it.</h2><p>The browser tools stay free. Paid plans are for the Mac app.</p></div>
    <div className="toolkit-plans">
      <article><p className="toolkit-plan-label">Browser tools</p><h3>Free</h3><p>For a cover edit, a quick export, or a note and tempo check.</p><ul>
        <li><Check aria-hidden="true" />Images up to {studioLimits.imageMB} MB / {studioLimits.imagePixels / 1_000_000} MP; {studioLimits.imageExportPixels}px exports</li>
        <li><Check aria-hidden="true" />MP3 export up to {studioLimits.mp3MB} MB / {studioLimits.mp3Seconds / 60} minutes</li>
        <li><Check aria-hidden="true" />BPM files up to {studioLimits.bpmMB} MB</li>
        <li><Check aria-hidden="true" />{studioLimits.microphoneSeconds / 60}-minute microphone sessions; restart whenever you need</li>
        <li><Check aria-hidden="true" />No account or watermark</li>
      </ul><a className="studio-action" href="#browser-tools">Use browser tools ↓</a></article>
      <article className="toolkit-plan-featured"><p className="toolkit-plan-label">Mac app · One-time purchase</p><h3>US$12 <small>once</small></h3><p>Keep the version you buy, with updates throughout version 4.</p><ul>
        <li><Check aria-hidden="true" />Downloads, local conversion, and library</li>
        <li><Check aria-hidden="true" />Batch queue, trimming, and export options</li>
        <li><Check aria-hidden="true" />Custom backgrounds and repository updates</li>
        <li><Check aria-hidden="true" />No recurring charge</li>
      </ul>{checkout.oneTime ? <a className="studio-action primary" href={checkout.oneTime} rel="noopener noreferrer">Buy for US$12 <ArrowUpRight size={16} aria-hidden="true" /></a> : <button className="studio-action primary" type="button" disabled>One-time purchase coming soon</button>}</article>
      <article><p className="toolkit-plan-label">Mac app · Subscription</p><h3>US$2 <small>/ month</small></h3><p>Access current paid app downloads and updates while subscribed.</p><ul>
        <li><Check aria-hidden="true" />The same Mac app features</li>
        <li><Check aria-hidden="true" />Cancel before the next billing date</li>
        <li><Check aria-hidden="true" />Copies already downloaded keep working</li>
        <li><Check aria-hidden="true" />US$24 over 12 months</li>
      </ul>{checkout.monthly ? <a className="studio-action" href={checkout.monthly} rel="noopener noreferrer">Subscribe for US$2 / month <ArrowUpRight size={16} aria-hidden="true" /></a> : <button className="studio-action" type="button" disabled>Subscription coming soon</button>}</article>
    </div>
    <p className="toolkit-plan-note">{checkout.ready ? "Checkout opens with Stripe. Cards, Link, and eligible wallets are shown there. Taxes, if applicable, appear before payment." : "Paid downloads aren’t open yet. The public 4.1.0 release remains available above while checkout and delivery are being connected."} Browser limits stay the same with either Mac plan. Third-party platform availability can change.</p>
  </section>;
}
