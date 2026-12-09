# QA checklist

## Before the full render (stills)
At least one still per segment, more for moving shots: `node library/render.mjs <id> still t1,t2,...`.
For each frame:
- [ ] Camera not inside anything (no full-skin / full-hair / flat grey frame).
- [ ] The speaking character's face is visible and not covered by props, hair or captions area.
- [ ] No characters inside each other; nobody sliding instead of walking.
- [ ] No blown-out white or crushed black frame.
- [ ] Framing not tighter than needed; the action of the sentence is visible.
- [ ] Props from other shots not leaking in.
- [ ] Hair sits on the head: nothing floating, no hat-like cap, bangs above the eyes.
Re-check every shot you changed.

## Before delivery (final mp4)
- [ ] 24-frame contact sheet of the final video looks right.
- [ ] Captions in the safe zone, not over faces in close-ups; slams match words.
- [ ] Audio: no clipping, character lines as loud as narrator, music does not mask speech.
- [ ] Length 60–110 s; last line lands; no dead air.
- [ ] Send a small preview to the user and wait for approval before any upload.
