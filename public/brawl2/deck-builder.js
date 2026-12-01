// Presentation-only collection queries. Never changes card rules or saved deck format.
export function cardCapabilities(card){return {attack:!!card.attackText,reaction:!!card.reactionText};}
export function collectionCards(cards,{search='',kind='all',source='all',sort='pool'}={}){
 const term=search.trim().toLocaleLowerCase();
 const result=cards.filter(c=>{const f=cardCapabilities(c);return (!term||[c.name,c.attackText,c.reactionText].join(' ').toLocaleLowerCase().includes(term))&&(source==='all'||c.category===source)&&(kind==='all'||kind==='attack'&&f.attack||kind==='reaction'&&f.reaction||kind==='dual'&&f.attack&&f.reaction);});
 const value=c=>{const hit=c.ops.find(o=>o.op==='hit');return sort==='speed'?c.speed||0:sort==='damage'?hit?.n||0:sort==='range'?hit?.max||0:0;};
 if(sort==='name')result.sort((a,b)=>a.name.localeCompare(b.name));else if(sort!=='pool')result.sort((a,b)=>value(b)-value(a)||a.name.localeCompare(b.name));return result;
}
export function withCopies(deck,pool,id,count){
 if(!pool.includes(id)||!Number.isInteger(count)||count<0||count>2)return deck;
 const next=deck.filter(x=>x!==id);if(next.length+count>24)return deck;
 return [...next,...Array(count).fill(id)];
}
export function deckCounts(deck,lookup){return deck.reduce((out,id)=>{const c=lookup(id),f=cardCapabilities(c);out.attacks+=Number(f.attack);out.reactions+=Number(f.reaction);out.coins+=Number(f.attack&&c.category==='Basic');return out;},{attacks:0,reactions:0,coins:0});}
