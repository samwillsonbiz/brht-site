import {choreography} from './hero-animation.js';
import {COLORS,reducedMotion,layer,canvas,svgNode,animate,ring,stroke,burst} from './arena-effects.js';
// Every outcome comes from the authoritative engine. These effects only illustrate it.
export function attackStyle(card,hero){const ranged=(card?.ops||[]).some(o=>o.op==='hit'&&o.max>1),name=card?.name||'';
 if(hero==='PIR')return /pistol|powder|shot|broadside|dead men/i.test(name)?'pistol':'cutlass';
 if(hero==='NIN')return /shuriken|kunai|throw|star|thousand needles|steel blossom/i.test(name)?'shuriken':'crosscut';
 if(hero==='BRU')return /debris|cobble/i.test(name)?'stone':/ground|trample|world/i.test(name)?'quake':'fist';
 if(hero==='MAG')return 'spell';return card?.presentation||'cutlass';}
export function impactOutcome(result){const hits=result?.hits||[];if(!hits.length)return null;if(hits.every(h=>h.miss))return 'miss';return hits.some(h=>h.loss>0)?'hit':'block';}
function projectile(svg,x,y,tx,ty,style,color,release,travel){const outer=svgNode('g',{transform:`translate(${x} ${y})`}),g=svgNode('g',{transform:`rotate(${Math.atan2(ty-y,tx-x)*180/Math.PI})`});outer.append(g);svg.append(outer);
 if(style==='pistol'){g.append(svgNode('path',{d:'M -90 0 L 10 0',stroke:'#fff1bd','stroke-width':3,'stroke-linecap':'round'}),svgNode('circle',{r:5,fill:'#fff8d3'}));}
 if(style==='stone')g.append(svgNode('path',{d:'M -13 -8 L 1 -14 15 -3 9 12 -6 13 -15 2 Z',fill:'#baa78b',stroke:'#292b30','stroke-width':3}));
 if(style==='shuriken'){const star=svgNode('g');star.append(svgNode('path',{d:'M 0 -22 6 -7 22 0 7 6 0 22 -6 7 -22 0 -7 -6 Z',fill:'#e5dcff',stroke:color,'stroke-width':2}),svgNode('circle',{r:4,fill:'#333149'}));g.append(star);star.style.transformOrigin='0 0';animate(star,[{rotate:'0deg'},{rotate:'400deg'}],travel,release);}
 if(style==='spell'){g.append(svgNode('ellipse',{rx:32,ry:21,fill:color,opacity:.25}),svgNode('path',{d:'M -95 0 Q -60 -24 -23 0 T 12 0 M -82 0 Q -47 24 -10 0',fill:'none',stroke:color,'stroke-width':5}),svgNode('ellipse',{rx:20,ry:12,fill:color,stroke:'#e6ffff','stroke-width':3}),svgNode('circle',{r:6,fill:'#fff8cb'}));}
 animate(outer,[{translate:'0 0',opacity:0},{opacity:1,offset:.08},{translate:`${tx-x}px ${ty-y}px`,opacity:1,offset:.85},{translate:`${tx-x}px ${ty-y}px`,opacity:0}],travel,release,'linear');
}
export function playAttack(root,state,card,sound){const outcome=impactOutcome(state.lastResult);if(!outcome||state.active===null)return;const actor=root.querySelector(`.r-fighter[data-player="${state.active}"]`),target=root.querySelector(`.r-fighter[data-player="${1-state.active}"]`);if(!actor||!target)return;
 const hero=state.players[state.active].hero,style=attackStyle(card,hero),reduced=reducedMotion(),a=actor.getBoundingClientRect(),b=target.getBoundingClientRect(),x=a.x+a.width*.5,y=a.y+a.height*.46,tx=b.x+b.width*.5,ty=b.y+b.height*.5,dir=Math.sign(tx-x)||1;
 const tier=card?.category,power=tier==='Special'?1.6:tier==='Hero'?1.2:1,profile=choreography(hero,style),release=hero==='NIN'?180:hero==='BRU'?400:hero==='MAG'?340:260,travel=['pistol','shuriken','stone','spell'].includes(style)?Math.max(140,Math.min(330,Math.abs(tx-x)*.65)):0,impact=release+travel;
 const finisher=state.phase==='over'&&state.players[1-state.active].hp<=0&&outcome==='hit';
 const fx=layer(root,hero,'attack-'+style,impact+1150);if(finisher){fx.classList.add('b3-finishing-strike');fx.dataset.impact=String(impact);}const badge=document.createElement('span');badge.className='combat-outcome '+outcome;badge.style.left=tx+'px';badge.style.top=Math.max(130,finisher?b.y-30:b.y+b.height*.16)+'px';badge.textContent=finisher?'KNOCKOUT':outcome==='miss'?'MISS':outcome==='block'?'BLOCKED':state.lastResult.hits.reduce((n,h)=>n+h.loss,0)+' DAMAGE';fx.append(badge);
 if(reduced){sound?.(outcome==='block'?'block':outcome==='hit'?'damage':'move');return {impact:0};}
 animate(badge,[{opacity:0,translate:'-50% 8px',scale:'.85'},{opacity:1,translate:'-50% -8px',scale:'1.1',offset:.18},{opacity:1,scale:'1',offset:.7},{opacity:0,translate:'-50% -40px'}],950,impact,'linear');
 const svg=canvas(fx),c=COLORS[hero],reach=travel?12:Math.min(65,Math.abs(tx-x)*.25),img=actor.querySelector(':scope > img');
 if(img)animate(img,[{translate:'0 0',rotate:'0deg',scale:'1'},{translate:`${-dir*(hero==='BRU'?18:9)}px 3px`,rotate:`${-dir*(hero==='MAG'?2:5)}deg`,scale:'.98 1.02',offset:.2},{translate:`${dir*reach}px ${hero==='NIN'?-12:-3}px`,rotate:`${dir*(hero==='BRU'?7:2)}deg`,scale:'1.04 .98',offset:.43},{translate:`${dir*reach}px -3px`,offset:.54},{translate:'0 0',rotate:'0deg',scale:'1'}],profile.duration);
 if(tier==='Special'){const banner=document.createElement('div');banner.className='b3-fury-banner';banner.textContent='FURY · '+card.name;fx.append(banner);animate(banner,[{opacity:0,translate:'-30px 0'},{opacity:1,translate:'0 0',offset:.18},{opacity:1,offset:.65},{opacity:0,translate:'30px 0'}],1050,0,'linear');}
 if(hero==='PIR'){
  if(style==='pistol'){burst(svg,x+dir*30,y,'#fff5c9',release,13);ring(svg,x+dir*30,y,18,c,release);for(let k=0;k<4;k++){const smoke=svgNode('circle',{cx:x+dir*(25+k*9),cy:y-k*7,r:9+k*3,fill:'#e7d6b8'});svg.append(smoke);animate(smoke,[{opacity:0,scale:'.4'},{opacity:.4,offset:.2},{opacity:0,translate:`${dir*30}px -32px`,scale:'1.7'}],700,release+k*25);}}
  else{stroke(svg,`M ${x+dir*12} ${y+55} Q ${(x+tx)/2} ${ty-105} ${tx+dir*45} ${ty+30}`,c,10*power,release-60);stroke(svg,`M ${tx-dir*58} ${ty+40} Q ${tx+dir*60} ${ty} ${tx+dir*15} ${ty-65}`,'#fff6df',3,release+30);}
 }else if(hero==='NIN'){
  for(let k=1;k<=3;k++){const image=actor.querySelector(':scope > img')?.cloneNode();if(!image)break;image.className='b3-afterimage';image.alt='';image.style.transform=actor.classList.contains('rival')?'scaleX(-1)':'none';Object.assign(image.style,{left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px'});fx.append(image);animate(image,[{opacity:0,translate:`${-dir*k*16}px 0`},{opacity:.26,offset:.2},{opacity:0,translate:`${dir*reach}px -12px`}],500,40*k);}
  if(style==='crosscut'){for(const [n,flip]of [[0,1],[1,-1]])stroke(svg,`M ${tx-dir*70} ${ty-flip*65} Q ${tx} ${ty} ${tx+dir*65} ${ty+flip*65}`,n?'#fff4ff':c,(n?4:8)*power,release+n*85);}
  for(let k=0;k<5;k++)stroke(svg,`M ${x-dir*60} ${y-35+k*19} L ${tx+dir*35} ${ty-35+k*19}`,c,1,release-90+k*12,250);
 }else if(hero==='BRU'){
  ring(svg,x,a.bottom-8,28,c,release-150,true);
  if(style==='quake'){const floor=a.bottom-8;for(let k=0;k<7;k++){const sx=x+(tx-x)*k/7,ex=x+(tx-x)*(k+1)/7;stroke(svg,`M ${sx} ${floor} l ${(ex-sx)*.4} -13 ${(ex-sx)*.2} 21 L ${ex} ${floor-5}`,c,5,release+k*25,650);}burst(svg,tx,b.bottom-9,c,impact,18,true);}
  else if(style==='fist'){stroke(svg,`M ${x+dir*15} ${y+20} Q ${(x+tx)/2} ${ty-30} ${tx} ${ty}`,c,18*power,release-70);ring(svg,tx,ty,28,c,release);}
 }else if(hero==='MAG'){
  for(let k=0;k<2;k++){const rune=svgNode('circle',{cx:x+dir*25,cy:y,r:29+k*12,fill:'none',stroke:k?'#fff2ba':c,'stroke-width':2,'stroke-dasharray':k?'3 10':'16 6'});svg.append(rune);rune.style.transformOrigin=`${x+dir*25}px ${y}px`;animate(rune,[{opacity:0,scale:'.3',rotate:'-80deg'},{opacity:1,scale:'1',rotate:'0deg',offset:.6},{opacity:0,scale:'1.3',rotate:'70deg'}],release+180);}
  stroke(svg,`M ${x-25} ${y-25} L ${x+25} ${y+25} M ${x+25} ${y-25} L ${x-25} ${y+25}`,'#fff8d9',2,70,release);
 }
 if(travel)projectile(svg,x,y,tx+(outcome==='miss'?dir*65:0),ty+(outcome==='miss'?-55:0),style,c,release,travel);
 fx.after(()=>{const victim=root.querySelector(`.r-fighter[data-player="${1-state.active}"]`)||target;if(finisher){fx.dataset.landed='true';burst(svg,tx,ty,'#fff3cd',0,24,hero==='BRU');ring(svg,tx,ty,48,c);const flash=svgNode('ellipse',{cx:tx,cy:ty,rx:60,ry:80,fill:c,opacity:.35});svg.append(flash);animate(flash,[{opacity:.45,scale:'.6'},{opacity:0,scale:'1.5'}],240);flash.style.transformOrigin=`${tx}px ${ty}px`;}sound?.(outcome==='miss'?'move':outcome==='block'?'block':hero==='BRU'?'heavy':'damage');if(outcome==='miss'){if(victim.isConnected)animate(victim,[{translate:'0 0'},{translate:`${dir*18}px -6px`,offset:.4},{translate:'0 0'}],350);return;}
 if(outcome==='block'){const shield=svgNode('path',{d:`M ${tx-42} ${ty-50} Q ${tx} ${ty-72} ${tx+42} ${ty-50} L ${tx+34} ${ty+15} Q ${tx} ${ty+62} ${tx-34} ${ty+15} Z`,fill:'#a1e6ff25',stroke:'#d6f6ff','stroke-width':4});svg.append(shield);shield.style.transformOrigin=`${tx}px ${ty}px`;animate(shield,[{opacity:0,scale:'.65'},{opacity:1,scale:'1.1',offset:.2},{opacity:0,scale:'1.3'}],430);burst(svg,tx,ty,'#c5f0ff',0,12);}
 else{burst(svg,tx,ty,c,0,Math.round(12*power),hero==='BRU');ring(svg,tx,ty,22,c);if(victim.isConnected)animate(victim,[{filter:'brightness(2)',translate:'0 0'},{filter:'brightness(1.2)',translate:`${dir*16}px 2px`,offset:.15},{translate:`${dir*16}px 2px`,offset:.35},{filter:'brightness(1)',translate:'0 0'}],420);if(hero==='BRU'||tier==='Special'){const arena=root.querySelector('.r-arena');if(arena)animate(arena,[{translate:'0 0'},{translate:`${4*power}px 2px`,offset:.2},{translate:`${-3*power}px -1px`,offset:.4},{translate:'0 0'}],260);}}
 if(hero==='BRU')ring(svg,tx,b.bottom-8,35,c,0,true);
 },impact);
 return {impact};
}
