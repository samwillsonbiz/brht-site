// Cosmetic choreography only. The engine remains the sole authority on outcomes.
export const HERO_MOTION=Object.freeze({});
const cache=new Map();
export function animationAsset(hero,lastStand=false){return `assets/animation/${hero}${lastStand&&hero!=='RAV'?'-last':''}.webp`;}
export function preloadHeroAnimations(players=[]){
 return Promise.all(players.flatMap(p=>[false,true].map(last=>{
  if(!HERO_MOTION[p.hero])return Promise.resolve(null);
  const url=animationAsset(p.hero,last);if(cache.has(url))return cache.get(url).ready;
  const image=new Image(),entry={image,loaded:false};
  entry.ready=new Promise(resolve=>{image.onload=()=>{entry.loaded=true;resolve(image);};image.onerror=()=>resolve(null);});
  cache.set(url,entry);image.src=new URL(url,import.meta.url).href;return entry.ready;
 })));
}
// The four core Heroes have their own physical timing, rather than copying another Hero.
export const CORE_MOTION=Object.freeze({PIR:{duration:790,release:320,travel:0,reach:72,back:10,lift:0,size:1.15,color:'#edb474',style:'slash'},NIN:{duration:640,release:190,travel:0,reach:72,back:5,lift:2,size:1.12,color:'#c4b2ef',style:'slash'},BRU:{duration:1020,release:410,travel:0,reach:76,back:18,lift:0,size:1.38,color:'#ffd88c',style:'quake'},MAG:{duration:1010,release:390,travel:190,reach:12,back:5,lift:9,size:1.16,color:'#96d6f2',style:'arcane'}});
export function choreography(hero,style,action=''){
 const p=CORE_MOTION[hero]||HERO_MOTION[hero]||CORE_MOTION.BRU;
 const travel=['arrow','volley','stone','arcane','javelin','blood','disc','sand'].includes(style)?(p.travel||170):style==='current'?240:style==='quake'?180:0;
 const hold=action==='aimed-arrow'?120:action==='fortress-punch'?90:0;
 return {...p,travel,release:p.release+hold,impact:p.release+hold+travel,duration:Math.max(p.duration,p.release+hold+travel+280)};
}

export function playHeroPose(actor,hero,lastStand,dir,profile,distance){
 const entry=cache.get(animationAsset(hero,lastStand));
 if(!entry?.loaded)return false; // Keep existing artwork visible if downloading fails.
 const idle=actor.querySelector(':scope > img');if(!idle)return false;
 const canvas=document.createElement('canvas');canvas.className='hero-pose';canvas.setAttribute('aria-hidden','true');
 canvas.width=640;canvas.height=640;
 const size=actor.getBoundingClientRect().height*profile.size;
 Object.assign(canvas.style,{position:'absolute',width:size+'px',height:size+'px',left:'50%',bottom:'0',transform:`translateX(-50%) scaleX(${dir})`,pointerEvents:'none',zIndex:'2'});
 const ctx=canvas.getContext('2d');if(!ctx)return false;
 const img=entry.image,w=img.naturalWidth/2,h=img.naturalHeight/2;
 const frame=n=>{ctx.clearRect(0,0,640,640);ctx.drawImage(img,(n%2)*w,Math.floor(n/2)*h,w,h,0,0,640,640);canvas.dataset.pose=String(n);};
 frame(0);actor.append(canvas);const visibility=idle.style.visibility;idle.style.visibility='hidden';
 const timers=profile.beats.slice(1).map((at,i)=>setTimeout(()=>frame(i+1),at));
 const reach=Math.min(Math.abs(distance)*.38,profile.travel?16:profile.reach),hit=profile.release/profile.duration;
 const motion=canvas.animate([
  {translate:'0 0'},
  {translate:`${-dir*profile.back}px 3px`,offset:Math.max(.06,hit-.17)},
  {translate:`${dir*reach}px ${-profile.lift}px`,offset:hit},
  {translate:`${dir*reach}px ${-profile.lift}px`,offset:Math.min(.8,hit+.12)},
  {translate:'0 0'}
 ],{duration:profile.duration,easing:'cubic-bezier(.2,.7,.3,1)'});
 const cleanup=()=>{timers.forEach(clearTimeout);canvas.remove();idle.style.visibility=visibility;};
 motion.finished.then(cleanup,cleanup);return true;
}
