# Remotion finishing pass: python library/remotion_pass.py <storyId> [--skip-clean]
# 1) re-renders the story's Three.js frames WITHOUT captions/titles (stories/_clean_<id>)
# 2) muxes them with the final audio mix from Main video/<id>.mp4
# 3) writes props from story.json["remotion"] + timeline captions and renders composition "Story" with Remotion
# 4) keeps the Three.js-only version as renders/<id>_threejs.mp4 and puts the Remotion version in Main video/<id>.mp4
import sys, os, json, shutil, subprocess, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.path.join(ROOT, "library"); REM = os.environ.get("REMOTION_DIR") or os.path.join(ROOT, "remotion")
ID = sys.argv[1]; A = sys.argv[2:]
S = os.path.join(ROOT, "stories", ID); C = os.path.join(ROOT, "stories", "_clean_" + ID)
cfg = json.load(open(os.path.join(S, "story.json"), encoding="utf8"))
R = cfg.get("remotion", {})
tl = json.load(open(os.path.join(S, "timeline.json"), encoding="utf8"))
outdir = os.path.join(ROOT, cfg.get("out_dir", "renders")) if not os.path.isabs(cfg.get("out_dir", "")) else cfg["out_dir"]
final = os.path.join(outdir, ID + ".mp4")
backup = os.path.join(ROOT, "renders", ID + "_threejs.mp4")
src_audio = backup if os.path.exists(backup) else final

def run(cmd, **k):
    r = subprocess.run(cmd, capture_output=True, text=True, errors="replace", **k)
    if r.returncode: raise SystemExit("FAILED: " + (cmd if isinstance(cmd, str) else " ".join(cmd))[:200] + "\n" + r.stderr[-1500:] + r.stdout[-800:])
    return r

if "--skip-clean" not in A:
    if os.path.exists(C):
        try: shutil.rmtree(C)
        except Exception as e:
            print("clean dir locked/corrupt, using alternate:", e, flush=True)
            k = 2
            while os.path.exists(C + "_" + str(k)):
                try: shutil.rmtree(C + "_" + str(k)); break
                except Exception: k += 1
            C = C + "_" + str(k)
    os.makedirs(C)
    for f in os.listdir(S):
        p = os.path.join(S, f)
        if os.path.isfile(p) and (f.endswith((".js", ".mjs", ".json", ".glb")) ):
            shutil.copy(p, os.path.join(C, f))
    t2 = dict(tl); t2["captions"] = []
    json.dump(t2, open(os.path.join(C, "timeline.json"), "w"))
    js = open(os.path.join(C, "story.js"), encoding="utf8").read()
    js = js.replace("function drawTitle(T,txt,sub){", "function drawTitle(T,txt,sub){txt='';sub='';", 1)
    open(os.path.join(C, "story.js"), "w", encoding="utf8").write(js)
    run(["node", os.path.join(LIB, "render.mjs"), os.path.basename(C), "frames"], cwd=ROOT, timeout=7200)
    print("clean frames", len(glob.glob(os.path.join(C, "frames", "*.png"))), flush=True)

fps = cfg.get("fps", 24)
os.makedirs(os.path.join(REM, "public"), exist_ok=True)
vid = ID + "_clean.mp4"
run(["ffmpeg", "-y", "-v", "error", "-framerate", str(fps), "-i", os.path.join(C, "frames", "f%04d.png"), "-i", src_audio, "-map", "0:v", "-map", "1:a",
     "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", os.path.join(REM, "public", vid)])

# caption lines: <=3 words, <=17 chars, break on pauses and segment changes
segs = tl["segs"][:len(cfg["narration"])]
def segof(t):
    k = 0
    for i, s in enumerate(segs):
        if t >= s["at"] - .05: k = i
    return k
lines, cur = [], []
for c in tl["captions"]:
    if cur and (len(cur) >= 3 or sum(len(x[0]) for x in cur) + len(c[0]) > 17 or c[1] - cur[-1][2] > .3 or segof(c[1]) != segof(cur[0][1])):
        lines.append(cur); cur = []
    cur.append(c)
if cur: lines.append(cur)
dlgsegs = {i for i, n in enumerate(cfg["narration"]) if n.get("cb") or n.get("dlg")}
props = {"video": vid, "capTop": R.get("capTop", 1290), "duration": tl["duration"], "segs": [[s["at"], s["dur"]] for s in segs],
         "lines": [[[w[0], w[1], w[2], (w[3] if len(w) > 3 else None), (1 if segof(w[1]) in dlgsegs else 0)] for w in L] for L in lines],
         "hook": R.get("hook"), "slams": R.get("slams", []), "cuts": R.get("cuts", []), "shaky": R.get("shaky", []),
         "rewind": R.get("rewind"), "end": R.get("end")}
pp = os.path.join(REM, "props_" + ID + ".json"); json.dump(props, open(pp, "w"))
out = os.path.join(REM, "out", ID + ".mp4")
run(f'npx remotion render Story "out/{ID}.mp4" --props="{pp}" --concurrency=4 --timeout=120000', cwd=REM, shell=True, timeout=7200)
if not os.path.exists(backup) and os.path.exists(final): shutil.copy(final, backup)
os.makedirs(outdir, exist_ok=True); shutil.copy(out, final)
print("REMOTION DONE", final, flush=True)
