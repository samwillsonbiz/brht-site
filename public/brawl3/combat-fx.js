import {choreography,playHeroPose} from './hero-animation.js';
// Choreography follows public card data and resolved outcomes; it never decides combat.
export function attackStyle(card,hero){
 const p=card?.presentation||'';if(p==='ground-quake')return 'quake';if(p==='shield-throw')return 'disc';if(p==='spear-cast')return 'javelin';if(p==='sword-current'||p==='wind-reversal')return 'current';if(['blood-bolt','injection','transfusion','diagnosis','medical-dash'].includes(p))return 'blood';if(p==='sand')return 'sand';if(p==='volley')return 'volley';if(p.includes('arrow'))return 'arrow';if(p.startsWith('spear-'))return 'spear';if(p.includes('shield')||p==='fortress-punch')return 'shield';if(p.includes('hammer')||p==='drag'||p==='kick')return 'hammer';if(p.includes('cut')||p==='parry'||p==='disarm')return 'slash';
 const hits=card?.ops?.filter(o=>o.op==='hit')||[],ranged=hits.some(h=>h.max>1);
 if(/rock/i.test(card?.name||''))return 'stone';
 if(hero==='SIB')return ranged?'javelin':'spear';if(hero==='VER')return 'slash';if(hero==='MAR')return 'shield';if(ranged)return hero==='ALF'?'arrow':'arcane';
 return {SMA:'hammer',ALF:'arrow',SHE:'arcane',HEL:'shield',RAV:'slash',FRA:'palm'}[hero]||'jab';
}
export function impactOutcome(result){const hits=result?.hits||[];if(!hits.length)return null;if(hits.every(h=>h.miss))return 'miss';return hits.some(h=>h.loss>0)?'hit':'block';}
const SVG='http://www.w3.org/2000/svg';
function node(tag,attrs={}){const el=document.createElementNS(SVG,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,String(value));return el;}
export function playAttack(root,state,card,sound){
 const outcome=impactOutcome(state.lastResult);if(!outcome||state.active===null)return;
 const actor=root.querySelector(`.r-fighter[data-player="${state.active}"]`),target=root.querySelector(`.r-fighter[data-player="${1-state.active}"]`);if(!actor||!target)return;
 const hero=state.players[state.active].hero;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,style=attackStyle(card,state.players[state.active].hero),a=actor.getBoundingClientRect(),b=target.getBoundingClientRect(),ax=a.x+a.width*.5,ay=a.y+a.height*.48,bx=b.x+b.width*.5,by=b.y+b.height*.5,dir=Math.sign(bx-ax)||1;
 const overlay=document.createElement('div');overlay.className='combat-fx-layer';overlay.setAttribute('aria-hidden','true');document.body.append(overlay);
 const badge=document.createElement('span');badge.className='combat-outcome '+outcome;badge.style.left=bx+'px';badge.style.top=(b.y+b.height*.2)+'px';badge.textContent=outcome==='miss'?'MISS':outcome==='block'?'BLOCKED':state.lastResult.hits.reduce((n,h)=>n+h.loss,0)+' DAMAGE';overlay.append(badge);
 if(reduced){sound?.(outcome==='block'?'block':outcome==='hit'?'damage':'move');setTimeout(()=>overlay.remove(),1100);return;}
 const profile=choreography(hero,style,card?.presentation),impactAt=profile.impact;
 badge.style.opacity=0;badge.animate([{opacity:0,translate:'-50% 5px'},{opacity:1,translate:'-50% -7px',offset:.2},{opacity:1,offset:.75},{opacity:0,translate:'-50% -35px'}],{duration:1000,delay:impactAt,fill:'forwards'});
 const svg=node('svg',{width:innerWidth,height:innerHeight,viewBox:`0 0 ${innerWidth} ${innerHeight}`});overlay.append(svg);
 const projectile=['arrow','volley','stone','arcane','javelin','blood','disc','sand'].includes(style),reach=Math.min(Math.abs(bx-ax)*.38,projectile?18:86);
 // Anticipation and recovery are separate from facing: crossing never rotates a fighter.
 if(!playHeroPose(actor,hero,state.players[state.active].ultimate,dir,profile,bx-ax))actor.animate([{translate:'0 0',scale:'1 1'},{translate:`${-dir*12}px 3px`,scale:'.97 1.02',offset:.22},{translate:`${dir*reach}px -4px`,scale:'1.04 .98',offset:.42},{translate:`${dir*reach}px -4px`,offset:.5},{translate:'0 0',scale:'1 1'}],{duration:profile.duration,easing:'cubic-bezier(.2,.75,.3,1)'});
 const color=(style==='blood'?'#f08fa8':style==='current'?'#96efd1':null)||profile.color||{hammer:'#ffe2a0',arrow:'#f3f6bf',slash:'#d9b9ff',shield:'#b4e9f0',palm:'#ffe7b8',arcane:'#a5efdb',stone:'#ded6bb',jab:'#ffe5be'}[style];
 if(hero==='SHE'){
  const halo=node('circle',{cx:ax+dir*25,cy:ay,r:28,fill:'none',stroke:color,'stroke-width':2,'stroke-dasharray':'10 5 2 5'});svg.append(halo);halo.style.transformOrigin=`${ax+dir*25}px ${ay}px`;halo.animate([{scale:'.3',opacity:0,rotate:'-40deg'},{scale:'1',opacity:.9,rotate:'0deg',offset:.65},{scale:'1.4',opacity:0,rotate:'30deg'}],{duration:profile.release+100,fill:'both'});
 }
 if(style==='quake'){
  const y=a.bottom-12,end=outcome==='miss'?ax+dir*Math.min(Math.abs(bx-ax),root.clientWidth*.48):bx;
  for(let i=0;i<6;i++){const x=ax+(end-ax)*i/6,next=ax+(end-ax)*(i+1)/6,crack=node('path',{d:`M ${x} ${y} l ${(next-x)*.38} -12 l ${(next-x)*.18} 18 L ${next} ${y-3}`,fill:'none',stroke:'#ffe1a0','stroke-width':5,'stroke-linejoin':'round'});svg.append(crack);crack.animate([{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:650,delay:profile.release+i*35,fill:'both'});}
  actor.animate([{translate:'0 0'},{translate:'0 -12px',offset:.35},{translate:'0 6px',offset:.48},{translate:'0 0'}],{duration:profile.duration});
 }else if(style==='current'){
  const arc=node('path',{d:`M ${ax-dir*20} ${ay+40} Q ${(ax+bx)/2} ${Math.min(ay,by)-100} ${bx+dir*25} ${by}`,fill:'none',stroke:'#96efd1','stroke-width':14,'stroke-linecap':'round'});svg.append(arc);const len=arc.getTotalLength();arc.style.strokeDasharray=String(len);arc.animate([{strokeDashoffset:len,opacity:0},{opacity:.8,offset:.15},{strokeDashoffset:0,opacity:.9,offset:.7},{strokeDashoffset:-len,opacity:0}],{duration:340,delay:profile.release,fill:'both'});
 }else if(projectile){
  const group=node('g'),angle=Math.atan2(by-ay,bx-ax)*180/Math.PI;group.style.transformOrigin='0 0';group.style.transform=`translate(${ax}px,${ay}px) rotate(${angle}deg)`;svg.append(group);
  if(style==='disc'){group.append(node('ellipse',{rx:28,ry:23,fill:'#799aa9',stroke:'#e6c893','stroke-width':5}));group.append(node('circle',{r:8,fill:'#e3d3ac'}));group.animate([{rotate:'0deg'},{rotate:'720deg'}],{duration:profile.travel,delay:profile.release});}
  else if(style==='blood'){for(let n=0;n<3;n++)group.append(node('path',{d:`M ${-n*16} -6 Q ${12-n*16} 0 ${-n*16} 9 Q ${-10-n*16} 0 ${-n*16} -6`,fill:n?'#e8bfcf':'#db4774',stroke:'#fff0d8','stroke-width':1}));}
  else if(style==='sand'){for(let n=0;n<12;n++)group.append(node('circle',{cx:-n*5,cy:Math.sin(n)*14,r:2+n%3,fill:'#d9ba79'}));}
  else if(style==='javelin'){group.append(node('path',{d:'M -105 0 L 8 0 M 0 -8 L 25 0 L 0 8 Z',fill:'#e8b965',stroke:'#fff0cb','stroke-width':4}));}
  else if(style==='volley'){for(const y of [-12,0,12])group.append(node('path',{d:`M -74 ${y} L 10 ${y} M 0 ${y-5} L 14 ${y} L 0 ${y+5}`,fill:'none',stroke:color,'stroke-width':2.5,'stroke-linecap':'round'}));}
  else if(style==='arrow'){group.append(node('path',{d:'M -74 0 L 10 0 M 0 -6 L 14 0 L 0 6 M -60 0 L -73 -7 M -60 0 L -73 7',fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round'}));}
  else if(style==='stone'){group.append(node('path',{d:'M -12 -7 L 0 -13 L 13 -4 L 9 10 L -5 13 L -14 3 Z',fill:'#9e9783',stroke:'#f0e2bd','stroke-width':2}));}
  else{group.append(node('ellipse',{rx:19,ry:5,fill:color}));group.append(node('path',{d:'M -75 0 Q -30 -15 15 0 Q -30 15 -75 0',fill:color,opacity:.35}));}
  const dx=bx-ax+(outcome==='miss'?dir*65:0),dy=by-ay+(outcome==='miss'?-35:0);group.animate([{translate:'0 0',opacity:0},{opacity:1,offset:.08},{translate:`${dx}px ${dy}px`,opacity:1,offset:.85},{translate:`${dx}px ${dy}px`,opacity:0}],{duration:profile.travel,delay:profile.release,fill:'both',easing:'cubic-bezier(.4,0,1,1)'});
 }else if(style==='spear'){const thrust=node('path',{d:`M ${bx-dir*125} ${by} L ${bx+dir*12} ${by} M ${bx-dir*12} ${by-10} L ${bx+dir*18} ${by} L ${bx-dir*12} ${by+10}`,fill:'none',stroke:color,'stroke-width':7,'stroke-linecap':'round'});svg.append(thrust);thrust.animate([{opacity:0,translate:`${-dir*70}px 0`},{opacity:1,translate:'0 0',offset:.45},{opacity:0,translate:`${dir*18}px 0`}],{duration:300,delay:profile.release-100,fill:'both'});
 }else if(style==='shield'||style==='palm'){
  for(let i=0;i<2;i++){const wave=node('path',{d:`M ${bx-dir*20} ${by-55} Q ${bx+dir*55} ${by} ${bx-dir*20} ${by+55}`,fill:'none',stroke:color,'stroke-width':style==='shield'?8:4,'stroke-linecap':'round'});svg.append(wave);wave.animate([{opacity:0,translate:`${-dir*35}px 0`},{opacity:.85,offset:.25},{opacity:0,translate:`${dir*25}px 0`}],{duration:280,delay:profile.release+i*65,fill:'both'});}
 }else{
  const slash=node('path',{d:style==='hammer'?`M ${bx-dir*80} ${by-105} Q ${bx+dir*90} ${by-70} ${bx} ${by+65}`:`M ${bx-dir*85} ${by-50} Q ${bx+dir*85} ${by-70} ${bx+dir*40} ${by+50}`,fill:'none',stroke:color,'stroke-width':style==='hammer'?18:8,'stroke-linecap':'round'});svg.append(slash);const len=slash.getTotalLength();slash.style.strokeDasharray=String(len);slash.animate([{strokeDashoffset:len,opacity:0},{opacity:.9,offset:.2},{strokeDashoffset:0,opacity:.8,offset:.65},{strokeDashoffset:-len,opacity:0}],{duration:260,delay:Math.max(0,profile.release-90),fill:'forwards'});
 }
 const timer=setTimeout(()=>{
  if(!overlay.isConnected)return;
  sound?.(outcome==='miss'?'move':outcome==='block'?'block':['hammer','shield','quake'].includes(style)?'heavy':'damage');
  if(outcome==='miss'){target.animate([{translate:'0 0'},{translate:`${dir*22}px -5px`,offset:.4},{translate:'0 0'}],{duration:380});return;}
  if(outcome==='block'){
   const shield=node('path',{d:`M ${bx-40} ${by-52} Q ${bx} ${by-70} ${bx+40} ${by-52} L ${bx+34} ${by+15} Q ${bx} ${by+60} ${bx-34} ${by+15} Z`,fill:'#83daed22',stroke:'#c2f4ff','stroke-width':4});svg.append(shield);shield.animate([{opacity:0,scale:'.7'},{opacity:1,scale:'1.1',offset:.2},{opacity:0,scale:'1.25'}],{duration:430,fill:'forwards'});shield.style.transformOrigin=`${bx}px ${by}px`;
  }else{
   target.animate([{translate:'0 0',filter:'brightness(1.6)'},{translate:`${dir*18}px 0`,filter:'brightness(1.3)',offset:.15},{translate:`${dir*18}px 0`,offset:.3},{translate:'0 0',filter:'brightness(1)'}],{duration:440,easing:'ease-out'});
   if(['hammer','shield','quake'].includes(style))root.querySelector('.r-arena')?.animate([{translate:'0 0'},{translate:'3px 2px',offset:.18},{translate:'-2px -1px',offset:.4},{translate:'0 0'}],{duration:240});
  }
  for(let i=0;i<9;i++){const angle=i*Math.PI*2/9,dx=Math.cos(angle)*(28+i%3*14),dy=Math.sin(angle)*(24+i%2*14),spark=node('path',{d:`M ${bx} ${by} l ${Math.cos(angle)*12} ${Math.sin(angle)*12}`,stroke:outcome==='block'?'#c2f4ff':color,'stroke-width':2.5,'stroke-linecap':'round'});svg.append(spark);spark.animate([{translate:'0 0',opacity:1},{translate:`${dx}px ${dy}px`,opacity:0}],{duration:360,fill:'forwards'});}
  if(['hammer','palm','shield','quake'].includes(style)){const ring=node('ellipse',{cx:bx,cy:b.bottom-12,rx:20,ry:6,fill:'none',stroke:color,'stroke-width':3});svg.append(ring);ring.style.transformOrigin=`${bx}px ${b.bottom-12}px`;ring.animate([{scale:'1',opacity:.8},{scale:'6 3',opacity:0}],{duration:550,fill:'forwards'});}
 },impactAt);
 setTimeout(()=>{clearTimeout(timer);overlay.remove();},Math.max(1600,impactAt+1050));
}
