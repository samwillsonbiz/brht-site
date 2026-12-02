// Presentation only: printed rules and the simulation remain authoritative.
export function attackSummary(card){
 return (card.attackText||'').replace(/Hit for \d+ at Range \d+(?:[–-]\d+)?(?:, ignoring (\d+) Block|, ignoring all Block)?\.\s*/g,(whole,ignore)=>whole.includes('ignoring all')?'Ignore all Block. ':ignore?`Ignore ${ignore} Block. `:'').replace(/On hit, /g,'On hit: ').replace(/steal up to (\d+) Coin/g,'steal $1 Coin').trim();
}
export function artLayout(card){
 const cols=card.artCols||1,rows=card.artRows||1;
 return {x:cols>1?(card.artIndex%cols)/(cols-1)*100:0,y:rows>1?Math.floor(card.artIndex/cols)/(rows-1)*100:0,cols,rows,ratio:card.artRatio||(card.art?.includes('hero-atlas-')?1672/941:1)};
}
export function fanStyle(index,count){const offset=index-(count-1)/2;return `--fan-angle:${Math.max(-9,Math.min(9,offset*2.1))}deg;--fan-drop:${Math.min(24,offset*offset*2.3)}px;--fan-z:${index+1}`;}

// Concise face text. Full rules remain available in card details.
export function compactText(text,heroId){return (text||'')
 .replace(/^(Either player's attack\.|Your attack only\.|Enemy attack only\.)\s*/, '')
 .replace(/Requires rival at Range ([\d–-]+)\.\s*/g,'Range $1: ')
 .replace(/Your (?:active|current) attack gets /g,'')
 .replace(/Your (?:active|current) attack ignores /g,'Ignore ')
 .replace(/Your attack ignores /g,'Ignore ')
 .replace(/ additional Block/g,' Block')
 .replace(/\b(Move|move|Push|push|Pull|pull) up to (\d+)/g,(_,verb,n)=>verb+' '+n)
 .replace(/\b(push|pull) the rival up to (\d+)/gi,(_,verb,n)=>verb[0].toUpperCase()+verb.slice(1).toLowerCase()+' '+n)
 .replace(/Remove up to (\d+) rival Block/g,'Remove $1 rival Block')
 .replace(/Gain (\d+) of your (?:own )?Hero token/g,'Gain $1 Hero token')
 .replace(/After this strike, /g,'After the strike: ')
 .replace(/, even on a miss/g,'')
 .replace(/ Common (?:movement|defense|recovery) staple\./g,'')
 .replace(/Hero token/g,({PIR:'Guile',NIN:'Flow',BRU:'Grit',MAG:'Arcana'})[heroId]||'Hero token')
 .trim();}
const LOOT_COPY={
 'PIR-L09':'Return 1 Basic Reaction played this attack from discard to hand.',
 'NIN-L05':'Ignore 1 Block. After the attack: Move 1.',
 'NIN-L09':'Repeat your most recent Basic/Special Reaction Move this attack (max 2). Scry 1.',
 'NIN-L10':'+1 damage, or +2 if you crossed the rival this attack.',
 'NIN-L11':'Move 1. Gain 1 Hero token.',
 'NIN-L12':'Gain 1 Block. After the attack: Move 1.',
 'BRU-L03':'Spend 1–2 Block: +1 damage per Block spent.',
 'BRU-L10':'Range 1–2: On hit, Push 2, or add 2 to an existing Push.',
 'BRU-L11':'Gain 1 Block. After the attack: if the strike hurt you, gain 1 Hero token.',
 'MAG-L05':'Remove 1 rival Block. The rival cannot gain Block this attack.',
 'MAG-L09':'Scry 3. You may discard 1 card to draw 1.',
 'MAG-L11':'Move 1. After the attack: Move 1.',
 'MAG-L12':'Gain 2 Block. Reduce the enemy’s damage bonus by 1.'
};
export function reactionSummary(card){return LOOT_COPY[card.id]||compactText(card.reactionText,card.kind==='Loot'?null:card.heroId);}
