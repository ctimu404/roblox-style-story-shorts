# story.json fields

| Field | Meaning |
|---|---|
| `title` | Story title (the rule sentence works best). |
| `set` | Set name: `library/blender/sets/<set>.py` + `library/sets/<set>.js`. |
| `characters` | Character ids from `library/characters.json` to build. |
| `duration` | `"auto"` = end of last line + `tail` seconds. |
| `fps` | 24 recommended (frames are rendered one by one). |
| `out_dir` | Output folder relative to ROOT (default `renders`). |
| `voice` | Narrator preset in `library/voice.json` (`default`, `mia`). |
| `emphasis` | Words drawn in accent color in the captions. |
| `hair7` | Procedural hair on (default true). `false` uses the legacy hair in core.py. |
| `styles7` | `{"charId": "style"}`, style names in characters.md. |
| `haircols` | `{"charId": "RRGGBB"}`. |
| `narration[]` | One entry per sentence = one segment = one shot. |
| `shouts[]`, `clips[]` | Extra voice / recorded sound tied to a time or segment. |
| `extra_captions[]` | `[TEXT, start, end, color?]` added to the caption track. |
| `remotion` | Hook, captions, slams, cuts, shake, end card (below). |

## narration entry
| Key | Meaning |
|---|---|
| `text` | The sentence. Captions use its words. |
| `at` / `gap` | Absolute start, or pause after the previous line (0.1–0.35 s). |
| `speed` | Kokoro speed for this line (slow the punchline to 1.0). |
| `voice` | Kokoro voice for this line (e.g. `am_puck` for the friend). |
| `cb` | Chatterbox character voice `{ref, exag, cfg, seed}`; `ref` is a key of voice_refs.json. Shown light blue. |
| `dlg` | `true` = color as dialogue without Chatterbox. |
| `fx` | `scream` or `plead` voice filter. |
| `file`, `words`, `lead`, `filter`, `gain` | Use a pre-recorded line instead of TTS. |

## remotion block
```json
"remotion": {
  "hook": {"words": ["HER NOTES ARE", "NEVER WRONG"], "accent": 1, "endSeg": 2},
  "capTop": 1180,
  "slams": [[4, "THREE", "#ff4a4a"]],
  "cuts": [1, 2, 3],
  "shaky": [[15, 16, 0.25]],
  "rewind": {"seg": 9, "text": "3 DAYS EARLIER"},
  "end": {"lines": ["WHAT WOULD", "YOUR NOTE SAY?"], "sub": "", "choices": [], "pos": "center"}
}
```
- `hook.accent`: index of the red word group; `endSeg`: hook disappears when this segment starts.
- `slams`: `[segment, WORD, color]`; WORD must match the caption word exactly (including punctuation).
- `cuts`: segments that start with a flash cut. `shaky`: `[fromSeg, toSeg, amount]`.
- `rewind`, `end`: optional, `null` to disable.
