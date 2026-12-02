import {ULTIMATE_COMPONENTS} from './ultimate-presentation.js';
export const LAST_STAND_ART=Object.freeze({});
export function lastStandArt(p,base){return base;}
export function lastStandStatus(p){return p.ultimate?ULTIMATE_COMPONENTS[p.hero].use:p.pendingLastStand?'ULTIMATE · after this card':'ULTIMATE AT 5 HP';}
export function lastStandTransitions(previous,players){return players.flatMap((p,i)=>p.ultimate&&previous?.[i]===false?[i]:[]);}
