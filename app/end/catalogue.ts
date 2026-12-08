import { list } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { tracks } from "./tracks";
import { buildAlbumCatalogue, fallbackTracks, type MusicCatalogue, type PublicFile } from "./catalogue-model";

// The dedicated END Music store is attached via the server-only Vercel credential.
// One cached listing is shared across requests; upload or delete files from the
// authenticated Vercel dashboard. No public upload API or browser write token.
const readPublishedAlbums = unstable_cache(async () => {
  const files: PublicFile[] = [];
  let cursor: string | undefined;
  for(let page=0;page<100;page++){
    const result=await list({limit:1000,cursor,abortSignal:AbortSignal.timeout(9000)});
    files.push(...result.blobs);
    if(!result.hasMore || !result.cursor) break;
    cursor=result.cursor;
  }
  return buildAlbumCatalogue(files);
}, ["end-published-albums-v1"], {revalidate:60,tags:["end-published-albums"]});

export async function getEndCatalogue(): Promise<MusicCatalogue> {
  const localIds=tracks.filter(t=>existsSync(join(process.cwd(),"public","end","audio",t.id+".mp3"))).map(t=>t.id);
  const fallback=fallbackTracks(localIds);
  if (!process.env.BLOB_READ_WRITE_TOKEN) return {tracks:fallback,uploadedCount:0,source:"suno",storage:"unavailable"};
  try {
    const published=await readPublishedAlbums();
    return published.length ? {tracks:published,uploadedCount:published.length,source:"blob",storage:"ready"} : {tracks:fallback,uploadedCount:0,source:"suno",storage:"empty"};
  } catch {
    // Preserve the original collection during a temporary storage outage.
    console.warn("[END] Music storage listing unavailable; using existing catalogue.");
    return {tracks:fallback,uploadedCount:0,source:"suno",storage:"unavailable"};
  }
}
