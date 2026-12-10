---
name: roblox-style-story-shorts
description: Write and render vertical (9:16) Roblox-style 3D story Shorts with blocky R6-style characters, procedural Roblox-like hair, a narrator, character voices, word-by-word captions and a music bed. Pipeline is Blender (characters/sets) -> Three.js (frames) -> Kokoro/Chatterbox (voices) -> Remotion (captions/hook) -> ffmpeg. Use when the user wants a "Roblox story" short, a blocky 3D animated story video for YouTube Shorts/TikTok/Reels, or wants to extend this pipeline (new set, new hair style, new story).
license: MIT
compatibility: Needs Blender 4.2+ (tested 5.3), Node 18+, Chrome or Edge, ffmpeg, Python 3.10+ with Kokoro (and optionally Chatterbox) in tools/<name>/venv. Runs on CPU; no GPU required (slower).
---

# Roblox-style story Shorts

Turns a one-line story idea into a finished 60–110 s vertical video:
blocky R6-style characters in a 3D set, one new camera shot per narration sentence,
a kid narrator, optional expressive character lines, word-by-word captions, a hook title and a music bed.

Everything is local and open source. Nothing here uses or redistributes Roblox assets
(see `references/policies.md`). It is not affiliated with or endorsed by Roblox Corporation.

## Workspace

`scripts/workspace/` is the project template. Copy it somewhere (call that folder `ROOT`) and follow
`references/setup.md` once. After that:

```
ROOT/
  library/            the pipeline (do not edit per story)
    make_video.py       voices -> timeline -> Blender GLB -> frames -> mix -> mp4
    remotion_pass.py    clean frames + captions/hook/slams with Remotion -> final mp4
    assemble_story.py   story_head.js + init.js + upd.js -> story.js (+ node --check)
    render.mjs          frames / stills / contact sheet (headless Chrome + three.js)
    blender/            core.py (bodies, props), hair7lib.py (hair), build.py, sets/*.py
    engine/             stage.js (renderer, faces, post FX), story_head.js (shared scene + helpers)
    characters.json     cast: colors, hair style, outfit pieces
    voice.json          narrator voices    voice_refs.json  character reference voices
  remotion/           Remotion project (composition "Story")
  stories/<id>/       one folder per video: story.json, init.js, upd.js, sfx.mjs, sounds.json
  tools/              run_story.py (whole chain), hair_preview.py (hair test renders)
```

Environment variables: `STORY_ROOT` (defaults to the workspace), `BLENDER` (defaults to `blender`),
`CHROME_PATH`, `REMOTION_DIR`.

## Workflow

Make a task list with these steps; do not skip the checks.

1. **Idea and script** — follow `references/story-formula.md`. One rule sentence as the title,
   3+ funny world details, crisis, clever use of the rule, twist, punchline. 60–110 s, 230–290 wpm.
   Each sentence = one narration segment = one shot. Show the user the script before building.
2. **story.json** — copy `stories/lunch/story.json` (or `stories/colors/story.json`, a street story with colour-changing houses). Fill `title`, `set`, `characters`, `narration`
   (with `gap`, `speed`, `cb` for character lines), `emphasis`, `styles7`, and the `remotion` block.
   Field reference: `references/story-json.md`.
3. **Voices only first** — `python library/make_video.py <id> --voice-only` writes `timeline.json`
   (segment start/duration). Cameras are timed from it, so write upd.js after this.
4. **Scene** — write `stories/<id>/init.js` (props and rooms for this story, added to the shared scene)
   and `stories/<id>/upd.js` (per-segment camera, poses, faces, props).
   Rules that prevent 90% of broken frames: `references/camera-rules.md`.
   Then `python library/assemble_story.py <id>`.
5. **Check stills before rendering** — `node library/render.mjs <id> still t1,t2,...` (one time per segment,
   more for moving shots) -> `stories/<id>/sheet.png`. Look at it. Use `references/qa-checklist.md`.
   Fix and repeat until every shot passes.
6. **Render** — `python tools/run_story.py <id>` (assemble -> make_video -> remotion_pass).
   Long job: run it in the background and poll `stories/<id>/render_log.txt` for `CHAIN_DONE`.
7. **Final check** — sample ~24 frames from the final mp4, run the QA checklist again, send a small
   preview (540 px wide, crf 28) to the user.
8. **Publishing pack** — title, description, hashtags, platform settings: `references/publishing.md`.
   Never upload or publish without the user's explicit go-ahead.

## Characters and hair

- Bodies are R6 proportions (torso 2x2x1, limbs 1x2x1, ~6 units tall), faces are drawn as textures
  in three.js (shock, joy, joytalk, calm, talk, sad, cry, crytalk, blank, sadtalk, smirk).
- Hair is procedural (`library/blender/hair7lib.py`): a scalp cap + hundreds of ribbon locks projected
  onto the head, two-tone painted texture. 25 styles (incl. `wolfb`, a wolf variant): male, female, textured (afro, locs, cornrows,
  puffs, curls) and fantasy (flame, elf + ears, demon + horns, galaxy).
  Choose per story with `"styles7": {"<charId>": "<style>"}`; colors with `"haircols"`.
- Preview any style before using it:
  `blender -b --factory-startup --python tools/hair_preview.py -- <R6.gltf> <outdir> wolf twintails`.
- Details, style list, and what to avoid (floating hair, hat-like caps): `references/characters.md`.

## Captions, hook, sound

- Remotion adds: hook title over the first segments, word-by-word captions (max 3 words / 17 chars),
  center "slam" words, cut flashes, shake, light-blue color for dialogue lines (`cb` or `dlg`).
  Keep the 300 px top / 350 px bottom safe zones. See `references/remotion-captions.md`.
- Narrator: Kokoro (fast, Apache-2.0), presets in `voice.json`: `default` = `am_adam`, `mia` = `af_heart`, both
  sped up x1.2 and pitched +3 semitones after Kokoro. Character lines: Chatterbox (`cb` field; slow on CPU, 2–4 min a line).
- Music bed and effects are code in `stories/<id>/sfx.mjs`; real CC0 effects come from Openverse with
  `python library/fetch_sfx.py <id> --list` then `--force`. See `references/audio.md`.

## Running on a remote machine

When the pipeline runs on the user's computer through a remote bridge:
- After copying a file over, verify it (md5 or a marker string) before running anything; copies can lag.
- Run anything longer than ~2 minutes detached (Popen with a log file, `python -u`), then poll the log
  with short calls. Do not hold one call open for minutes.
- Chatterbox and Remotion together can run out of memory; run them one after the other.

## Helpful connectors and skills

Optional, see README "Recommended add-ons": a Blender MCP connector and a remote-device link to drive a
render machine you are not running on; Remotion's agent skills for editing `remotion/`; an ffmpeg skill;
a video-watching skill for studying reference Shorts; analytics/scheduling connectors (e.g. vidIQ,
Metricool) and a browser tool for the publishing step. Publishing always waits for the owner's approval.

## Reference files

| File | Read when |
|---|---|
| `references/setup.md` | first install |
| `references/story-formula.md` | writing the script and hook |
| `references/story-json.md` | filling story.json |
| `references/camera-rules.md` | writing upd.js / fixing broken shots |
| `references/characters.md` | cast, hair styles, outfits, accessories |
| `references/remotion-captions.md` | captions, hook, slams |
| `references/audio.md` | voices, music, sound effects |
| `references/qa-checklist.md` | before every render and before delivery |
| `references/publishing.md` | upload settings, timing, analytics |
| `references/policies.md` | AI labels, made-for-kids, copyright, Roblox assets, reused content |
| `references/limitations.md` | known gaps and what not to promise |
