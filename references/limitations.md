# Known limitations and gaps

Be honest with the user about these. Do not promise what the pipeline cannot do yet.

## Visual quality vs real Roblox videos
- **Hair** is procedural and good at video size, but still simpler than hand-made UGC hair
  (no hand-painted strand textures, slick styles can look like a wig, locs have flat tops).
- **Clothes** are flat colors with a few simple patterns. No shirt/pants template textures (folds, pockets,
  prints) and no layered clothing yet.
- **Hats** do not hide the hair under them (hair pokes through).
- **Faces** are 11 drawn expressions; mouth movement is a flap while the line plays, not lip sync.
- **Animation** is posed per segment plus a walk cycle. No run/jump/sit library, no physics, no ragdoll.

## Engineering
- `library/engine/story_head.js` is one large file that grew story by story. It contains the shared helpers
  but also rooms and props from earlier stories (house, school, elevator, tower, bus). It works, but adding
  a new place means writing three.js code by hand in `init.js`. A modular set API is the biggest missing piece.
- Geometry lives in two places: Blender (characters, simple sets) and three.js (most rooms and props).
- Frames are rendered twice (once with in-scene titles, once clean for Remotion), which doubles render time.
- QA is manual (look at stills). There is no automatic "camera inside mesh" or "face hidden" detection.
- Tested on Windows 11 only. Paths were made portable, but Linux/macOS are untested.
- No automated tests or CI.

## Speed (CPU only, no GPU)
- 66 s video: ~4 min three.js frames + ~10 min Remotion pass + voices. Chatterbox: 2–4 min per line.

## Audio
- Music is synthesized in code: safe for copyright but simple and similar between videos.
- English narration only (Kokoro has other languages, not wired up).

## Content
- The story formula is based on a small sample of very successful videos. It is a starting point, not a
  guarantee. Results of the current style were not yet measured when this was written.

## Ideas for the next version
1. Set modules: `library/sets/<name>.js` exporting `build(api)` + named camera anchors, instead of the
   monolithic head.
2. Auto-QA: raycast from the camera to each visible face; flag frames where the camera is inside a mesh or
   the speaker's face is occluded or off-frame.
3. Shirt/pants template textures in the Roblox 585x559 layout so users can paint their own clothes.
4. Hat-aware hair: trim locks above the hat brim.
5. Lip sync from Kokoro phoneme timings (visemes on the face texture).
6. One render pass: draw titles only in Remotion.
7. A tiny smoke-test story and a CI job that builds it on Linux.
- `story_head.js` builds phones for `cr1`, `cr3`, `cr4`, `cr5`, `cr6`, `cr7` and `bro` when the scene starts, so it
  stops with "missing <id>_shR" if one of them is not in `characters`. Either list them, or start `init` with a
  tolerant `N` as `stories/colors/upd.js` does:
  `if(!S){init({...api,N:id=>{try{return api.N(id)}catch(e){return new api.THREE.Group()}}})}`.
