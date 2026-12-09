# Setup (once)

Copy `scripts/workspace/` to a folder of your choice. That folder is `ROOT`.

## 1. System tools
- **Blender** 4.2+ (tested on 5.3). Put it on PATH or set `BLENDER=/path/to/blender`.
- **Node.js** 18+ and **ffmpeg/ffprobe** on PATH.
- **Chrome or Edge** (frames are drawn by headless Chrome). Set `CHROME_PATH` if it is not in a standard location.

## 2. three.js renderer
```
mkdir ROOT/threejs && cd ROOT/threejs
npm init -y
npm i three@0.187.0 puppeteer-core@26   # versions the pipeline was tested with
```
`library/engine/stage.html` imports `three` from `/threejs/node_modules/three/...`, so the folder name matters.

## 3. Voices
```
python -m venv ROOT/tools/kokoro/venv
ROOT/tools/kokoro/venv/bin/pip install kokoro soundfile numpy        # Windows: venv\Scripts\pip
# optional, for expressive character lines (slow on CPU):
python -m venv ROOT/tools/chatterbox/venv
ROOT/tools/chatterbox/venv/bin/pip install chatterbox-tts
```
`make_video.py` finds `tools/<name>/venv` on Windows or Linux/macOS layouts, else uses the current Python.
English Kokoro also needs `espeak-ng` on some systems.

## 4. Remotion
```
cd ROOT/remotion && npm i
```
Remotion has its own license: free for individuals and small companies, a paid license above that.
Check https://www.remotion.dev/license before commercial use at scale.

## 5. Smoke test
```
python library/make_video.py lunch --voice-only      # writes stories/lunch/timeline.json
python library/assemble_story.py lunch
node library/render.mjs lunch still 2,9,18,30,42,55  # stories/lunch/sheet.png
python tools/run_story.py lunch                       # full video -> renders/lunch.mp4
```

## Hair preview rig
`tools/hair_preview.py` needs an R6 rig as glTF. Export the default R6 dummy yourself from Roblox Studio
(Avatar > Rig Builder > R6 > Block, then File > Export Selection as glTF). Do not commit that file to a
public repo; it is Roblox's asset. Any blocky head mesh named `Head_Geo` also works.
