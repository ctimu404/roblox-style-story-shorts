# Camera and scene rules (9:16)

These rules come from many broken renders. Apply them while writing upd.js.

## Framing
- Characters are about 6 units tall. Vertical frame width ≈ distance × 0.41 at fov 40.
  - Face close-up: 6–7 units away. Two-shot: 10–12. Group: 14+.
- Shoot from the side the character faces. No other head between camera and face; hide extras if needed.
- In a vertical frame two people side by side rarely fit: stagger them in depth or use over-shoulder.

## Camera must never be inside something
A frame that is all skin, all hair or flat grey means the camera is inside a mesh.
- Keep the camera below the ceiling (`y < ceiling - 0.3`, ceiling is ~10 in the built-in rooms).
- Keep it inside the walls of the room you are in.
- Keep it at least 6 units from the nearest character.

## Props and visibility
- Every frame starts from a clean state: set every prop/light `visible=false` / `intensity=0` at the top of
  `update()`, then turn on only what this segment needs. Otherwise props leak into other shots.
- Screen-locked overlays (note paper, phone POV, thought bubble, VHS) are attached to the camera.
- Hair must not receive shadows (thin locks turn black): in init.js
  `sc.traverse(o=>{if(o.isMesh&&/h7/.test(o.name))o.receiveShadow=false})`.

## Motion
- A character who changes place walks (walk cycle), never slides. Keep 2.8+ units between characters.
- Moving shots: interpolate with smoothstep over the segment, not linear.
- Use `shaky` in remotion for impacts instead of moving the 3D camera randomly.

## Light
- Lamps not too close to surfaces (they blow out to white).
- Dark skin must not be backlit; add a front fill for close-ups.

## Segment timing helpers (upd.js)
`at(k)` start of segment k, `du(k)` duration, `en(k)` end, `st(k)` = shot start (0.25 s before the line).
`K` = current segment. Write one `if(K===n){...}` block per segment.
