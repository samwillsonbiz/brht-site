# END cinematic release

The four committed WebP assets in public/end/ are mandatory at build time. The wide and mobile views use the approved cinematic DJ concept; supporting crops use the recovered concept artwork. They are concept imagery, not a claim of past performances. Never deploy the old disc as a fallback.

For native music, put the artist-owned authorized export at public/end/audio/<Suno UUID>.mp3, using the IDs in tracks.ts, then rebuild. The build automatically identifies available exports. Without them, use the supported Suno embed and external track links, since the separate-origin embed does not expose audio samples or player state. Native playback supports seek, automatic next, shuffle, repeat, volume, metadata on supported mobile devices, and measured Web Audio lighting. No fake beat detection, restricted CDN endpoints, or embedded credentials.

The listening room uses the same persistent player, preserving playback when toggled, and honors reduced motion. Any new source artwork should be optimized, reviewed on both desktop and mobile, and committed.