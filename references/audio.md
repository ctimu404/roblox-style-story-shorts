# Voices, music, effects

## Narrator
Kokoro (Apache-2.0), voices in `library/voice.json`; pick one with `"voice"` in story.json. Gaps 0.1–0.12 s.

| Preset | Kokoro voice | Kokoro speed | Then (ffmpeg) | Use |
|---|---|---|---|---|
| `default` | `am_adam` | 1.28 | tempo x1.2, pitch +3 semitones (x1.1892) | main narrator |
| `mia` | `af_heart` | 1.2 | tempo x1.2, pitch +3 semitones (x1.1892) | girl narrator |

`tempo` speeds the audio up after Kokoro and `pitch_factor` raises the pitch without changing that speed
(`atempo`, `asetrate`, `atempo 1/pitch`); caption word timings are scaled with it. This brighter,
faster read is the usual Shorts narrator sound. A per-segment `"speed"` overrides the Kokoro speed only.
Note: the same tempo/pitch also applies to lines voiced with Kokoro through a segment `"voice"`;
Chatterbox (`cb`) lines are not affected.
Word timings come from Kokoro and drive the captions.

## Character lines
Chatterbox (MIT) clones a reference voice (made with Kokoro from `voice_refs.json`) and adds emotion
(`exag` 0.7–1.2). On CPU one line takes 2–4 minutes. If make_video times out on Chatterbox, run the
Chatterbox jobs alone, then rerun make_video (finished lines are cached by hash).
Chatterbox output carries an inaudible watermark.

Other open models worth testing (one line first, CPU is slow): Dia (Apache-2.0, multi-speaker, laughs),
Sesame CSM (Apache-2.0), Orpheus (Llama license, needs "Built with Llama").

## Levels
Character lines at the narrator's loudness (about −16/−17 LUFS after loudnorm). Music bed low (0.05–0.06).

## Music and effects
`stories/<id>/sfx.mjs` returns a Float32Array for the whole video: a synthesized music bed (happy pluck/bass,
switch to drone + pads for mystery parts) plus effects at segment times (`st(k)`).
Real effects: `stories/<id>/sounds.json` `{"name": {"q": "search words", "max": 6}}`, then
`python library/fetch_sfx.py <id> --list` to see candidates and `--force` to download. Openverse/Freesound,
CC0 only; credits go to `sfx/credits.json`. `play(t,'name',gain)` uses a real file and falls back to synthesis.
A scream or shout must belong to a character visible on screen.
Generated music is the safest choice for Content ID; even "free" library music can get claims.
