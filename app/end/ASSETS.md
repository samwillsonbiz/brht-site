# END Music — publishing workflow

The live END site reads the dedicated public Vercel Blob store named end-music, connected to brht-site. The server uses the storage credential injected by Vercel. Never expose that credential in browser code, GitHub or chat.

Upload artist-owned, authorized finished MP3 exports in the authenticated Vercel dashboard: brht team → Storage → end-music → Browser → Upload. Use filenames such as:

- Album One - 01 - Skyline Dreamer.mp3
- Album One - 02 - Not Too Late.mp3
- Album Two - 01 - New Song.mp3

Optional cover: Album One - Cover.webp (JPEG or PNG also works). An album title and track number define a slot; if duplicates exist, the most recently uploaded file wins. Keep exact filenames and avoid random suffixes. For replacements, delete the old blob and upload the revised file (or use a fresh filename if the old URL is cached). Only upload public releases: anyone with a public blob URL can stream/download it. Album One, Album Two, numeric album names, and other names are sorted naturally; tracks are sorted numerically. The catalogue uses a 60-second data cache and refreshes without redeploying. Before any uploads, the existing Suno playlist is shown. After uploads, published albums become the native player queue; the original Suno archive remains linked.

Native playback uses the HTML audio element, same-page persistent controls, seek, next, shuffle, repeat, mobile media session, and real Web Audio analysis. Actual audio data drives the spectrum and restrained stage lighting; no simulated sync for Suno embeds. Suno playback requires interacting with its embedded player. Respect reduced motion. If the source fails, use an available Suno link rather than guessing a restricted CDN endpoint.

All four required website image assets are committed. The new About artwork is generated visual concept imagery, not documentary photography. The site's first-person history reflects the artist's supplied copy.
