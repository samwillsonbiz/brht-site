import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowDown, ArrowUpRight, Play, Maximize2 } from "lucide-react";
import ShareButton from "./ShareButton";
import TrackCollection from "./TrackCollection";
import { sourcePlaylist, tracks } from "./tracks";
import styles from "./End.module.css";

const SITE = "https://www.brht.ai/end";
const publicRoot = join(process.cwd(), "public", "end");
const nativeAudioIds = tracks.filter(track => existsSync(join(publicRoot, "audio", track.id + ".mp3"))).map(track => track.id);

// Fail the build rather than silently deploying the old artwork again.
for (const name of ["stage.webp", "stage-mobile.webp", "performance.webp", "light-study.webp"]) {
  if (!existsSync(join(publicRoot, name))) throw new Error("Missing required END artwork: " + name);
}

function getPlaylistUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && ["suno.com","www.suno.com"].includes(url.hostname) && /^\/(?:playlist|s)\/[A-Za-z0-9-]+\/?$/.test(url.pathname)) return url.toString();
  } catch {}
  return sourcePlaylist;
}
const playlist = getPlaylistUrl(process.env.END_SUNO_PLAYLIST_URL || sourcePlaylist);

export const metadata: Metadata = {
  title: { absolute: "Electronic Never Dies — END" },
  description: "Electronic Never Dies. A new frequency. Explore the END music collection.",
  alternates: { canonical: SITE },
  openGraph: { type: "website", url: SITE, title: "Electronic Never Dies", description: "The sound never ends.", images: [{ url: "https://www.brht.ai/end/stage.webp", width: 1672, height: 941, alt: "END cinematic stage artwork" }] },
  twitter: { card: "summary_large_image", title: "Electronic Never Dies", description: "The sound never ends.", images: ["https://www.brht.ai/end/stage.webp"] },
  robots: { index: true, follow: true },
};

function Mark() {
  return <a href="#top" className={styles.mark} aria-label="Electronic Never Dies home"><span className={styles.markIcon}>END<span className={styles.markPeriod}>.</span></span><span className={styles.markText}>ELECTRONIC<br/>NEVER DIES</span></a>;
}

export default function EndPage() {
  return <main id="end-page" data-end-design="cinematic-v2" className={styles.page + " " + styles.cinematicPage}>
    <header id="top" className={styles.header}>
      <div className={styles.headerInner}>
        <Mark/>
        <nav className={styles.nav} aria-label="Main navigation"><a href="#tracks">Music</a><a href="#about">The duo</a></nav>
        <a className={styles.headerButton} href="#tracks">Listen <ArrowDown size={15}/></a>
      </div>
    </header>
    <section className={styles.cinemaHero} aria-label="Electronic Never Dies">
      <picture className={styles.heroPicture}>
        <source media="(max-width: 700px)" srcSet="/end/stage-mobile.webp"/>
        <img src="/end/stage.webp" alt="Cinematic concept artwork of two robotic electronic music performers at a DJ booth, silhouetted against a giant halo of light" fetchPriority="high" width={1672} height={941}/>
      </picture>
      <div className={styles.cinemaShade} aria-hidden="true"/>
      <div className={styles.stageLight} aria-hidden="true"/>
      <div className={styles.cinemaContent}>
        <p className={styles.filmKicker}><span/> THE SOUND NEVER ENDS <span/></p>
        <h1><span>ELECTRONIC</span><span>NEVER <em>DIES.</em></span></h1>
        <p className={styles.filmTagline}>Human stories. Electric energy.</p>
        <div className={styles.cinemaActions}>
          <a className={styles.primary} href="#tracks"><Play size={17} fill="currentColor"/> Listen now</a>
          <a className={styles.secondary} href="#signal"><Maximize2 size={16}/> Enter the signal</a>
        </div>
      </div>
      <div className={styles.frameCaption}><span>END / 001</span><a href="#music" aria-label="Scroll to music"><ArrowDown size={19}/></a><span>INDEPENDENT ELECTRONIC MUSIC</span></div>
    </section>

    <section id="music" className={styles.music}>
      <div className={styles.container}>
        <div className={styles.musicIntro}>
          <div><p className={styles.eyebrow}>01 — THE MUSIC</p><h2>Press play.<br/><span>Feel everything.</span></h2></div>
          <p>From the quiet hours to the euphoric ones. Explore the END collection — {tracks.length} tracks, one signal.</p>
        </div>
        <TrackCollection playlist={playlist} nativeAudioIds={nativeAudioIds}/>
      </div>
    </section>

    <section id="about" className={styles.editorial}>
      <div className={styles.editorialImage}>
        <img src="/end/performance.webp" loading="lazy" alt="END's two cybernetic artist characters performing together behind a mixing console" width={769} height={230}/>
        <span>THE DUO / VISUAL CONCEPT</span>
      </div>
      <div className={styles.editorialCopy}>
        <p className={styles.eyebrow}>02 — THE DUO</p>
        <h2>Human at heart.<br/><span>Electric by nature.</span></h2>
        <p>Electronic Never Dies is an independent music project exploring the space between human stories and electronic sound. Two creators, one shared love of the music that stays with you.</p>
        <p>Human direction. AI-assisted production. Music made to be felt.</p>
        <ShareButton className={styles.secondary} label="Share END"/>
      </div>
    </section>

    <section className={styles.outroPhoto}>
      <img src="/end/light-study.webp" loading="lazy" alt="" width={718} height={677}/>
      <div className={styles.outroCopy}>
        <p className={styles.eyebrow}>03 — PASS IT ON</p>
        <h2>THE SOUND<br/>NEVER ENDS<span>.</span></h2>
        <p>Good music travels.</p>
        <ShareButton className={styles.primary} label="Share Electronic Never Dies"/>
      </div>
    </section>
    <footer className={styles.footer}><div className={styles.footerInner}><Mark/><span>Independent electronic music · AI-assisted creation</span><a href="/hub">A BRHT project <ArrowUpRight size={14}/></a></div></footer>
  </main>;
}
