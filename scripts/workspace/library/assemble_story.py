"""Assemble stories/<id>/story.js from the shared engine head + the story's init.js + upd.js, then syntax-check it.
usage: python library/assemble_story.py <storyId>
story.js = library/engine/story_head.js  (shared scene + helpers, ends with S.c.scrShown='';)
         + stories/<id>/init.js           (story-specific sets/props, added inside init())
         + "\n}\n\n"                      (closes init())
         + stories/<id>/upd.js            (export default {..., update(t,api){...}} : cameras, poses, props per segment)
"""
import os, sys, subprocess, shutil
ROOT = os.environ.get("STORY_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ID = sys.argv[1]; S = os.path.join(ROOT, "stories", ID)
rd = lambda p: open(p, encoding="utf8").read()
head = rd(os.path.join(ROOT, "library", "engine", "story_head.js")).rstrip()
assert head.endswith("S.c.scrShown='';"), "story_head.js must end with S.c.scrShown='';"
js = head + "\n" + rd(os.path.join(S, "init.js")) + "\n}\n\n" + rd(os.path.join(S, "upd.js"))
out = os.path.join(S, "story.js"); open(out, "w", encoding="utf8").write(js)
node = shutil.which("node")
r = subprocess.run([node, "--check", out], capture_output=True, text=True) if node else None
if r and r.returncode: sys.exit("SYNTAX ERROR in story.js\n" + r.stderr[-1500:])
print("story.js OK", len(js), "chars")
