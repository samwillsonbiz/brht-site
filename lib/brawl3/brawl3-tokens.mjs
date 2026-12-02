import {useful,hint} from './brawl3-effects.mjs';
// Four-hero adapter for Brawl2's authoritative reaction/activation queue.
export const HEROES=['PIR','NIN','BRU','MAG'];
const NAME={PIR:'Guile',NIN:'Flow',BRU:'Grit',MAG:'Arcana'};
export function init(p){p.tokens={PIR:1,NIN:1,BRU:1,MAG:2}[p.hero];p.wind=[];p.b3EarnedRound=0;p.b3FlowRound=0;p.b3FlowSpent=0;p.b3SnareRound=0;}
export function gain(g,i,n=1){const p=g.s.players[i],added=Math.max(0,Math.min(n,3-p.tokens));p.tokens+=added;if(added){g.event('tokenGained'+p.hero);g.log(`${p.name} gains ${added} ${NAME[p.hero]} · ${p.tokens}/3.`);}}
export function spaces(g,i){const s=g.s,p=s.players[i];if(p.b3SnareRound===s.round||s.snares?.some(t=>t.owner===i))return [];return Array.from({length:8},(_,k)=>k+1).filter(x=>g.legalSpace(x)&&Math.abs(x-p.pos)>=1&&Math.abs(x-p.pos)<=3&&!s.players.some(p=>p.pos===x));}
export function actions(g,i){const s=g.s,p=s.players[i];if(!p||s.phase!=='reaction'||s.turn!==i||s.prompt||!p.tokens||s.mods[i].b3Spent)return [];const own=s.active===i;let a=[];
 if(p.hero==='PIR'&&own)a=[['guile-damage','Dirty strike · 1 Guile','+2 damage. Ultimate: +3 damage and 1 Coin.'],['guile-pierce','Find the gap · 1 Guile','+2 maximum Range. Remove 1 rival Block; Ultimate removes 2.']];
 if(p.hero==='NIN'&&(p.b3FlowRound!==s.round||p.b3FlowSpent<2))a=[['flow-step','Flow step · 1 Flow','Move 1. Gain 1 Block. Ultimate: Move 2 and gain 2 Block. At most twice per round.']];
 if(p.hero==='BRU')a=own?[['grit-crush','Crush guard · 1 Grit','Remove 2 rival Block. Ultimate: remove 3 and gain 1 Block.'],...(Math.abs(p.pos-s.players[1-i].pos)>=3&&Math.abs(p.pos-s.players[1-i].pos)<=4?[['grit-grapple','Reel in · 1 Grit','Range 3–4: Pull 1. Ultimate: Pull 2.']]:[])]:[['grit-guard','Stand firm · 1 Grit','Gain 1 Block. Ultimate: gain 2.']];
 if(p.hero==='MAG')a=[...(own?[['arcana-spell','Shape spell · 1 Arcana','Minimum Range 1; +1 maximum Range. Ultimate: +2 maximum Range.']]:[['arcana-blink','Emergency blink · 1 Arcana','Move 2. Ultimate: gain 1 Block.']]),...(spaces(g,i).length?[['arcana-snare','Set Snare · 1 Arcana','Place on an empty space at Range 1–3. When crossed: deal 2 damage and gain 2 Block. Ultimate: 3 damage. One new Snare per round.']]:[])];
 return a.map(([id,label,text])=>({id,label,text,cost:1,ops:tokenOps(g,i,id)})).filter(a=>useful(g,i,a.ops)).map(a=>({...a,text:a.text+(hint(g,i,a)?' · '+hint(g,i,a):'')}));}
export function use(g,i,id){const a=actions(g,i).find(a=>a.id===id);g.need(a,'That token action is unavailable.');const s=g.s,p=s.players[i],own=s.active===i;--p.tokens;s.mods[i].b3Spent=true;g.event('tokenSpent'+p.hero);if(id==='flow-step'){if(p.b3FlowRound!==s.round){p.b3FlowRound=s.round;p.b3FlowSpent=0;}p.b3FlowSpent++;}const ops=a.ops;
 g.abilityReaction(i,a.label,ops,null,a.text);}
export function handle(g,t){const s=g.s,p=s.players[t.i];if(t.op==='b3gain'){gain(g,t.i,t.n);return true;}if(t.op==='b3steady'){s.mods[t.i].b3Resist=(s.mods[t.i].b3Resist||0)+1;return true;}if(t.op==='b3snareFlexible'){const own=s.snares?.find(x=>x.owner===t.i),fresh=spaces(g,t.i),a=fresh.length?fresh:own?Array.from({length:8},(_,k)=>k+1).filter(x=>g.legalSpace(x)&&x!==own.space&&Math.abs(x-p.pos)>=1&&Math.abs(x-p.pos)<=3&&!s.players.some(p=>p.pos===x)):[];if(a.length)g.ask(t.i,own?'b3snareMove':'b3snare',own?'Reposition your existing Snare.':'Place your Snare.',[0,...a],t);else s.queue.unshift(...(t.fallback||[]).map(o=>({...o,i:t.i})));return true;}if(t.op==='b3snare'){const a=spaces(g,t.i);if(a.length)g.ask(t.i,'b3snare','Place a visible Snare on an empty space.',t.required?a:[0,...a],t);return true;}return false;}
export function choose(g,i,q,v){if(q.kind==='b3snareMove'){if(v){g.s.snares.find(t=>t.owner===i).space=v;g.log(`${g.s.players[i].name} repositions their Snare to ${v}.`);}return true;}if(q.kind!=='b3snare')return false;if(v){(g.s.snares??=[]).push({owner:i,space:v});g.s.players[i].b3SnareRound=g.s.round;g.event('snaresPlaced');g.log(`${g.s.players[i].name} places a Snare on ${v}.`);}return true;}
export function travel(g,i,from,to){const s=g.s,p=s.players[i],dir=Math.sign(to-from);p.pos=from;while(p.pos!==to&&s.phase!=='over'){p.pos+=dir;const t=s.snares?.find(t=>t.owner!==i&&t.space===p.pos);if(t){s.snares=s.snares.filter(x=>x!==t);const owner=s.players[t.owner],n=owner.ultimate?3:2;g.log(`${p.name} triggers a Snare · ${n} damage.`);g.event('snaresTriggered');g.damage(i,n,'snare');if(s.phase!=='over')g.gainBlock(t.owner,2);}}
 const ctx=s.context;if(p.hero==='NIN'&&to!==from&&ctx?.type==='attack'&&ctx.i===i&&!ctx.b3Struck&&p.b3EarnedRound!==s.round&&s.phase!=='over'){p.b3EarnedRound=s.round;gain(g,i);}}
export function strike(g,i,inRange,dealt){const s=g.s,p=s.players[i],q=s.players[1-i];
 if(p.hero==='PIR'&&inRange&&g.def(s.mains[i]).category==='Basic'&&p.b3EarnedRound!==s.round&&s.phase!=='over'){p.b3EarnedRound=s.round;gain(g,i);}
 if(q.hero==='BRU'&&dealt>0&&q.hp>0&&q.b3EarnedRound!==s.round&&s.phase!=='over'){q.b3EarnedRound=s.round;gain(g,1-i);}}
export function cleanup(g){g.s.snares=[];g.s.players.forEach((p,i)=>{if(p.hero==='MAG')gain(g,i);});}

function tokenOps(g,i,id){const p=g.s.players[i];
 if(id==='guile-damage')return [{op:'boost',n:p.ultimate?3:2},...(p.ultimate?[{op:'coin',n:1}]:[])];
 if(id==='guile-pierce')return [{op:'reach',n:2},{op:'shred',n:p.ultimate?2:1}];
 if(id==='flow-step')return [{op:'move',n:p.ultimate?2:1},{op:'block',n:p.ultimate?2:1}];
 if(id==='grit-crush')return [{op:'shred',n:p.ultimate?3:2},...(p.ultimate?[{op:'block',n:1}]:[])];
 if(id==='grit-grapple')return [{op:'pull',n:p.ultimate?2:1}];
 if(id==='grit-guard')return [{op:'block',n:p.ultimate?2:1}];
 if(id==='arcana-spell')return [{op:'minimum',n:1},{op:'reach',n:p.ultimate?2:1}];
 if(id==='arcana-blink')return [{op:'move',n:2},...(p.ultimate?[{op:'block',n:1}]:[])];
 if(id==='arcana-snare')return [{op:'b3snare',required:true}];
 return [];}
