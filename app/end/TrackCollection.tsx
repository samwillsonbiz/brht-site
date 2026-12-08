"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, ChevronDown, ChevronUp, Pause, Play, SkipBack, SkipForward, Volume2, X, Maximize2, Shuffle, Repeat, Minimize2 } from "lucide-react";
import type { MusicCatalogue, PlayerTrack } from "./catalogue-model";
import styles from "./End.module.css";

// Do not attach mobile media to a Web Audio graph: it can be suspended
// independently of the HTML media session when the device is locked.
function isMobileAudioDevice() {
  if(typeof navigator==="undefined")return false;
  const nav=navigator as Navigator&{userAgentData?:{mobile?:boolean}};
  return nav.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent)||
    (/Macintosh|MacIntel/i.test(nav.userAgent+" "+nav.platform)&&nav.maxTouchPoints>1);
}
function configureMobileAudioSession() {
  if(!isMobileAudioDevice())return;
  const session=(navigator as Navigator&{audioSession?:{type:string}}).audioSession;
  // Explicit playback category where the browser supports Audio Session.
  try{if(session&&session.type!=="playback")session.type="playback";}catch{}
}
function updateMobileMediaPosition(el:HTMLAudioElement|null) {
  if(!isMobileAudioDevice()||!el||!("mediaSession" in navigator))return;
  if(!Number.isFinite(el.duration)||el.duration<=0||!Number.isFinite(el.currentTime)||el.playbackRate<=0)return;
  try{navigator.mediaSession.setPositionState({duration:el.duration,position:Math.min(el.duration,Math.max(0,el.currentTime)),playbackRate:el.playbackRate});}catch{}
}
function clearMobileMediaSession() {
  if(!isMobileAudioDevice()||!("mediaSession" in navigator))return;
  const session=navigator.mediaSession;
  try{session.metadata=null;session.playbackState="none";session.setPositionState();}catch{}
  for(const action of ["play","pause","nexttrack","previoustrack","seekto","seekbackward","seekforward"] as MediaSessionAction[]){
    try{session.setActionHandler(action,null);}catch{}
  }
}

function formatTime(seconds:number) {
  if(!Number.isFinite(seconds)||seconds<0)return "0:00";
  return Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
}

function spectrum(canvas:HTMLCanvasElement|null, values:Uint8Array, hzPerBin:number, bass:number, large:boolean) {
  if(!canvas)return;
  const rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const width=Math.round(rect.width*dpr),height=Math.round(rect.height*dpr);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  ctx.clearRect(0,0,width,height);
  const count=large?72:38;
  const gap=large?Math.max(2,Math.round(width*.0025)):Math.max(1,dpr*1.7);
  const step=width/count;
  const baseline=height*(large ? .68 : .86);
  const grad=ctx.createLinearGradient(0,baseline-height*.58,0,baseline);
  grad.addColorStop(0,"#efffbc");grad.addColorStop(.45,"#c7fa51");grad.addColorStop(1,"#537b29");
  ctx.fillStyle=grad;
  ctx.shadowColor="rgba(197,250,86,.35)";
  ctx.shadowBlur=large?10*dpr:3*dpr;
  for(let i=0;i<count;i++){
    const side=Math.abs(i-(count-1)/2)/((count-1)/2);
    // Low frequencies in the centre, progressively higher frequencies to each side.
    const low=32*Math.pow(180,Math.max(0,side-.025));
    const high=32*Math.pow(180,Math.min(1,side+.025));
    const from=Math.max(1,Math.floor(low/hzPerBin));
    const to=Math.min(values.length-1,Math.max(from,Math.ceil(high/hzPerBin)));
    let total=0;
    for(let bin=from;bin<=to;bin++)total+=values[bin];
    const energy=total/Math.max(1,to-from+1)/255;
    const h=Math.max(dpr,Math.pow(energy,1.7)*height*(large ? .49 : .70));
    const x=i*step+gap*.5;
    ctx.globalAlpha=.82;
    ctx.fillRect(x,baseline-h,Math.max(1,step-gap),h);
    if(large){ctx.globalAlpha=.12;ctx.fillRect(x,baseline+3*dpr,Math.max(1,step-gap),h*.26);}
  }
  ctx.shadowBlur=0;ctx.globalAlpha=1;
  ctx.strokeStyle="rgba(210,250,97,"+(large?(.18+bass*.27):.19)+")";
  ctx.lineWidth=dpr;
  ctx.beginPath();ctx.moveTo(0,baseline);ctx.lineTo(width,baseline);ctx.stroke();
}

export default function TrackCollection({catalogue}:{catalogue:MusicCatalogue}) {
  // Only published, natively playable tracks belong in the public player.
  const tracks=catalogue.tracks.filter(t=>!!t.audioUrl);
  const [selected,setSelected]=useState(0);
  const [engaged,setEngaged]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [mobilePlayback,setMobilePlayback]=useState(false);
  const [position,setPosition]=useState(0);
  const [duration,setDuration]=useState(0);
  const [durations,setDurations]=useState<Record<string,number>>({});
  const [volume,setVolume]=useState(.8);
  const [lighting,setLighting]=useState(true);
  const [shuffle,setShuffle]=useState(false);
  const [repeat,setRepeat]=useState(false);
  const [immersive,setImmersive]=useState(false);
  const [inView,setInView]=useState(true);
  const [expanded,setExpanded]=useState(true);
  const [search,setSearch]=useState("");
  const [openAlbum,setOpenAlbum]=useState<string|null>(null);
  const [failed,setFailed]=useState<string[]>([]);
  const [message,setMessage]=useState("");
  const audio=useRef<HTMLAudioElement>(null);
  const host=useRef<HTMLDivElement>(null);
  const miniCanvas=useRef<HTMLCanvasElement>(null);
  const roomCanvas=useRef<HTMLCanvasElement>(null);
  const context=useRef<AudioContext|null>(null);
  const analyser=useRef<AnalyserNode|null>(null);
  const currentId=useRef<string|null>(null);
  const track=tracks[selected]??tracks[0];
  const native=!!track?.audioUrl&&!failed.includes(track.id);
  const dock=engaged&&(!inView||immersive);
  const albums=Array.from(new Set(tracks.map(t=>t.album)));
  const isReduced=useRef(false);

  function clearLights() {
    const page=document.getElementById("end-page");
    for(const name of ["bass","mid","high","drop","stage-active","stage-level","stage-hit","stage-haze","stage-drift-a","stage-drift-b","stage-wide","eq-sub","eq-low","eq-lowmid","eq-mid","eq-presence","eq-air"])page?.style.setProperty("--"+name,"0");
    if(page)page.dataset.stageActive="false";
    for(const canvas of [miniCanvas.current,roomCanvas.current])canvas?.getContext("2d")?.clearRect(0,0,canvas.width,canvas.height);
  }
  function setupAudio(){
    const el=audio.current;
    if(!el)return;
    // Check at the actual playback gesture, not just after React hydration.
    if(isMobileAudioDevice()){configureMobileAudioSession();return;}
    if(!context.current){
      try {
        const AudioCtx=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
        if(!AudioCtx)return;
        const ctx=new AudioCtx(),node=ctx.createAnalyser();
        node.fftSize=2048;node.smoothingTimeConstant=.48;
        const source=ctx.createMediaElementSource(el);
        source.connect(node);node.connect(ctx.destination);
        context.current=ctx;analyser.current=node;
      } catch { /* Native audio is still usable if analysis is unavailable. */ }
    }
    if(context.current?.state==="suspended")void context.current.resume().catch(()=>undefined);
  }
  function playElement(id:string){
    const el=audio.current;
    if(!el)return;
    const mobile=isMobileAudioDevice();
    if(mobile)configureMobileAudioSession();
    else setupAudio();
    void el.play().then(()=>{
      if(mobile&&currentId.current===id&&!el.paused){setPlaying(true);updateMobileMediaPosition(el);}
    }).catch(err=>{
      if(currentId.current===id&&err?.name!=="AbortError"){
        if(mobile)setPlaying(false);
        setMessage("Tap play again to start audio.");
      }
    });
  }
  function select(index:number, retry=false) {
    const next=tracks[index],el=audio.current;
    if(!next||!el)return;
    setSelected(index);setEngaged(true);setExpanded(true);setMessage("");
    setPlaying(false);setPosition(0);setDuration(0);clearLights();
    const mobile=isMobileAudioDevice();
    const canPlay=!!next.audioUrl&&(retry||!failed.includes(next.id));
    if(mobile){
      setMobilePlayback(true);
      configureMobileAudioSession();
      // Native playback needs no analyser or CORS-readable media data.
      el.removeAttribute("crossorigin");
      el.loop=repeat;
      try{navigator.mediaSession?.setPositionState();}catch{}
      // Keep the same element and avoid a pause/load cycle between songs.
      if(!canPlay)el.pause();
    }else el.pause();
    if(retry)setFailed(prev=>prev.filter(id=>id!==next.id));
    if(canPlay){
      currentId.current=next.id;
      if(el.getAttribute("src")!==next.audioUrl){el.src=next.audioUrl!;if(!mobile)el.load();}
      else {try{el.currentTime=0;}catch{}}
      try{el.volume=volume;}catch{}
      playElement(next.id);
    }else{
      currentId.current=null;
      el.removeAttribute("src");el.load();
      setMessage("This file could not be played. Try again.");
    }
  }
  function togglePlayback(){
    if(!track)return;
    const el=audio.current;
    if(!el)return;
    if(!engaged||currentId.current!==track.id){
      select(selected,!!track.audioUrl&&failed.includes(track.id));return;
    }
    if(!native){setExpanded(true);return;}
    if(el.paused){setMessage("");playElement(track.id);}
    else el.pause();
  }
  function listen(){
    if(!track)return;
    if(!engaged)select(selected);
    else if(!native||audio.current?.paused)togglePlayback();
    else setExpanded(true);
  }
  function nextIndex(index:number) {
    if(shuffle&&tracks.length>1)return(index+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length;
    return(index+1)%tracks.length;
  }
  function previous() {
    if(!tracks.length)return;
    if(audio.current&&native&&audio.current.currentTime>3){audio.current.currentTime=0;return;}
    select((selected+tracks.length-1)%tracks.length);
  }
  function close(){
    const el=audio.current;
    currentId.current=null;
    if(el){el.pause();el.removeAttribute("src");el.load();}
    clearMobileMediaSession();
    setPlaying(false);setEngaged(false);setImmersive(false);setPosition(0);setDuration(0);setMessage("");clearLights();
  }
  function enterSignal(){
    if(!track)return;
    if(!engaged)select(selected);
    setExpanded(true);setImmersive(true);
  }
  function onError(){
    const id=currentId.current;
    if(!id)return;
    currentId.current=null;
    setFailed(prev=>prev.includes(id)?prev:[...prev,id]);setPlaying(false);clearLights();
    setMessage("Audio is temporarily unavailable. Tap play to retry.");
  }

  useEffect(()=>{
    const mobile=isMobileAudioDevice();
    setMobilePlayback(mobile);
    if(!mobile)return;
    configureMobileAudioSession();
    const visible=()=>{if(!document.hidden){configureMobileAudioSession();updateMobileMediaPosition(audio.current);}};
    document.addEventListener("visibilitychange",visible);
    return()=>{document.removeEventListener("visibilitychange",visible);clearMobileMediaSession();};
  },[]);
  useEffect(()=>{
    if(isMobileAudioDevice()&&audio.current)audio.current.loop=repeat;
  },[repeat]);
  useEffect(()=>{
    const node=host.current;
    if(!node)return;
    const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.08});
    observer.observe(node);return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const handle=(event:Event)=>{if(native)event.preventDefault();listen();};
    window.addEventListener("end:listen",handle);
    return()=>window.removeEventListener("end:listen",handle);
  });
  useEffect(()=>{
    const query=window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>{isReduced.current=query.matches;if(query.matches)clearLights();};
    sync();query.addEventListener("change",sync);
    return()=>query.removeEventListener("change",sync);
  },[]);
  useEffect(()=>{
    const page=document.getElementById("end-page"),node=analyser.current;
    if(!page||!node||!native||!playing||!lighting){clearLights();return;}
    let frame=0,last=0,bass=0,mid=0,high=0,hit=0,baseline=0,level=0,haze=0,previousEnergy=0;
    let warmup=0,painted=false;
    let sub=0,low=0,lowmid=0,middle=0,presence=0,air=0,wide=0;
    const values=new Uint8Array(node.frequencyBinCount);
    const samples=new Float32Array(node.fftSize);
    const hzPerBin=(context.current?.sampleRate||48000)/node.fftSize;
    const clamp=(x:number)=>Math.max(0,Math.min(1,x));
    const band=(low:number,high:number)=>{
      const from=Math.max(1,Math.floor(low/hzPerBin)),to=Math.min(values.length-1,Math.ceil(high/hzPerBin));
      let sum=0;for(let i=from;i<=to;i++)sum+=values[i];
      return sum/Math.max(1,to-from+1)/255;
    };
    // Let individual fixtures catch the attack, then decay into the stage haze.
    // Every envelope still follows the playing file; the camera stays still.
    const smooth=(value:number,target:number,attack:number,release:number)=>value+(target-value)*(target>value?attack:release);
    const draw=(timestamp:number)=>{
      const el=audio.current;
      const active=!document.hidden&&!isReduced.current&&!!el&&!el.paused&&!el.ended&&el.readyState>=2&&context.current?.state==="running";
      if(!active){
        if(painted){clearLights();painted=false;}
        warmup=0;last=0;hit=0;
        bass=0;mid=0;high=0;level=0;haze=0;sub=0;low=0;lowmid=0;middle=0;presence=0;air=0;wide=0;
      }else if(timestamp-last>=32){
        last=timestamp;
        node.getByteFrequencyData(values);
        node.getFloatTimeDomainData(samples);
        let sum=0;
        for(let i=0;i<samples.length;i++)sum+=samples[i]*samples[i];
        const rms=Math.sqrt(sum/samples.length);
        const loudness=clamp((20*Math.log10(rms+1e-6)+50)/40);
        const energy=band(32,145);
        bass=smooth(bass,energy,.55,.20);
        mid=smooth(mid,band(160,1200),.40,.16);
        high=smooth(high,band(1600,7000),.45,.18);
        // Six independently lit, logarithmically spaced frequency bands. Higher
        // frequencies receive mild compensation to reflect their lower energy.
        sub=smooth(sub,clamp(band(32,85)*1.10),.48,.16);
        low=smooth(low,clamp(band(85,250)*1.08),.46,.16);
        lowmid=smooth(lowmid,clamp(band(250,700)*1.15),.42,.15);
        middle=smooth(middle,clamp(band(700,2000)*1.22),.44,.16);
        presence=smooth(presence,clamp(band(2000,5500)*1.33),.50,.18);
        air=smooth(air,clamp(band(5500,12000)*1.45),.54,.20);
        wide=smooth(wide,(sub+low+lowmid+middle+presence+air)/6,.32,.12);
        if(warmup===0){baseline=energy;previousEnergy=energy;}
        warmup++;
        baseline+=(energy-baseline)*.03;
        const transient=warmup>5?clamp(Math.max(0,bass-baseline-.03)*4.8+Math.max(0,energy-previousEnergy-.015)*3.4):0;
        previousEnergy=energy;
        hit=smooth(hit,transient,.65,.16);
        level=smooth(level,clamp(loudness*.68+wide*.32),.32,.12);
        haze=smooth(haze,clamp(level*.65+wide*.35),.12,.05);
        page.dataset.stageActive="true";
        page.style.setProperty("--stage-active","1");
        const vars={bass,mid,high,drop:hit,"stage-level":level,"stage-hit":hit,"stage-haze":haze,"stage-wide":wide,
          "eq-sub":sub,"eq-low":low,"eq-lowmid":lowmid,"eq-mid":middle,"eq-presence":presence,"eq-air":air,
          "stage-drift-a":Math.sin(el.currentTime*.22)*(0.20+haze*.80),
          "stage-drift-b":Math.sin(el.currentTime*.13+1.2)*(0.20+haze*.80)};
        for(const [key,value] of Object.entries(vars))page.style.setProperty("--"+key,value.toFixed(3));
        painted=true;
        spectrum(miniCanvas.current,values,hzPerBin,bass,false);
        if(immersive)spectrum(roomCanvas.current,values,hzPerBin,bass,true);
      }
      frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(frame);clearLights();};
  },[native,playing,lighting,immersive]);
  useEffect(()=>{
    if(!immersive)return;
    const old=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setImmersive(false);};
    window.addEventListener("keydown",key);
    return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",key);};
  },[immersive]);
  useEffect(()=>{
    if(!("mediaSession" in navigator)||typeof MediaMetadata==="undefined")return;
    const mobile=isMobileAudioDevice();
    if(!track||!native||!engaged){if(mobile)clearMobileMediaSession();return;}
    const session=navigator.mediaSession;
    session.metadata=new MediaMetadata({title:track.title,artist:"Electronic Never Dies",album:track.album,artwork:[{src:new URL(track.artwork,window.location.href).href}]});
    session.playbackState=playing?"playing":"paused";
    if(mobile)updateMobileMediaPosition(audio.current);
    const handlers: [MediaSessionAction,MediaSessionActionHandler][]=[
      ["play",()=>{if(audio.current?.paused)togglePlayback();}],["pause",()=>audio.current?.pause()],
      ["nexttrack",()=>select(nextIndex(selected))],["previoustrack",previous],
      ["seekto",details=>{if(audio.current&&details.seekTime!==undefined)audio.current.currentTime=details.seekTime;}],
      ["seekbackward",details=>{if(audio.current)audio.current.currentTime=Math.max(0,audio.current.currentTime-(details.seekOffset||10));}],
      ["seekforward",details=>{if(audio.current)audio.current.currentTime=Math.min(audio.current.duration||0,audio.current.currentTime+(details.seekOffset||10));}]
    ];
    for(const [action,handler] of handlers){try{session.setActionHandler(action,handler);}catch{}}
    // Keep mobile lock-screen controls registered across track/play-state updates.
    // The mobile lifecycle effect clears them only when leaving the player.
    if(mobile)return;
    return()=>{session.metadata=null;session.playbackState="none";for(const [action] of handlers){try{session.setActionHandler(action,null);}catch{}}};
  },[track,native,engaged,playing,selected,shuffle,repeat]);
  useEffect(()=>()=>{if(context.current)void context.current.close().catch(()=>undefined);},[]);

  function artwork(t:PlayerTrack,large=false){
    return <img src={t.artwork} alt="" width={large?92:44} height={large?92:44} loading={large?"eager":"lazy"} onError={e=>{if(!e.currentTarget.src.endsWith("/end/about.webp"))e.currentTarget.src="/end/about.webp";}}/>;
  }
  const groups=albums.map(name=>({name,items:tracks.map((song,index)=>({song,index})).filter(({song})=>song.album===name)}));
  const actualDuration=duration>0&&Number.isFinite(duration)?duration:0;
  const selectedArt=track?artwork(track,true):null;
  const showDetails=(!dock||expanded);
  const playLabel=native&&playing?"Pause":"Play";
  const toggleAlbum=(name:string)=>{
    setOpenAlbum(current=>current===name?null:name);
    setSearch("");
  };
  return <section id="tracks" className={styles.trackCollection+" "+styles.albumCollection} aria-label="The END music collection">
    <audio ref={audio} crossOrigin={mobilePlayback?undefined:"anonymous"} preload="none" onPlay={()=>{setPlaying(true);setMessage("");updateMobileMediaPosition(audio.current);}} onPause={()=>{setPlaying(false);updateMobileMediaPosition(audio.current);}}
      onTimeUpdate={()=>{setPosition(audio.current?.currentTime||0);updateMobileMediaPosition(audio.current);}}
      onLoadedMetadata={()=>{const d=audio.current?.duration||0;setDuration(d);if(currentId.current&&Number.isFinite(d)){const id=currentId.current;setDurations(prev=>({...prev,[id]:d}));}updateMobileMediaPosition(audio.current);}}
      onDurationChange={()=>{setDuration(audio.current?.duration||0);updateMobileMediaPosition(audio.current);}} onSeeked={()=>updateMobileMediaPosition(audio.current)} onRateChange={()=>updateMobileMediaPosition(audio.current)} onError={onError}
      onEnded={()=>{if(repeat&&native&&audio.current){audio.current.currentTime=0;playElement(track.id);}else if(shuffle||selected+1<tracks.length)select(nextIndex(selected));else{setPlaying(false);clearLights();}}}/>
    <div ref={host} id="end-player" className={styles.inlineHost} data-player-ready="true" data-storage={catalogue.storage} data-playback-mode={mobilePlayback?"native-mobile":"web-audio"}>
      <div className={styles.inlinePlayer+(dock?" "+styles.floatingPlayer:"")+(dock&&!expanded?" "+styles.compactPlayer:"")} aria-label="END music player">
        <div className={styles.playerMain}>
          <div className={styles.nowTrack}><div className={styles.nowArt}>{selectedArt}</div><div className={styles.nowCopy}><p className={styles.nowKicker}><span className={playing&&native?styles.liveDot:styles.offDot}/>{playing&&native?"ON AIR · CHOOSE SONG":"CHOOSE SONG"}</p><div className={styles.songPicker}>
            <select aria-label="Choose song" title="Choose song" className={styles.songSelect} value={track?String(selected):""} disabled={!track} onChange={event=>{
              const index=Number(event.currentTarget.value);
              const song=tracks[index];
              if(song&&Number.isInteger(index)&&index!==selected)select(index,failed.includes(song.id));
            }}>
              {!track&&<option value="">No songs available</option>}
              {groups.map(group=><optgroup key={group.name} label={group.name}>{group.items.map(({song,index})=><option key={song.id} value={String(index)}>{String(song.number).padStart(2,"0")} — {song.title}</option>)}</optgroup>)}
            </select>
            <ChevronDown size={15} className={styles.songChevron} aria-hidden="true"/>
          </div><small>{track?.album||"END"}{track?.genre?" / "+track.genre:""}</small></div></div>
          <div className={styles.miniVisual} aria-hidden="true"><canvas ref={miniCanvas}/><span>{mobilePlayback?"BACKGROUND AUDIO":native&&lighting?"FREQUENCY ANALYSIS":"END / SIGNAL"}</span></div>
          <div className={styles.mainTransport}>
            <button type="button" onClick={previous} disabled={!track} aria-label="Previous track" title="Previous track"><SkipBack size={21}/></button>
            <button type="button" className={styles.mainPlay} onClick={togglePlayback} disabled={!track} aria-label={playLabel} title={playLabel}>{native&&playing?<Pause size={25} fill="currentColor"/>:<Play size={25} fill="currentColor"/>}</button>
            <button type="button" onClick={()=>select(nextIndex(selected))} disabled={!track} aria-label="Next track" title="Next track"><SkipForward size={21}/></button>
          </div>
          <div className={styles.playerUtilities}>
            <button type="button" onClick={enterSignal} disabled={!track} aria-label="Enter the signal" title="Enter the signal"><Maximize2 size={18}/><span>Visualize</span></button>
            {dock&&<><button type="button" onClick={()=>setExpanded(!expanded)} aria-label={expanded?"Minimize player":"Expand player"}>{expanded?<ChevronDown size={18}/>:<ChevronUp size={18}/>}</button><button type="button" onClick={close} aria-label="Close player"><X size={18}/></button></>}
          </div>
        </div>
        {showDetails&&<div className={styles.playerOptions}>
          {native?<><div className={styles.timeBar}><span>{formatTime(position)}</span><input type="range" min={0} max={actualDuration||1} value={Math.min(position,actualDuration||1)} step={.1} disabled={!actualDuration} aria-label="Seek through track" onChange={e=>{if(audio.current){audio.current.currentTime=Number(e.target.value);setPosition(Number(e.target.value));}}}/><span>{actualDuration?formatTime(actualDuration):"−:−−"}</span></div>
            <div className={styles.playerSettings}><button type="button" aria-label="Shuffle" aria-pressed={shuffle} onClick={()=>setShuffle(!shuffle)} title="Shuffle"><Shuffle size={16}/></button><button type="button" aria-label="Repeat track" aria-pressed={repeat} onClick={()=>setRepeat(!repeat)} title="Repeat track"><Repeat size={16}/></button><label className={styles.volume}><Volume2 size={16}/><input type="range" min={0} max={1} step={.05} value={volume} aria-label="Volume" onChange={e=>{const v=Number(e.target.value);setVolume(v);try{if(audio.current)audio.current.volume=v;}catch{}}}/></label>{!mobilePlayback&&<button className={styles.reactiveToggle} type="button" aria-pressed={lighting} onClick={()=>setLighting(!lighting)}><span className={lighting?styles.liveDot:styles.offDot}/> Lights {lighting?"on":"off"}</button>}</div></>:
            <p className={styles.playerNote}>{track?"Select play to retry this audio file.":"The music library is temporarily unavailable. Please refresh to try again."}</p>}
          {message&&<p className={styles.playerNote} role="status">{message}</p>}
        </div>}

      </div>
    </div>
    {groups.length>0&&<div className={styles.compactLibrary} aria-label="Albums">
      <div className={styles.compactLibraryHead}><h2>Albums<span>.</span></h2><span>{tracks.length} tracks · {albums.length} {albums.length===1?"album":"albums"}</span></div>
      {groups.map((group,groupIndex)=>{
        const isOpen=openAlbum===group.name;
        const panelId="end-album-tracks-"+groupIndex;
        const matches=group.items.filter(({song})=>(song.title+" "+(song.genre||"")).toLowerCase().includes(search.trim().toLowerCase()));
        return <div className={styles.albumAccordion} key={group.name}>
          <h3 className={styles.albumSummaryHeading}><button type="button" className={styles.albumSummary} aria-expanded={isOpen} aria-controls={panelId} onClick={()=>toggleAlbum(group.name)}>
            <span className={styles.albumThumb}>{artwork(group.items[0].song)}</span>
            <span className={styles.albumSummaryTitle}><strong>{group.name}</strong><small>{group.items.length} {group.items.length===1?"track":"tracks"}{playing&&track?.album===group.name?" · Now playing":""}</small></span>
            <span className={styles.albumDisclosure}>{isOpen?"Hide tracks":"Show tracks"}<ChevronDown size={21}/></span>
          </button></h3>
          <div id={panelId} className={styles.albumPanel} hidden={!isOpen} aria-label={group.name+" tracklist"}>
            {isOpen&&<>
              {group.items.length>6&&<div className={styles.albumSearch}><input type="search" aria-label={"Search "+group.name+" tracks"} placeholder="Find a track..." value={search} onChange={e=>setSearch(e.target.value)}/></div>}
              <ol className={styles.trackList}>
              {matches.map(({song,index})=>{
                const active=selected===index&&engaged;
                return <li className={styles.trackItem+(active?" "+styles.trackActive:"")} key={song.id}><div className={styles.trackRow}>
                  <button type="button" className={styles.trackSelect} onClick={()=>{if(active&&native)togglePlayback();else select(index,failed.includes(song.id));}} aria-pressed={active} aria-label={(active&&native&&playing?"Pause ":"Select ")+song.title}>
                    <span className={styles.trackNumber}>{String(song.number).padStart(2,"0")}</span><span className={styles.trackArt}>{artwork(song)}<span className={styles.trackPlay} aria-hidden="true">{active&&native&&playing?<Pause size={15} fill="currentColor"/>:active?<AudioLines size={17}/>:<Play size={15} fill="currentColor"/>}</span></span>
                    <span className={styles.trackInfo}><strong>{song.title}</strong><small>{song.genre||song.album}{active?(native&&playing?" · Playing":" · Selected"):""}</small></span><span className={styles.trackDuration}>{durations[song.id]?formatTime(durations[song.id]):song.duration||"−:−−"}</span>
                  </button>
                </div></li>;
              })}
              </ol>
              {!matches.length&&<p className={styles.emptySearch}>No tracks match your search.</p>}
            </>}
          </div>
        </div>;
      })}
    </div>}
    {immersive&&track&&<div role="dialog" aria-modal="false" aria-label="Enter the signal" className={styles.signalRoom+" "+styles.visualRoom}>
      <picture><source media="(max-width:700px)" srcSet="/end/stage-mobile.webp"/><img src="/end/stage.webp" alt=""/></picture>
      <div className={styles.stageRig} aria-hidden="true">
        <div className={styles.haloBloom}/>
        <div className={styles.stageBeams}/>
        <div className={styles.eqFixtures}><span/><span/><span/><span/><span/><span/></div>
        <div className={styles.stageFog}><span/><span/></div>
        <div className={styles.stageHighlights}/>
      </div>
      <div className={styles.roomGlow} aria-hidden="true"/>
      <div className={styles.roomHeader}><span>END / ENTER THE SIGNAL</span><button type="button" onClick={()=>setImmersive(false)} aria-label="Exit immersive listening room"><Minimize2 size={23}/></button></div>
      <div className={styles.visualBrand}><span>END<span>.</span></span><p>{track.title}</p><small>{track.album}</small></div><canvas ref={roomCanvas} className={styles.roomSpectrum} aria-hidden="true"/>
      <div className={styles.visualStatus}>{native?(mobilePlayback?"MOBILE LISTENING · BACKGROUND AUDIO":lighting?"LIVE FREQUENCY ANALYSIS":"STAGE LIGHTS OFF"):"AUDIO TEMPORARILY UNAVAILABLE"}</div>
    </div>}
  </section>;
}
