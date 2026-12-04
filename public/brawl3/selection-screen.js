// Setup presentation only. Decks, rules, saves and online seats stay authoritative in app.js.
import {artLayout} from './card-presentation.js';

const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SETUP_STEPS=['loadout','deck','fury','loot'];
const personalities={
 PIR:{short:'Mara',style:'Flexible',line:'A dirty trick for every situation.',tags:['Mid-range','Adaptable','Pirate']},
 NIN:{short:'Kira',style:'Fast',line:'Be somewhere else before they hit back.',tags:['Mobile','Precise','Ninja']},
 BRU:{short:'Bram',style:'Powerful',line:'Get close. Stand firm. Hit like a boulder.',tags:['Close-range','Resilient','Brute']},
 MAG:{short:'Hexley',style:'Tricky',line:'A little magic. A very unfair advantage.',tags:['Ranged','Control','Mage']},
};
const short=id=>personalities[id].short;
const heroArt=h=>'assets/'+h.slug+'.webp';
export function setupProgress(data,h,deck,fury,loot){
 return [true,deck.length===20&&h.basics.every(id=>deck.includes(id))&&deck.filter(id=>h.specials.includes(id)).length===5&&new Set(deck).size===20,h.furies.includes(fury),loot.length===6&&new Set(loot).size===6&&loot.every(id=>h.lootPool.includes(id))];
}
export function selectionRole(c){
 if(c.kind==='Loot')return c.side==='attacker'?'Your attack':c.side==='defender'?'Defending':'Either turn';
 const ops=c.ops||[],hit=ops.find(o=>o.op==='hit');
 if(ops.some(o=>o.op==='push'))return 'Push';
 if(ops.some(o=>o.op==='pull'))return 'Control';
 if(ops.some(o=>o.op==='move'))return 'Movement';
 if(ops.some(o=>o.op==='heal'))return 'Recovery';
 if(hit?.max>1)return 'Range';
 return 'Damage';
}
function illustration(c){const a=artLayout(c);return `<span class="ff-card-art" aria-hidden="true"><span class="ff-art-cell" style="background-image:url('${escape(c.art)}');background-size:${a.cols*100}% ${a.rows*100}%;background-position:${a.x}% ${a.y}%;aspect-ratio:${a.ratio}"></span></span>`;}
function choice(c,chosen,type,full){const attribute=type==='deck'?'data-setup-special':type==='loot'?'data-loot-pick':'data-fury';return `<article class="ff-choice ${chosen?'is-chosen':''}"><button class="ff-pick" ${attribute}="${escape(c.id)}" aria-pressed="${chosen}" aria-label="${chosen?'Selected: ':'Choose '}${escape(c.name)}" ${full&&!chosen?'disabled':''}>${illustration(c)}<span class="ff-pick-mark" aria-hidden="true">${chosen?'✓':'+'}</span><span class="ff-card-caption"><b>${escape(c.name)}</b><span class="ff-role">${escape(selectionRole(c))}</span></span></button><button class="ff-read" data-inspect="${escape(c.id)}" aria-label="Read ${escape(c.name)}">Read card</button></article>`;}
function counter(n,total){return `<div class="ff-counter" role="status" aria-live="polite" aria-atomic="true"><b>${n}<span> / ${total}</span></b><span>chosen</span></div>`;}
function slots(ids,total,lookup){return `<div class="ff-slots" aria-label="Chosen Specials">${Array.from({length:total},(_,i)=>ids[i]?`<button class="ff-slot filled" data-setup-special="${escape(ids[i])}" aria-label="Remove ${escape(lookup(ids[i]).name)}">${illustration(lookup(ids[i]))}<span aria-hidden="true">✓</span></button>`:`<span class="ff-slot empty" aria-label="Empty Special slot ${i+1}"></span>`).join('')}</div>`;}
export function selectionScreen({data,heroId,deck,fury,loot,step='loadout',page=0,mode,canOnline,editor,ids,ready,busy,joining,saved}){
 const h=data.heroes.find(h=>h.id===heroId),person=personalities[h.id],lookup=id=>data.cards.find(c=>c.id===id),index=SETUP_STEPS.indexOf(step),progress=setupProgress(data,h,deck,fury,loot),specials=deck.filter(id=>h.specials.includes(id));
 const names=['Hero','Specials','Fury','Loot'];
 const header=`<header class="ff-header"><div class="ff-brand"><img src="assets/selection/brand.webp" alt="Fable Fury Studios"><strong>Brawl</strong></div><nav class="ff-steps" aria-label="Build your fighter">${SETUP_STEPS.map((s,i)=>`<button data-setup-step="${s}" ${i===index?'aria-current="step"':''}><span class="ff-step-number ${i<index&&progress[i]?'complete':''}">${i<index&&progress[i]?'✓':i+1}</span><span>${names[i]}</span></button>`).join('')}</nav><button class="ff-help" data-action="tutorial" aria-label="How to play">?</button></header>`;
 const context=`<div class="ff-context"><div class="ff-mode" role="group" aria-label="Game mode">${['solo','hotseat',...(canOnline?['online']:[])].map(m=>`<button data-mode="${m}" aria-pressed="${mode===m}">${m==='solo'?'Solo':m==='hotseat'?'Local duel':'Online duel'}</button>`).join('')}</div><div class="ff-seats" role="group" aria-label="Fighter being edited">${(mode==='online'?[0]:[0,1]).map(i=>`<button data-editor="${i}" aria-pressed="${editor===i}"><span>${i===0?'Your fighter':mode==='solo'?'CPU rival':'Player 2'}</span><b>${short(ids[i])}</b></button>`).join('')}</div></div>`;
 let body='',footer='';
 if(index===0){body=`<div class="ff-hero-layout"><div class="ff-hero-stage"><img class="ff-fighter" src="${heroArt(h)}" alt="${escape(h.name)}"><span class="ff-stage-shadow"></span></div><div class="ff-hero-options"><div class="ff-heading"><p class="ff-eyebrow">${editor===0?'YOUR FIGHTER':mode==='solo'?'CPU RIVAL':'PLAYER 2'}</p><h1 tabindex="-1">Who's your fighter?</h1><p>Pick a personality. Find your playstyle.</p></div><div class="ff-roster" aria-label="Hero roster">${data.heroes.map(x=>`<button data-hero="${x.id}" aria-pressed="${h.id===x.id}" class="${h.id===x.id?'is-chosen':''}" aria-label="Choose ${escape(x.name)}"><span class="ff-roster-art"><img src="${heroArt(x)}" alt=""></span>${h.id===x.id?'<span class="ff-pick-mark" aria-hidden="true">✓</span>':''}<b>${short(x.id)}</b><small>${personalities[x.id].style}</small></button>`).join('')}</div><section class="ff-identity"><h2>${escape(h.name)}</h2><p>${person.line}</p><div class="ff-tags">${person.tags.map(t=>`<span>${t}</span>`).join('')}</div><button class="ff-ability-link" data-guide="${h.id}">${escape(h.trait)} · Read hero abilities</button></section></div></div>`;
 footer=`<div class="ff-footer-secondary"><button class="ff-secondary" data-setup-surprise><span aria-hidden="true">✦</span> Surprise me</button>${saved&&mode!=='online'?'<button class="ff-text-button" data-action="resume">Resume fight</button>':''}</div><button class="ff-primary" data-setup-step="deck">Choose ${person.short} <span aria-hidden="true">→</span></button>`;
 }else{
 const title=index===1?'Pick your 5 Specials':index===2?'Choose your comeback':'Stock the shared market';
 const subtitle=index===1?'15 Basic cards included. Add 5 cards to make it yours.':index===2?'Pick 1 Fury. It enters your hand when you survive at 10 Health or less.':'Choose 6 items. Either fighter can buy them during battle.';
 const chosen=index===1?specials:index===2?[fury]:loot,limit=index===1?5:index===2?1:6;
 body=`<div class="ff-heading ff-collection-heading"><img src="${heroArt(h)}" alt="${escape(h.name)}"><div><p class="ff-eyebrow">${person.short.toUpperCase()} · ${editor===0?'YOUR FIGHTER':mode==='solo'?'CPU RIVAL':'PLAYER 2'}</p><h1 tabindex="-1">${title}</h1><p>${subtitle}</p></div>${counter(chosen.length,limit)}</div>`;
 if(index===1){const cards=h.specials.slice(page*6,page*6+6).map(lookup);body+=`<div class="ff-specials-browser"><button class="ff-page-button" data-setup-page="${page-1}" aria-label="Previous Specials" ${page===0?'disabled':''}>‹</button><div class="ff-card-grid ff-specials-grid">${cards.map(c=>choice(c,specials.includes(c.id),'deck',specials.length>=5)).join('')}</div><div class="ff-paging"><button class="ff-page-button" data-setup-page="${page+1}" aria-label="Next Specials" ${page===1?'disabled':''}>›</button><span>${page+1} / 2</span></div></div>`;
 footer=`<button class="ff-secondary" data-setup-starter>Use starter picks</button>${slots(specials,5,lookup)}<div class="ff-next-wrap">${!progress[1]?`<span class="ff-next-hint">Choose ${Math.max(0,5-specials.length)} more</span>`:''}<button class="ff-primary" data-setup-step="fury" ${!progress[1]?'disabled':''}>Next: Fury <span aria-hidden="true">→</span></button></div>`;
 }else if(index===2){body+=`<div class="ff-card-grid ff-fury-grid">${h.furies.map(lookup).map(c=>choice(c,c.id===fury,'fury',false)).join('')}</div><p class="ff-info">ⓘ Separate from your 20-card deck. Read a card to compare its Action and Reaction.</p>`;footer=`<button class="ff-secondary" data-setup-step="deck">← Specials</button><button class="ff-primary" data-setup-step="loot" ${!progress[2]?'disabled':''}>Next: Loot <span aria-hidden="true">→</span></button>`;
 }else{body+=`<div class="ff-card-grid ff-loot-grid">${h.lootPool.map(lookup).map(c=>choice(c,loot.includes(c.id),'loot',loot.length>=6)).join('')}</div><p class="ff-info"><b>Shared market</b><span>2 Coins per item</span><span>Hold up to 2 in battle</span></p>`;
 const caption=busy?'Connecting…':mode==='online'?joining?'Join duel':'Invite rival':mode==='hotseat'&&editor===0?'Next: Player 2':'Ready to Brawl';
 footer=`<button class="ff-secondary" data-setup-step="fury">← Fury</button><div class="ff-recap" aria-label="Loadout readiness"><b>${person.short}</b>${progress.slice(1).map((v,i)=>`<span class="${v?'ready':''}">${names[i+1]} ${[specials.length+'/5',progress[2]?'1/1':'0/1',loot.length+'/6'][i]} <b>${v?'✓':'○'}</b></span>`).join('')}</div><button class="ff-primary" ${mode==='hotseat'&&editor===0?'data-setup-rival':'data-action="start"'} ${busy||!ready?'disabled':''}>${caption}${mode==='online'?' <span aria-hidden="true">→</span>':''}</button>`;
 }
 }
 return `<section class="ff-setup ff-step-${step}">${header}${context}<div class="ff-content">${body}</div><footer class="ff-footer">${footer}</footer><div class="ff-utility"><button data-action="tutorial">How to play</button><button data-setup-audio>Audio settings</button>${joining?'<span>Private invitation ready</span>':''}</div></section>`;
}
