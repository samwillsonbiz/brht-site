# END artwork and native audio

The route automatically detects these optional committed assets at build time.

- `public/end/stage.webp`: the approved wide festival stage image (no baked-in text). When missing, the original signal artwork remains visible.
- `public/end/audio/<Suno song UUID>.mp3`: artist-owned, properly licensed MP3 exports. The UUID for each song is in `app/end/tracks.ts`. When an export is present, the track uses native playback, seek, automatic next-track playback and measured bass/mid-frequency lighting. Otherwise it uses the Suno embedded player, with a persistent selectable dock. No private Suno endpoints are used.
- Rebuild after adding files. Native audio exports must be made from the owner's authorized Suno downloads; do not guess private CDN URLs or use captured credentials.
- Stage lighting is driven by Web Audio only and respects the user's reduced-motion preference. It deliberately does not simulate beat detection for cross-origin Suno embeds.
