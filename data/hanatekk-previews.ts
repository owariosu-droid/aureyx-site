import type { PreviewTrack } from "@/lib/preview";

const release = "https://dystofuturemusic.bandcamp.com/album/kyouki-001-rhythm-mania-hanatekk-jedm-debut-album-w-0kami-dysto-luvnozomi";
export const hanatekkPreviews: PreviewTrack[] = [
  { title: "MOUSOU REBOOT", src: "/hanatekk-previews/mousoureboot.wav" },
  { title: "HI-TECH CATHEDRIA", src: "/hanatekk-previews/hi-tech-cathedria.wav" },
  { title: "REALITY // SEVERANCE", src: "/hanatekk-previews/reality-severance.wav" },
  { title: "HAPPY SHXTTY LIFE", src: "/hanatekk-previews/happy-shxtty-life.wav" },
  { title: "REJECTION", src: "/hanatekk-previews/rejection.wav" },
].map(track => ({ ...track, image: "/hanatekk-logo.png", link: release }));
