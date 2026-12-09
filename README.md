# roblox-style-story-shorts

An [Agent Skill](https://agentskills.io) plus a working local pipeline that turns a one-line story idea into a
finished **vertical 3D story Short in the blocky "Roblox story" style**: R6-style characters, procedural
Roblox-like hair, a kid narrator, expressive character lines, word-by-word captions, a hook title and a music bed.

> Not affiliated with or endorsed by Roblox Corporation. No Roblox assets are included or required for
> rendering; characters and hair are generated from scratch.

```
idea ─► script (formula) ─► story.json ─► voices (Kokoro / Chatterbox)
     ─► Blender: characters + hair ─► scene.glb ─► three.js frames (headless Chrome)
     ─► mix (ffmpeg) ─► Remotion: hook, captions, slams ─► final 1080x1920 mp4
```

## What you get
- `SKILL.md`: the step-by-step workflow an agent (or you) follows, with QA gates.
- `references/`: story formula, camera rules, hair/character guide, captions, audio, QA checklist,
  publishing pack, platform policies, known limitations.
- `scripts/workspace/`: the pipeline itself and one complete example story (`stories/lunch`).

## Quick start
See [`references/setup.md`](references/setup.md). In short: Blender + Node + ffmpeg + Chrome, `npm i` three.js and
Remotion, a Kokoro venv, then:
```
python library/make_video.py lunch --voice-only
python library/assemble_story.py lunch
node library/render.mjs lunch still 2,9,18,30
python tools/run_story.py lunch
```

## Strengths
- **Free and local.** Open models (Kokoro Apache-2.0, Chatterbox MIT), Blender, three.js. No paid API, no upload of your scripts.
- **One command per video**, cached voices, reproducible scenes (seeded randomness).
- **Original assets.** Bodies and 25 hair styles are generated (male, female, textured hair such as afro, locs,
  cornrows, and fantasy styles with horns/elf ears). No catalog items copied.
- **Built-in craft knowledge.** A story formula drawn from high-performing videos, camera rules for 9:16,
  and a QA checklist from many broken renders.
- **Safe audio.** Generated music bed and CC0 effects with credits.
- **Policy-aware.** Notes on AI labels, made-for-kids, reused-content rules and Roblox asset rules.

## Weaknesses and gaps
Full list in [`references/limitations.md`](references/limitations.md). The main ones:
- Visuals are close to, but not equal to, real Roblox: simple clothes, hats don't hide hair, no lip sync.
- The scene engine (`story_head.js`) is one large file that grew story by story; new places are hand-written three.js.
- Manual visual QA; no automatic detection of bad camera positions.
- CPU-only and slow (~15 min for a 66 s video; Chatterbox 2–4 min per line).
- Tested on Windows only; English only.

## Roadmap
Modular sets with camera anchors · automatic QA by raycasting · shirt/pants template textures ·
hat-aware hair · viseme lip sync · single render pass · Linux CI smoke test. Contributions welcome.

## Licenses
Code: MIT (this repo). Third-party tools keep their own licenses: Blender (GPL), three.js (MIT),
Kokoro (Apache-2.0), Chatterbox (MIT, watermarked audio), Remotion (custom license, paid for larger companies).
