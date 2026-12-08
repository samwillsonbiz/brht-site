import type { Metadata } from "next";
import { list, put } from "@vercel/blob";

const pageURL = "https://www.brht.ai/video-demos";
export const dynamic = "force-static";
export const revalidate = 3600;
export const maxDuration = 120;
export const metadata: Metadata = {
  title: { absolute: "BOSS — Video Demos | Electronic Never Dies" },
  description: "Three experimental music video cuts for BOSS.",
  alternates: { canonical: pageURL },
  robots: { index: false, follow: false },
  openGraph: { title: "BOSS — Video Demos", description: "Electronic Never Dies · Three experimental cuts", url: pageURL, type: "website", images: [{ url: "https://www.brht.ai/end/stage.webp", width: 1672, height: 941 }] },
};

const demos = [
  {
    "version": "V4",
    "title": "Reworked cinematic edit",
    "detail": "Latest assembled cut · 32 seconds · track 0:23–0:55",
    "file": "boss-v4-motion-edit.mp4",
    "source": "https://d2jqrm6oza8nb6.cloudfront.net/datasets/56071be0-1d62-4594-a91d-e7228deaeaf4.mp4?_jwt=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJrZXlIYXNoIjoiNzYyY2UwZWNjNDc5NDE0YyIsImJ1Y2tldCI6InJ1bndheS1kYXRhc2V0cyIsInN0YWdlIjoicHJvZCIsImV4cCI6MTc5Njg5MjY1Mn0.3DfHu_ZuE5sLYQu-A2cYRmOREKzqdYRqUVeTPG-LWq8"
  },
  {
    "version": "V2",
    "title": "HappyWan music video",
    "detail": "Assembled cut · 32 seconds · 1080p",
    "file": "boss-v2-happywan.mp4",
    "source": "https://d2jqrm6oza8nb6.cloudfront.net/datasets/8557f0ae-f50d-44de-8dbe-c77126ed23e5.mp4?_jwt=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJrZXlIYXNoIjoiYzU2YzBjNDYwYmI4ZmI1NSIsImJ1Y2tldCI6InJ1bndheS1kYXRhc2V0cyIsInN0YWdlIjoicHJvZCIsImV4cCI6MTc5NjkwOTM4Mn0.f1hip_8vBJH1YZHReLxvPOFLUe5JmtUyzZg4kAzAqdo"
  },
  {
    "version": "V1",
    "title": "Original Tokyo action sequence",
    "detail": "Initial cinematic concept test",
    "file": "boss-v1-tokyo.mp4",
    "source": "https://dnznrvs05pmza.cloudfront.net/seedance_2_5/cgt-20261208135721-0dioy/Create_a_30_second_cinematic_Tokyo_fight_and_chase_sequence_in_16_9__Live_action_Japanese_revenge_th.mp4?_jwt=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJrZXlIYXNoIjoiYmZhNjUzNWNjNTFiY2NiNiIsImJ1Y2tldCI6InJ1bndheS10YXNrLWFydGlmYWN0cyIsInN0YWdlIjoicHJvZCIsImV4cCI6MTc5NjkxOTc3Mn0.RIFsE5ZPk-PwVT-G3b6vN1CyyrUZMnIABQpVTpLaD_k"
  }
];
const prefix = "end/video-demos/";

// Archive only these three fixed, approved source files. The existing public
// music Blob store is reused in its own prefix. No public upload endpoint,
// user-controlled URL, or browser credential. Preview builds never write.
async function loadDemos() {
  const fallback = demos.map(demo => ({ ...demo, url: demo.source, archived: false }));
  if (!process.env.BLOB_READ_WRITE_TOKEN) return fallback;
  try {
    const existing = await list({ prefix, limit: 100, abortSignal: AbortSignal.timeout(10000) });
    return await Promise.all(demos.map(async demo => {
      const pathname = prefix + demo.file;
      const saved = existing.blobs.find(blob => blob.pathname === pathname && blob.size > 0);
      if (saved) return { ...demo, url: saved.url, archived: true };
      if (process.env.VERCEL_ENV !== "production") return { ...demo, url: demo.source, archived: false };
      try {
        const signal = AbortSignal.timeout(80000);
        const response = await fetch(demo.source, { cache: "no-store", signal });
        if (response.status !== 200 || !response.body) throw new Error("Source unavailable");
        const contentType = response.headers.get("content-type") || "";
        const size = Number(response.headers.get("content-length") || 0);
        if (!/^(video\/|application\/octet-stream)/i.test(contentType) || size > 200 * 1024 * 1024) throw new Error("Unexpected source format or size");
        const blob = await put(pathname, response.body, { access: "public", addRandomSuffix: false, allowOverwrite: false, contentType: "video/mp4", multipart: true, abortSignal: signal });
        return { ...demo, url: blob.url, archived: true };
      } catch {
        // A concurrent build may have archived the file already.
        try {
          const result = await list({ prefix: pathname, limit: 10, abortSignal: AbortSignal.timeout(5000) });
          const found = result.blobs.find(blob => blob.pathname === pathname && blob.size > 0);
          if (found) return { ...demo, url: found.url, archived: true };
        } catch { /* fall back to the original direct source */ }
        console.warn("[video-demos] Archive unavailable for " + demo.version);
        return { ...demo, url: demo.source, archived: false };
      }
    }));
  } catch {
    console.warn("[video-demos] Storage listing unavailable.");
    return fallback;
  }
}

export default async function VideoDemosPage() {
  const items = await loadDemos();
  return (
    <main style={{ colorScheme: "dark" }} className="min-h-screen bg-[#090a0d] text-white px-4 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-12 border-b border-white/15 pb-8">
          <a href="/end" className="inline-block text-sm font-bold tracking-[0.26em] text-white/65">ELECTRONIC NEVER DIES</a>
          <h1 className="mt-6 text-6xl font-bold tracking-tighter sm:text-8xl">BOSS<span className="text-white/40">.</span></h1>
          <p className="mt-3 text-xl font-medium text-white/85">Music video demos</p>
          <p className="mt-2 text-sm text-white/55">Three experimental cuts. Work in progress.</p>
        </header>
        <div className="space-y-10">
          {items.map((demo, i) => (
            <article key={demo.version} className="overflow-hidden rounded-xl border border-white/15 bg-[#121419]">
              <div className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
                <span className="rounded border border-white/25 px-2.5 py-1 text-xs font-semibold tracking-widest">{demo.version}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold">{demo.title}</h2>
                  <p className="mt-0.5 text-xs text-white/55">{demo.detail}</p>
                </div>
                {i === 0 && <span className="text-xs font-medium uppercase tracking-widest text-white/55">Latest</span>}
              </div>
              <video controls playsInline preload="none" className="block aspect-video w-full bg-black object-contain" aria-label={demo.title} src={demo.url} />
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
                <a href={demo.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline underline-offset-4">Open MP4 ↗</a>
                <span className="text-xs text-white/50">{demo.archived ? "Hosted on BRHT storage" : "Runway source · temporary link"}</span>
              </div>
            </article>
          ))}
        </div>
        <footer className="mt-12 border-t border-white/15 pt-6 text-xs tracking-widest text-white/45">END / VIDEO DEVELOPMENT</footer>
      </div>
    </main>
  );
}
