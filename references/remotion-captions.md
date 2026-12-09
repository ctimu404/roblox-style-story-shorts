# Captions and on-screen text (Remotion)

`library/remotion_pass.py <id>`:
1. Re-renders the story's frames without any in-scene titles (`stories/_clean_<id>/`).
2. Muxes them with the audio of the first render.
3. Builds props from `timeline.json` + `story.json.remotion` and renders composition `Story` in `remotion/`.
4. Keeps the plain three.js version as `renders/<id>_threejs.mp4`, writes the final to `out_dir/<id>.mp4`.
`--skip-clean` reuses the clean frames (use it when only text changed).

Rules:
- Word-by-word captions, max 3 words or 17 characters per line, break on pauses and segment changes.
- Caption position `capTop` (1180 for the current style; raise for close-ups so captions sit below the face).
- Dialogue lines (`cb` or `dlg`) are light blue `#5fd6ff`, active word `#9ff0ff`.
- Slam words pop in the center; the word must match the caption token exactly.
- All text auto-fits its width (`fit()`), Arial Black / Impact with a thick outline.
- Safe zones: keep 300 px at the top and 350 px at the bottom free for platform UI.
