# Rest of the Owl party page

The public assets live under `public/restoftheowl`. The existing route serves the standalone HTML and rewrites its relative links. Keep the playtest routes and email queue independent of this page.

## Character viewer

The ten GLBs include the game rigs, embedded textures and a baked motion cycle. The static renders work without WebGL. The optional viewer loads on the first Live 3D click. To rebuild it, copy `viewer.mjs` into an empty working directory and run the following there.

```sh
npm install --no-save three@0.180.0 esbuild@0.28.2
npx --no-install esbuild viewer.mjs --bundle --minify --format=esm --outfile=viewer.js
```

Copy the generated file to `public/restoftheowl/viewer.js`. Keep the Three.js licence alongside it.

## Gameplay

`party.js` has the full event list. Each event's number maps to its Godot clip and poster in `party/`. Keep those IDs stable. They also identify the three shorter web adaptations in `arcade.js` (Paintquake 7, Disco UFO 8 and Thin Ice 5). These use local Canvas graphics and input. Custom drawings are temporary 2D stickers. They never leave the browser. The private 3D generation service is separate.

Check keyboard and touch movement, both players, all three rounds, pause, replay, and the sign-up link. Verify the trailer with sound and captions, the muted gameplay reel, reduced motion and the ten sketch comparisons. Use `node --test tests/owl-confirmations.test.mjs` for offline registration and worker checks.
