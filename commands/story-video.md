---
description: Make a Roblox-style 3D story Short from an idea, or re-render an existing story
argument-hint: "<story idea> | <story-id> [--stills-only] [--no-char-voices] | ideas"
---

# /story-video

Run the roblox-style-story-shorts pipeline end to end for: **$ARGUMENTS**

## 0. Load the skill

Load the `roblox-style-story-shorts` skill. If it is not installed, read
`${CLAUDE_PLUGIN_ROOT}/SKILL.md` and the reference files it points to. Follow its workflow and QA gates;
this command only decides where to start and when to stop.

Talk to the user in their own language. The video itself (narration, captions, title) is in English unless
the user asks for another language.

## 1. Find the workspace

`ROOT` is the folder that holds `library/make_video.py`, `stories/` and `remotion/`:
1. `STORY_ROOT` if set,
2. else the current folder or a parent of it,
3. else ask the user where it is. If there is none yet, offer to copy `scripts/workspace/` to a folder they
   choose and walk through `references/setup.md`. Do not install anything without saying what it is.

If the pipeline runs on another machine through a remote bridge, follow the skill's
"Running on a remote machine" rules (verify copied files, run long jobs detached, poll short).

## 2. Decide the mode from the arguments

| Arguments | Mode |
|---|---|
| empty or `ideas` | Pitch 3 story ideas that fit `references/story-formula.md` (one rule-sentence title each). Wait for a pick. |
| an existing `stories/<id>` folder name | **Continue**: see what already exists and resume from the first missing or stale step. |
| anything else | **New story** from that idea. |

Flags:
- `--stills-only`: stop after the stills check (step 5) and show the contact sheet.
- `--no-char-voices`: narrator only, no Chatterbox lines (much faster on CPU).

Continue mode, what to check in `stories/<id>/`: `story.json` -> `timeline.json` (voices done) ->
`init.js` + `upd.js` -> `story.js` (assembled) -> `sheet.png` (stills) -> `render_log.txt` with `CHAIN_DONE`
-> final mp4. Tell the user in one line where it stands, then carry on.

## 3. Steps (new story)

Make a task list. Each line below is one task; the bold ones are gates.

1. Script from the idea, per `references/story-formula.md`. **Show the script and wait for the user's OK.**
2. Pick a free `<id>` (short, lowercase), write `stories/<id>/story.json` from `stories/lunch/story.json`.
3. `python library/make_video.py <id> --voice-only` -> `timeline.json`.
4. Write `init.js` and `upd.js` following `references/camera-rules.md`, then
   `python library/assemble_story.py <id>`.
5. **Stills check**: `node library/render.mjs <id> still <times>`, look at `sheet.png`, run
   `references/qa-checklist.md`, fix until every shot passes. Show the sheet to the user.
6. Full render: `python tools/run_story.py <id>` in the background; poll `render_log.txt` for `CHAIN_DONE`.
7. **Final check**: sample ~24 frames of the final mp4, run the QA checklist, send a 540 px preview.
8. Publishing pack (title, description, hashtags, settings) from `references/publishing.md`.

## Never

- Upload, schedule or publish anything without the user's explicit go-ahead in this conversation.
- Type passwords or tokens; the account owner signs in.
- Use or download Roblox catalog assets.
- Overwrite a finished video: back up the old mp4 next to it first.

## Finish

One short message: where the final mp4 is, its length, the preview, the publishing pack, and the single
most useful next step.
