# Characters, hair, outfits

## Bodies
`library/blender/core.py` `person(id, skin, shirt, pants, shoe, hair, style, extra)`:
R6 proportions (torso 2x2x1, arms/legs 1x2x1), rounded head cylinder named `skull`, joints
`<id>_head`, `_shR`, `_shL`, `_hipR`, `_hipL`, `_torso` for posing in three.js.
Faces are canvas textures switched per frame (11 expressions). Mouth flaps while the segment's line plays.

`library/characters.json` entry:
```json
"bro": {"skin": "c98e62", "shirt": "d23a2a", "pants": "2a2f3a", "shoe": "222222",
        "hair": "1c1512", "style": "tousled", "extra": "", "shirt_tex": "cloth",
        "outfit": [["apron", "7a5236"]], "accessory": "beanie", "acc_color": "334455"}
```

## Hair (hair7lib.py)
How it works: a BVH of the head mesh; positions are polar angles (th: 0 = face, ph: 0 = top).
A scalp cap follows a hairline function (forehead ~1.0 rad, temples ~1.7, ears ~1.95, nape ~2.25),
then ribbon locks run along great-circle paths a small offset above the scalp. Extras: curls (blobs),
spikes, hanging tails with gravity and curl, braids, horns, elf ears. Two-tone texture: dark roots,
lighter tips, a shine band.

| Group | Styles |
|---|---|
| Male / short | `wolf`, `wolfb` (most popular Roblox look), `messy`, `swoop`, `slick`, `spiky`, `buzz`, `mohawk`, `manbun` |
| Female / long | `long`, `pony`, `bob`, `bun`, `twintails`, `braids`, `curlylong`, `puffs` |
| Textured | `curlytop`, `afro`, `locs`, `cornrows`, `puffs`, `braids`, `curlylong` |
| Fantasy | `flame`, `elf` (+ ears), `demon` (+ horns), `galaxy` |

Old style names in characters.json are mapped automatically (`tousled`->`wolf`, `ponytail`->`pony`,
`pigtails`->`twintails`, `dreads`->`locs`, ...).

### Hair rules learned the hard way
- **No floating hair.** Every lock offset is soft-clamped (`maxoff`, default 0.15). Keep crown volume
  (`vol`) ≤ 0.1, bulge ≤ 0.1, flyaways start on the scalp. Ties and tails start at the scalp, not 0.1 above it.
- **No hat look.** The hairline must reach the ears and nape; a hairline that stops mid-head looks like a cap.
- Bangs end above the eyes; leave the face readable.
- Volume comes from layers (inner dark layer + outer lighter strands), not from lifting the whole mass.
- Curls are elongated blobs, many and small (afro: ~700, r 0.10–0.14), symmetric, face kept clear.
- Spikes start at the scalp and point mostly up; low side spikes look detached.
- Preview with `tools/hair_preview.py` from 4 angles (0, 40, 100, 180°) before using a style in a story.

## Outfits and accessories
- `outfit` pieces (`core.py outfit()`): apron, backpack, boots, cape, hoodie, jacket, overalls, scarf; `extra: "vest"`. Shirts take a simple texture
  (`cloth`, `stripe`, `plaid`).
- Accessories: `tophat`, `beanie`. A hat does not hide the hair yet (known gap).
