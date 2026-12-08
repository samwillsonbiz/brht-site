// Shared, serializable player model. No storage credentials in the browser.
import { tracks as sunoTracks } from "./tracks";

export type PlayerTrack = {
  id: string; title: string; album: string; number: number;
  genre?: string; duration?: string; audioUrl?: string; artwork: string;
  sunoId?: string;
};
export type MusicCatalogue = { tracks: PlayerTrack[]; uploadedCount: number; source: "blob" | "suno"; storage: "ready" | "empty" | "unavailable" };
export type PublicFile = { pathname: string; url: string; uploadedAt: Date | string; size: number };

const ordinalWords = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
const normalize = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/\s*\(remastered\)\s*$/i,"").replace(/[^a-z0-9]/g,"");
const albumKey = (s: string) => s.trim().toLowerCase().replace(/\s+/g," ");
const natural = new Intl.Collator("en", { numeric:true, sensitivity:"base" });
function albumOrder(name: string) {
  const label = name.trim().toLowerCase().match(/^album\s+(.+)$/)?.[1];
  if (!label) return Number.MAX_SAFE_INTEGER;
  if (/^\d+$/.test(label)) return Number(label);
  const word = ordinalWords.indexOf(label);
  return word < 0 ? Number.MAX_SAFE_INTEGER : word;
}
export function safePublicURL(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com") && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}
export function parseFilename(pathname: string) {
  const filename = pathname.split("/").pop() || "";
  const match = /^(.+?)\s+-\s+(\d{1,3})\s+-\s+(.+?)\.mp3$/i.exec(filename);
  if (!match) return null;
  const album = match[1].trim(), number = Number(match[2]), title = match[3].trim();
  if (!album || !title || number < 1 || album.length > 160 || title.length > 200) return null;
  return { album, number, title };
}
export function fallbackTracks(localIds: string[] = []): PlayerTrack[] {
  return sunoTracks.map((t,i) => ({
    id:t.id, title:t.title, album:"The END Collection", number:i+1, genre:t.genre,
    duration:t.duration, artwork:"https://cdn2.suno.ai/image_large_"+t.id+".jpeg",
    sunoId:t.id, ...(localIds.includes(t.id)?{audioUrl:"/end/audio/"+t.id+".mp3"}:{})
  }));
}
export function buildAlbumCatalogue(files: PublicFile[]): PlayerTrack[] {
  const covers = new Map<string,{url:string;date:number}>();
  const slots = new Map<string,{track:PlayerTrack;date:number}>();
  for (const file of files) {
    const url = safePublicURL(file.url);
    if (!url || file.size < 1) continue;
    const filename = file.pathname.split("/").pop() || "";
    const m = /^(.+?)\s+-\s+cover\.(?:jpe?g|png|webp)$/i.exec(filename);
    if (!m) continue;
    const key=albumKey(m[1]), date=Date.parse(String(file.uploadedAt)) || 0;
    if (!covers.has(key) || date>=covers.get(key)!.date) covers.set(key,{url,date});
  }
  for (const file of files) {
    const parts = parseFilename(file.pathname);
    const url = safePublicURL(file.url);
    if (!parts || !url || file.size < 1) continue;
    const key=albumKey(parts.album)+":"+parts.number;
    const date=Date.parse(String(file.uploadedAt)) || 0;
    if (slots.has(key) && slots.get(key)!.date>date) continue;
    // Only match unambiguous artwork / Suno links. Never assume two versions of a song are identical.
    const matches = sunoTracks.filter(t=>normalize(t.title)===normalize(parts.title));
    const match=matches.length===1?matches[0]:undefined;
    const artwork=covers.get(albumKey(parts.album))?.url ?? (match ? "https://cdn2.suno.ai/image_large_"+match.id+".jpeg" : "/end/about.webp");
    slots.set(key,{date,track:{id:"upload:"+key,...parts,audioUrl:url,artwork,...(match?{genre:match.genre,sunoId:match.id}:{})}});
  }
  return [...slots.values()].map(x=>x.track).sort((a,b)=>albumOrder(a.album)-albumOrder(b.album) || natural.compare(a.album,b.album) || a.number-b.number || natural.compare(a.title,b.title));
}
