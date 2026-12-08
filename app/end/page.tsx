import type { Metadata } from "next";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ShareButton from "./ShareButton";
import ListenButton from "./ListenButton";
import TrackCollection from "./TrackCollection";
import { sourcePlaylist } from "./tracks";
import { getEndCatalogue } from "./catalogue";
import styles from "./End.module.css";

const SITE = "https://www.brht.ai/end";
export const dynamic="force-dynamic";

function getPlaylistUrl(value:string):string {
  try {
    const url=new URL(value);
    if(url.protocol==="https:" && ["suno.com","www.suno.com"].includes(url.hostname) && /^\/(?:playlist|s)\/[A-Za-z0-9-]+\/?$/.test(url.pathname)) return url.toString();
  } catch {}
  return sourcePlaylist;
}
const playlist=getPlaylistUrl(process.env.END_SUNO_PLAYLIST_URL || sourcePlaylist);
export const metadata: Metadata = {
  title:{absolute:"Electronic Never Dies — END"},
  description:"Electronic Never Dies. Discover the music and the journey behind END.",
  alternates:{canonical:SITE},
  openGraph:{type:"website",url:SITE,title:"Electronic Never Dies",description:"This is the journey. This is the END.",images:[{url:SITE+"/stage.webp",width:1672,height:941,alt:"END cinematic stage artwork"}]},
  twitter:{card:"summary_large_image",title:"Electronic Never Dies",description:"This is the journey. This is the END.",images:[SITE+"/stage.webp"]},
  robots:{index:true,follow:true}
};
function Mark() {
  return <a href="#top" className={styles.mark} aria-label="Electronic Never Dies home"><span className={styles.markIcon}>END<span className={styles.markPeriod}>.</span></span><span className={styles.markText}>ELECTRONIC<br/>NEVER DIES</span></a>;
}
export default async function EndPage() {
  const catalogue=await getEndCatalogue();
  return <main id="end-page" data-end-design="cinematic-v5" data-stage-active="false" className={styles.page+" "+styles.cinematicPage}>
    <header id="top" className={styles.header}>
      <div className={styles.headerInner}><Mark/><nav className={styles.nav} aria-label="Main navigation"><a href="#end-player">Music</a><a href="#about">The journey</a></nav><a className={styles.journeyNav} href="#about">The journey <ArrowDown size={13}/></a></div>
    </header>
    <section className={styles.cinemaHero+" "+styles.compactHero} aria-label="Electronic Never Dies">
      <picture className={styles.heroPicture}><source media="(max-width:700px)" srcSet="/end/stage-mobile.webp"/><img src="/end/stage.webp" alt="Two silhouetted electronic music performers at a DJ booth beneath a giant halo of light" fetchPriority="high" width={1672} height={941}/></picture>
      <div className={styles.stageRig} aria-hidden="true">
        <div className={styles.haloBloom}/>
        <div className={styles.stageBeams}/>
        <div className={styles.eqFixtures}><span/><span/><span/><span/><span/><span/></div>
        <div className={styles.stageFog}><span/><span/></div>
        <div className={styles.stageHighlights}/>
      </div>
      <div className={styles.cinemaShade} aria-hidden="true"/>
      <div className={styles.cinemaContent}><p className={styles.filmKicker}><span/> THE SOUND NEVER ENDS <span/></p><h1><span>ELECTRONIC</span><span>NEVER <em>DIES.</em></span></h1><div className={styles.cinemaActions}><ListenButton/></div></div>
      <div className={styles.frameCaption}><span>END / 001</span><span>INDEPENDENT ELECTRONIC MUSIC</span></div>
    </section>
    <section id="music" className={styles.music+" "+styles.playerSection}>
      <div className={styles.container}><TrackCollection playlist={playlist} catalogue={catalogue}/></div>
    </section>
    <section id="about" className={styles.editorial+" "+styles.journey}>
      <div className={styles.editorialImage}><img src="/end/about.webp" loading="lazy" alt="Silhouettes of the two END artists standing under atmospheric blue-white lights" width={1672} height={941}/></div>
      <div className={styles.editorialCopy}>
        <p className={styles.eyebrow}>THE JOURNEY</p>
        <h2>Two decades.<br/><span>A new beginning.</span></h2>
        <p>Over the last two decades, we’ve written hundreds of songs, sold millions of records, and been part of hundreds of billions of streams.</p>
        <p>Billboard Top 10s. iTunes #1s. Music in movies, commercials, TV shows and video games. We’ve played shows in front of thousands.</p>
        <p>Then, for many years, we stepped away.</p>
        <p>When we saw AI learning from the music we had helped make, we decided to return and use what we helped build.</p>
        <p>Now, we’re trying to put a little soul behind the future of music. To make something that will live on when we are gone.</p>
        <p className={styles.journeyEnding}>This is the journey.<br/><strong>This is the END<span>.</span></strong></p>
      </div>
    </section>
    <section className={styles.outroPhoto}><img src="/end/outro-hd.webp" loading="lazy" decoding="async" alt="" width={1916} height={821}/><div className={styles.outroCopy}><p className={styles.eyebrow}>PASS IT ON</p><h2>THE SOUND<br/>NEVER ENDS<span>.</span></h2><ShareButton className={styles.primary} label="Share Electronic Never Dies"/></div></section>
    <footer className={styles.footer}><div className={styles.footerInner}><Mark/><span>Independent electronic music · AI-assisted creation</span><a href="/hub">A BRHT project <ArrowUpRight size={14}/></a></div></footer>
  </main>;
}
