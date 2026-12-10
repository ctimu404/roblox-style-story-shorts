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
- `scripts/workspace/`: the pipeline itself and two complete example stories: `stories/lunch` (cafeteria) and
  `stories/colors` ("Every house changes color when someone lies": recolourable houses, a kitchen, a flashback).

## Install the skill

One command, for any agent that supports Agent Skills (Claude Code, Cursor, Codex and others):
```
npx skills add ctimu404/roblox-style-story-shorts
```

Claude Code without npx (personal skills folder):
```
git clone https://github.com/ctimu404/roblox-style-story-shorts ~/.claude/skills/roblox-style-story-shorts
```

Claude apps (claude.ai, desktop): download
[the repo as a zip](https://github.com/ctimu404/roblox-style-story-shorts/archive/refs/heads/main.zip) and upload it
in Settings under Skills.

Update later with `npx skills update` or `git pull` in the skill folder.

## Run it: `/story-video`

This repo is also a Claude Code plugin that adds one command on top of the skill. Install it:
```
/plugin install story-shorts --marketplace ctimu404/roblox-style-story-shorts
```
(On Claude Code before 2.1.275: `/plugin marketplace add ctimu404/roblox-style-story-shorts`, then
`/plugin install story-shorts@roblox-style-story-shorts`.)

Then:
```
/story-video a kid who can only speak in rhymes on exam day     # new story from an idea
/story-video ideas                                              # pitch 3 ideas, you pick one
/story-video lunch                                              # continue or re-render an existing story
/story-video lunch --stills-only                                # stop after the stills check
/story-video <idea> --no-char-voices                            # narrator only, much faster on CPU
```
The command finds your workspace, works out where a story stopped, and runs the skill's steps with two
stops for your OK: after the script, and after the stills sheet. It never publishes anything by itself.

Installed the skill only (no plugin)? Call it by name instead, for example `/roblox-style-story-shorts`, or just ask:
*"Make a Roblox-style story short about a lunch-money mix-up"*.

## Quick start (render pipeline)
See [`references/setup.md`](references/setup.md). In short: Blender + Node + ffmpeg + Chrome, `npm i` three.js and
Remotion, a Kokoro venv, then:
```
python library/make_video.py lunch --voice-only
python library/assemble_story.py lunch
node library/render.mjs lunch still 2,9,18,30
python tools/run_story.py lunch
```

## Recommended add-ons for agents

The skill runs with the software in `references/setup.md` alone. These add-ons are what we used to let an
AI agent drive the whole process end to end. All are optional.

### Required software (on the machine that renders)
| Tool | Why |
|---|---|
| Blender 4.2+ | builds characters, hair and sets (`build.py`) |
| Node.js 18+, three.js, puppeteer-core | draws the frames in headless Chrome |
| Chrome or Edge | the renderer browser |
| ffmpeg / ffprobe | audio mix, video encode, contact sheets |
| Python 3.10+ with Kokoro (+ Chatterbox optional) | narrator and character voices |
| Remotion (in `remotion/`) | hook title, captions, slams |

### Connectors / MCP servers
| Connector | What it adds | Needed? |
|---|---|---|
| **Blender MCP** ([Blender Lab](https://lab.blender.org/mcp-server/), also listed in the [Claude connector directory](https://claude.com/connectors/blender)) | lets the agent run Python in Blender and, through it, start the pipeline and read logs on the render machine | Recommended when the agent is not running on the render machine itself |
| **Remote device / desktop link** (e.g. the Claude desktop app's linked computer) | copy files to and from the render machine, browser pane, computer use | Recommended for remote agents |
| **GitHub** | keep your fork of this skill updated, open PRs with improvements | Optional |
| **vidIQ** (or YouTube/TikTok analytics of your choice) | channel and Shorts analytics, upload drafts, publish (only after the owner approves) | Optional, publishing step |
| **Metricool** (or another scheduler) | schedule posts to YouTube, TikTok and Instagram | Optional, publishing step |
| **A browser tool** (built-in browser or Claude in Chrome) | YouTube Studio settings that have no API (language, category, made-for-kids) | Optional, publishing step |

No connector is needed for sound effects: `fetch_sfx.py` uses the public Openverse API (CC0 only).

### Other skills that pair well
| Skill | Use |
|---|---|
| [Remotion agent skills](https://www.remotion.dev/docs/ai/skills) (`npx skills add remotion-dev/skills`): `remotion-best-practices`, `remotion-captions`, `remotion-render` | changing or extending the caption/hook composition in `remotion/` |
| An ffmpeg skill (any "natural language to ffmpeg" skill) | custom mixes, previews, contact sheets, re-encodes |
| A video-watching skill (frames + transcript from a video) | studying reference Shorts for the story formula and pacing |
| A skill creator / skill evaluation skill | testing changes to this skill before you publish them |

### Safety notes for agents
- Never let the agent enter passwords or API tokens; the account owner signs in.
- Uploading or publishing always waits for the owner's explicit approval.
- Do not export or reuse Roblox catalog items (see `references/policies.md`).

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
