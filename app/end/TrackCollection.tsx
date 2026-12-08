"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AudioLines, ChevronDown, ChevronUp, Disc3, Pause, Play, SkipBack, SkipForward, Volume2, X, Maximize2, Shuffle, Repeat } from "lucide-react";
import { tracks, totalSeconds } from "./tracks";
import styles from "./End.module.css";

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
};

export default function TrackCollection({ playlist, nativeAudioIds }: { playlist: string; nativeAudioIds: string[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [lighting, setLighting] = useState(true);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [immersive, setImmersive] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const context = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const audioId = useRef<string | null>(null);
  const activeId = useRef<string | null>(null);
  const track = selected === null ? null : tracks[selected];
  const native = !!track && nativeAudioIds.includes(track.id) && !failedIds.includes(track.id);
  const isNative = (id: string) => nativeAudioIds.includes(id) && !failedIds.includes(id);
  const cover = (id: string) => "https://cdn2.suno.ai/image_large_" + id + ".jpeg";
  function nextIndex(index: number) {
    if (!shuffle || tracks.length < 2) return (index + 1) % tracks.length;
    return (index + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length;
  }
  function enterSignal() {
    if (selected === null) select(0);
    setExpanded(true);
    setImmersive(true);
  }

  function resetLight() {
    const page = document.getElementById("end-page");
    page?.style.setProperty("--bass", "0");
    page?.style.setProperty("--mid", "0");
    page?.style.setProperty("--high", "0");
    page?.style.setProperty("--drop", "0");
  }

  function setupAudio() {
    const el = audio.current;
    if (!el) return;
    try {
      if (!context.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const node = ctx.createAnalyser();
        node.fftSize = 2048;
        node.smoothingTimeConstant = 0.78;
        const source = ctx.createMediaElementSource(el);
        source.connect(node);
        node.connect(ctx.destination);
        context.current = ctx;
        analyser.current = node;
      }
      void context.current.resume().catch(() => undefined);
    } catch {
      // Native playback still works on browsers without Web Audio support.
    }
  }

  function select(index: number) {
    const next = tracks[index];
    const el = audio.current;
    if (!next || !el) return;
    activeId.current = next.id;
    setSelected(index);
    setExpanded(true);
    setPlaying(false);
    setPosition(0);
    setDuration(0);
    resetLight();
    el.pause();
    if (isNative(next.id)) {
      setupAudio();
      if (audioId.current !== next.id) {
        audioId.current = next.id;
        el.src = "/end/audio/" + next.id + ".mp3";
        el.load();
      } else {
        el.currentTime = 0;
      }
      el.volume = volume;
      void el.play().catch(() => { /* User can retry with the play button. */ });
    } else {
      audioId.current = null;
      el.removeAttribute("src");
      el.load();
    }
  }

  function close() {
    audio.current?.pause();
    activeId.current = null;
    audioId.current = null;
    audio.current?.removeAttribute("src");
    audio.current?.load();
    setSelected(null);
    setImmersive(false);
    setPlaying(false);
    resetLight();
  }

  function togglePlayback() {
    const el = audio.current;
    if (!el || !native) return;
    if (!el.paused) el.pause();
    else {
      setupAudio();
      void el.play().catch(() => undefined);
    }
  }

  function mediaError() {
    const id = audioId.current;
    if (id && activeId.current === id) {
      setFailedIds(previous => previous.includes(id) ? previous : [...previous, id]);
      setPlaying(false);
      setExpanded(true);
      audioId.current = null;
      resetLight();
    }
  }

  useEffect(() => {
    const page = document.getElementById("end-page");
    const node = analyser.current;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!page || !node || !playing || !native || !lighting || prefersReduced.matches) {
      resetLight();
      return;
    }
    let raf = 0;
    let bass = 0, mid = 0, high = 0, drop = 0, baseline = 0, prevTime = 0;
    const spectrum = new Uint8Array(node.frequencyBinCount);
    const hzPerBin = (context.current?.sampleRate || 48000) / node.fftSize;
    function band(low: number, high: number) {
      const from = Math.max(1, Math.floor(low / hzPerBin));
      const to = Math.min(spectrum.length - 1, Math.ceil(high / hzPerBin));
      let total = 0;
      for (let i = from; i <= to; i++) total += spectrum[i];
      return total / Math.max(1, to - from + 1) / 255;
    }
    function frame(timestamp = 0) {
      if (!page || !node || prefersReduced.matches) { resetLight(); return; }
      if (!document.hidden && timestamp - prevTime >= 30) {
        prevTime = timestamp;
        node.getByteFrequencyData(spectrum);
        bass += (band(35, 145) - bass) * 0.12;
        mid += (band(180, 1100) - mid) * 0.09;
        high += (band(1600, 6500) - high) * 0.08;
        const energy = band(35, 145);
        baseline += (energy - baseline) * 0.015;
        drop = Math.max(drop * 0.87, Math.min(0.65, Math.max(0, energy - baseline - 0.18)));
        page.style.setProperty("--high", high.toFixed(3));
        page.style.setProperty("--drop", drop.toFixed(3));
        page.style.setProperty("--bass", bass.toFixed(3));
        page.style.setProperty("--mid", mid.toFixed(3));
      }
      raf = requestAnimationFrame(frame);
    }
    frame();
    return () => { cancelAnimationFrame(raf); resetLight(); };
  }, [playing, native, lighting]);

  useEffect(() => () => {
    if (context.current) void context.current.close().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!immersive) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setImmersive(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = old; window.removeEventListener("keydown", onKey); };
  }, [immersive]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !track || !native) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({title: track.title, artist:"Electronic Never Dies", album:"The END Collection", artwork:[{src:cover(track.id)}]});
    session.playbackState = playing ? "playing" : "paused";
    return () => { session.metadata = null; session.playbackState = "none"; };
  }, [track, native, playing]);

  const visible = tracks.map((song, index) => ({ song, index }))
    .filter(({ song }) => (song.title + " " + song.genre).toLowerCase().includes(search.trim().toLowerCase()));

  return <section id="tracks" className={styles.trackCollection} aria-label="The END track collection">
    <audio ref={audio} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onTimeUpdate={() => setPosition(audio.current?.currentTime || 0)}
      onLoadedMetadata={() => setDuration(audio.current?.duration || 0)}
      onDurationChange={() => setDuration(audio.current?.duration || 0)}
      onError={mediaError} onEnded={() => {
        if (selected === null) return;
        if (repeat && audio.current) { audio.current.currentTime=0; void audio.current.play().catch(() => undefined); }
        else if (shuffle || selected + 1 < tracks.length) select(nextIndex(selected));
        else { setPlaying(false); resetLight(); }
      }} />
    <div className={styles.signalInvite} id="signal"><div><strong>ENTER THE SIGNAL</strong><small>An immersive listening room. The music, the stage, nothing else.</small></div><button type="button" className={styles.secondary} onClick={enterSignal}><Maximize2 size={16}/> Enter</button></div>
    <div className={styles.trackCollectionHeader}>
      <div><p className={styles.eyebrow}><Disc3 size={15}/> THE COLLECTION</p><h3>Find your frequency<span>.</span></h3><p>{tracks.length} tracks · {Math.floor(totalSeconds / 60)} min {totalSeconds % 60} sec</p></div>
      <a className={styles.secondary} href={playlist} target="_blank" rel="noopener noreferrer">Full playlist on Suno <ArrowUpRight size={15}/></a>
    </div>
    <div className={styles.libraryTools}><label htmlFor="end-search">Explore the catalogue</label><input id="end-search" type="search" placeholder="Find a track or genre" value={search} onChange={e => setSearch(e.target.value)} /></div>
    <ol className={styles.trackList}>
      {visible.map(({ song, index }) => {
        const active = selected === index;
        return <li className={styles.trackItem + (active ? " " + styles.trackActive : "")} key={song.id}>
          <div className={styles.trackRow}>
            <button type="button" className={styles.trackSelect} onClick={() => {
              if (active && native) togglePlayback();
              else if (active) setExpanded(true);
              else select(index);
            }} aria-pressed={active} aria-label={(active && native && playing ? "Pause " : "Select ") + song.title + " (" + song.duration + ")"}>
              <span className={styles.trackNumber}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.trackArt}><img src={cover(song.id)} alt="" loading="lazy" width={46} height={46} onError={e=>{e.currentTarget.src="/end/stage-mobile.webp";e.currentTarget.onerror=null;}}/><span className={styles.trackPlay} aria-hidden="true">{active && native && playing ? <Pause size={15} fill="currentColor"/> : active && !native ? <AudioLines size={17}/> : <Play size={15} fill="currentColor"/>}</span></span>
              <span className={styles.trackInfo}><strong>{song.title}</strong><small>{song.genre}{active ? (native && playing ? " · Playing" : " · Selected") : ""}</small></span>
              <span className={styles.trackDuration}>{song.duration}</span>
            </button>
            <a className={styles.trackExternal} href={"https://suno.com/song/" + song.id} target="_blank" rel="noopener noreferrer" aria-label={"Open " + song.title + " on Suno"}><ArrowUpRight size={17}/></a>
          </div>
        </li>;
      })}
      {visible.length === 0 && <li className={styles.emptySearch}>No tracks match your search.</li>}
    </ol>
    <p className={styles.catalogueNote}>Choose a track to listen while exploring the site. The collection reflects the 8 December 2026 Suno playlist.</p>
    {immersive && track && <div role="dialog" aria-modal="false" aria-label="Enter the signal" className={styles.signalRoom}><picture><source media="(max-width:700px)" srcSet="/end/stage-mobile.webp"/><img src="/end/stage.webp" alt=""/></picture><div className={styles.roomGlow} aria-hidden="true"/><div className={styles.roomHeader}><span>END / ENTER THE SIGNAL</span><button type="button" onClick={()=>setImmersive(false)} aria-label="Exit immersive listening room"><X size={23}/></button></div><div className={styles.roomCopy}><p className={styles.eyebrow}>{native && playing ? "ON AIR" : "THE END COLLECTION"}</p><h3>{track.title}</h3><p>{native ? "Feel the music." : "Play the track in the listening controls below."}</p></div></div>}
    {track && <aside className={styles.playerDock} aria-label="END music player">
      <div className={styles.dockTop}>
        <div className={styles.dockTrack}><div className={styles.dockIcon}><img src={cover(track.id)} alt="" width={44} height={44} onError={e=>{e.currentTarget.src="/end/stage-mobile.webp";e.currentTarget.onerror=null;}}/></div><div aria-live="polite"><small>{native ? (playing ? "ON AIR" : "NOW SELECTED") : "SUNO · SELECTED TRACK"}</small><strong>{track.title}</strong></div></div>
        <div className={styles.transport}>
          <button type="button" onClick={() => selected !== null && select((selected + tracks.length - 1) % tracks.length)} aria-label="Previous track" title="Previous track"><SkipBack size={19}/></button>
          {native && <button className={styles.dockPlay} type="button" onClick={togglePlayback} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={22} fill="currentColor"/> : <Play size={22} fill="currentColor"/>}</button>}
          <button type="button" onClick={() => selected !== null && select(nextIndex(selected))} aria-label="Next track" title="Next track"><SkipForward size={19}/></button>
          <button type="button" onClick={() => setExpanded(!expanded)} aria-label={expanded ? "Minimize player" : "Expand player"} aria-expanded={expanded} title={expanded ? "Minimize player" : "Expand player"}>{expanded ? <ChevronDown size={20}/> : <ChevronUp size={20}/>}</button>
          <button type="button" onClick={close} aria-label="Close player" title="Close player"><X size={19}/></button>
        </div>
      </div>
      <div className={styles.dockDetails + (!expanded ? " " + styles.dockCollapsed : "")} aria-hidden={!expanded} inert={!expanded}>
        {native ? <div className={styles.nativeControls}>
          <div className={styles.seekRow}><span>{formatTime(position)}</span><input type="range" min={0} max={Number.isFinite(duration) && duration > 0 ? duration : 1} step={0.1} value={Math.min(position, Number.isFinite(duration) && duration > 0 ? duration : 1)} disabled={!Number.isFinite(duration) || duration <= 0} aria-label="Seek through track" onChange={e => { if (audio.current) { audio.current.currentTime = Number(e.target.value); setPosition(Number(e.target.value)); } }}/><span>{formatTime(duration)}</span></div>
          <div className={styles.nativeOptions}><div className={styles.queueOptions}><button type="button" onClick={()=>setShuffle(!shuffle)} aria-pressed={shuffle} title="Shuffle"><Shuffle size={15}/> Shuffle</button><button type="button" onClick={()=>setRepeat(!repeat)} aria-pressed={repeat} title="Repeat track"><Repeat size={15}/> Repeat</button></div><label className={styles.volume}><Volume2 size={16}/><input type="range" min={0} max={1} step={0.05} value={volume} aria-label="Volume" onChange={e => { const value = Number(e.target.value); setVolume(value); if (audio.current) audio.current.volume = value; }}/></label><button type="button" className={styles.lightToggle} aria-pressed={lighting} onClick={() => setLighting(!lighting)}><span className={lighting ? styles.liveDot : styles.offDot}/> Stage lights {lighting ? "on" : "off"}</button></div>
        </div> : <div className={styles.sunoDetails}>
          <iframe key={track.id} src={"https://suno.com/embed/" + track.id} title={"Listen to " + track.title + " on Suno"} width="100%" height="160" allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" />
          <p>Press play inside the Suno player. <a href={"https://suno.com/song/" + track.id} target="_blank" rel="noopener noreferrer">Open on Suno <ArrowUpRight size={12}/></a></p>
        </div>}
      </div>
    </aside>}
  </section>;
}
