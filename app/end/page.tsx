import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowDown, ArrowUpRight, AudioLines, Disc3, Headphones, Play, Radio } from "lucide-react";
import ShareButton from "./ShareButton";
import TrackCollection from "./TrackCollection";
import { sourcePlaylist, tracks } from "./tracks";
import styles from "./End.module.css";

const SITE = "https://www.brht.ai/end";
const publicRoot = join(process.cwd(), "public", "end");
const stageAvailable = existsSync(join(publicRoot, "stage.webp"));
const nativeAudioIds = tracks.filter(track => existsSync(join(publicRoot, "audio", track.id + ".mp3"))).map(track => track.id);

// Set END_SUNO_PLAYLIST_URL to the artist's shareable playlist, or edit
// this single fallback. No private API or scraped audio URLs are needed.
const playlistCandidate = process.env.END_SUNO_PLAYLIST_URL || sourcePlaylist;
function getPlaylistUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["suno.com", "www.suno.com"].includes(url.hostname)) return null;
    if (!/^\/(?:playlist|s)\/[A-Za-z0-9-]+\/?$/.test(url.pathname)) return null;
    return url.toString();
  } catch { return null; }
}
const playlist = getPlaylistUrl(playlistCandidate);

export const metadata: Metadata = {
  title: { absolute: "Electronic Never Dies — Independent Electronic Music" },
  description: "Electronic Never Dies. Human stories, electric energy. An independent electronic music project.",
  alternates: { canonical: SITE },
  openGraph: {
    type: "website", url: SITE, title: "Electronic Never Dies",
    description: "Human stories. Electric energy. Discover Electronic Never Dies.",
    images: [{ url: "/end/end-cover.svg", width: 1200, height: 1200, alt: "Electronic Never Dies signal artwork" }],
  },
  twitter: { card: "summary_large_image", title: "Electronic Never Dies", description: "Human stories. Electric energy.", images: ["/end/end-cover.svg"] },
  // Keep the unfinished launch page out of search until its music is linked.
  robots: playlist ? { index: true, follow: true } : { index: false, follow: false },
};

function Mark() {
  return <a href="#top" className={styles.mark} aria-label="Electronic Never Dies home"><span className={styles.markIcon}>E<span>N</span>D<span className={styles.markPeriod}>.</span></span><span className={styles.markText}>ELECTRONIC<br/>NEVER DIES</span></a>;
}

function SignalArtwork({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? styles.coverGraphic : styles.signalGraphic} aria-hidden="true">
    <div className={styles.signalGrid}/>
    <div className={styles.signalGlow}/>
    <div className={styles.ringOuter}/>
    <div className={styles.ringMiddle}/>
    <div className={styles.signalDisc}/>
    <div className={styles.signalCore}/>
    <div className={styles.signalCross}/>
    <div className={styles.signalLine}/>
    <span className={styles.signalLabel}>E / N / D</span>
    <span className={styles.signalCoordinate}>TRANSMISSION<br/>01 · ∞</span>
  </div>;
}

export default function EndPage() {
  return <main className={styles.page} id="end-page">
    <header id="top" className={styles.header}>
      <div className={styles.headerInner}>
        <Mark/>
        <nav className={styles.nav} aria-label="Main navigation"><a href="#music">Music</a><a href="#about">About</a></nav>
        {playlist ? <a className={styles.headerButton} href="#tracks">Listen now <ArrowDown size={15}/></a> : <ShareButton className={styles.headerButton} label="Share"/>}
      </div>
    </header>
    <section className={styles.hero + (stageAvailable ? " " + styles.stageHero : "")}>
      {stageAvailable ? <img className={styles.stagePhoto} src="/end/stage.webp" alt="Two futuristic DJs performing beneath an illuminated halo before a festival crowd" fetchPriority="high"/> : <SignalArtwork/>}
      <div className={styles.stageLight} aria-hidden="true"/>
      <div className={styles.heroContent}>
        <div className={styles.heroKicker}><span className={styles.liveDot}/> INDEPENDENT ELECTRONIC MUSIC</div>
        <h1>ELECTRONIC<br/>NEVER <span className={styles.heroAccent}>DIES.</span></h1>
        <p className={styles.heroTagline}>Human stories. Electric energy.</p>
        <p className={styles.heroDescription}>For the late nights, the long drives, and the moments that make you feel alive.</p>
        <div className={styles.actions}>
          {playlist ? <a className={styles.primary} href="#tracks"><Play size={19} fill="currentColor"/> Listen now <ArrowDown size={15}/></a> : <a href="#music" className={styles.primary}><Headphones size={19}/> Discover the music <ArrowDown size={15}/></a>}
          <ShareButton className={styles.secondary} label="Share END"/>
        </div>
      </div>
      <div className={styles.heroBottom}><span>END <span className={styles.mutedSlash}>/</span> A NEW FREQUENCY</span><a href="#music">EXPLORE <ArrowDown size={15}/></a><span>FEEL EVERYTHING <span className={styles.mutedSlash}>/</span> 01</span></div>
    </section>
    <div className={styles.ticker} aria-hidden="true">
      {[0,1,2].map((n) => <div className={styles.tickerGroup} key={n}><span>FEEL EVERYTHING</span><span>✳</span><span>ELECTRONIC NEVER DIES</span><span>✳</span><span>TURN IT UP</span><span>✳</span></div>)}
    </div>

    <section id="music" className={styles.music}>
      <div className={styles.container}>
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}><Disc3 size={15}/> 01 / THE MUSIC</p><h2>Press play.<br/><span>Feel something.</span></h2></div>
          <p>Warm vocals, cinematic synths, driving bass and the kind of melodies that stay with you.</p>
        </div>
        <article className={styles.release}>
          <div className={styles.releaseArt}><SignalArtwork compact/><img className={styles.releasePhoto} src="https://cdn2.suno.ai/image_large_9453ea81-9009-4be9-8992-e4102cfd8495.jpeg" alt="" loading="lazy"/><div className={styles.coverTitle}>ELECTRONIC<br/>NEVER DIES<span>.</span><small>THE MUSIC COLLECTION</small></div></div>
          <div className={styles.releaseContent}>
            <div className={styles.releaseLabel}><span className={styles.liveDot}/>{playlist ? "AVAILABLE TO LISTEN" : "COLLECTION IN PREPARATION"}</div>
            <h3>The END<br/>collection.</h3>
            <p>Electronic music with a human pulse. A collection of songs exploring love, loss, hope and the freedom of a dance floor.</p>
            {playlist ? <><a href={playlist} target="_blank" rel="noopener noreferrer" className={styles.primary}><Play size={17} fill="currentColor"/> Open the playlist <ArrowUpRight size={15}/></a><p className={styles.smallNote}>{tracks.length} tracks available · Listen here or on Suno.</p></> : <div className={styles.releasePending}><Radio size={19}/><div><strong>Music link coming soon.</strong><span>The playlist is being prepared for this page.</span></div></div>}
          </div>
        </article>
        {playlist && <TrackCollection playlist={playlist} nativeAudioIds={nativeAudioIds}/>}
        <div className={styles.sounds}>
          <div><span>01.</span><h3>Electronic</h3><p>Synths, rhythm and the release of a great drop.</p></div>
          <div><span>02.</span><h3>Human</h3><p>Real emotions at the centre of every song.</p></div>
          <div><span>03.</span><h3>Limitless</h3><p>Electro-funk, dance music and sounds that don't fit neatly in a box.</p></div>
        </div>
      </div>
    </section>

    <section id="about" className={styles.about}>
      <div className={styles.container}>
        <p className={styles.eyebrow}><AudioLines size={16}/> 02 / THE IDEA</p>
        <h2>Music is a feeling.<br/><span>Not a formula.</span></h2>
        <div className={styles.aboutText}>
          <p>Electronic Never Dies is an independent music project exploring the space between human storytelling and the possibilities of electronic sound.</p>
          <p>Created through human direction and AI-assisted production, END is about making songs that connect: the ones you put on repeat, turn up a little louder, and take with you into the world.</p>
        </div>
        <div className={styles.manifesto}>THE SOUND NEVER ENDS<span>.</span></div>
      </div>
    </section>
    <section className={styles.shareSection}>
      <div className={styles.container}>
        <p className={styles.eyebrow}>03 / PASS IT ON</p>
        <h2>Good music<br/>travels.</h2>
        <p>Send the signal to someone who needs a new soundtrack.</p>
        <ShareButton className={styles.primary} label="Share Electronic Never Dies"/>
      </div>
    </section>
    <footer className={styles.footer}><div className={styles.footerInner}><Mark/><span>Independent electronic music · AI-assisted creation</span><a href="/hub">A BRHT project <ArrowUpRight size={14}/></a></div></footer>
  </main>;
}
