"use client";

import { useState } from "react";
import { ArrowUpRight, AudioLines, ChevronDown, Disc3, Play, X } from "lucide-react";
import { tracks, totalSeconds, type EndTrack } from "./tracks";
import styles from "./End.module.css";

function SongRow({ track, index, active, onSelect }: { track: EndTrack; index: number; active: boolean; onSelect: () => void }) {
  const duplicate = track.title === "The Long Way Home";
  return <li className={styles.trackItem + (active ? " " + styles.trackActive : "")}>
    <div className={styles.trackRow}>
      <button type="button" className={styles.trackSelect} onClick={onSelect} aria-expanded={active} aria-controls={active ? "end-song-player" : undefined} aria-label={(active ? "Close player for " : "Open player for ") + track.title + (duplicate ? " (" + track.duration + ")" : "")}>
        <span className={styles.trackNumber}>{String(index+1).padStart(2,"0")}</span>
        <span className={styles.trackPlay} aria-hidden="true">{active ? <ChevronDown size={17}/> : <Play size={15} fill="currentColor"/>}</span>
        <span className={styles.trackInfo}><strong>{track.title}</strong><small>{track.genre}</small></span>
        <span className={styles.trackDuration}>{track.duration}</span>
      </button>
      <a className={styles.trackExternal} href={"https://suno.com/song/" + track.id} target="_blank" rel="noopener noreferrer" aria-label={"Open " + track.title + " on Suno"} title="Open on Suno"><ArrowUpRight size={17}/></a>
    </div>
    {active && <div className={styles.embeddedPlayer} id="end-song-player">
      <div className={styles.playerHeader}><span><AudioLines size={16}/> SUNO PLAYER</span><button type="button" onClick={onSelect} aria-label="Close song player"><X size={17}/></button></div>
      <iframe key={track.id} src={"https://suno.com/embed/" + track.id} title={"Listen to " + track.title + " on Suno"} width="100%" height="160" allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" />
      <p>Press play in the Suno player. If playback is unavailable, <a href={"https://suno.com/song/" + track.id} target="_blank" rel="noopener noreferrer">listen on Suno <ArrowUpRight size={12}/></a>.</p>
    </div>}
  </li>;
}

export default function TrackCollection({ playlist }: { playlist: string }) {
  const [selected,setSelected] = useState<string|null>(null);
  const minutes=Math.floor(totalSeconds/60);
  const remaining=totalSeconds%60;
  return <section id="tracks" className={styles.trackCollection} aria-label="The END track collection">
    <div className={styles.trackCollectionHeader}>
      <div><p className={styles.eyebrow}><Disc3 size={15}/> THE COLLECTION</p><h3>Find your frequency<span>.</span></h3><p>{tracks.length} tracks · {minutes} min {remaining} sec · From the Sanryd playlist</p></div>
      <a className={styles.secondary} href={playlist} target="_blank" rel="noopener noreferrer">Full playlist on Suno <ArrowUpRight size={15}/></a>
    </div>
    <ol className={styles.trackList}>
      {tracks.map((track,index)=><SongRow key={track.id} track={track} index={index} active={selected===track.id} onSelect={()=>setSelected(current=>current===track.id?null:track.id)}/>)}
    </ol>
    <p className={styles.catalogueNote}>Choose a track to open its Suno-hosted player. The track list reflects the current collection as of 8 December 2026; the linked Suno playlist may include newer additions.</p>
  </section>;
}
