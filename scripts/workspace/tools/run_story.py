"""Run the whole chain in the background-friendly way: assemble -> make_video -> remotion_pass.
usage: python tools/run_story.py <storyId>      (log: stories/<id>/render_log.txt, ends with CHAIN_DONE)"""
import subprocess, sys, os
R = os.environ.get("STORY_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ID = sys.argv[1]; L = open(os.path.join(R, "stories", ID, "render_log.txt"), "w")
def run(c):
    L.write("RUN " + " ".join(c) + "\n"); L.flush()
    r = subprocess.run(c, cwd=R, stdout=L, stderr=subprocess.STDOUT)
    L.write("RC %d\n" % r.returncode); L.flush(); return r.returncode
py = sys.executable
if run([py, "-u", os.path.join(R, "library", "assemble_story.py"), ID]) == 0 and \
   run([py, "-u", os.path.join(R, "library", "make_video.py"), ID]) == 0:
    run([py, "-u", os.path.join(R, "library", "remotion_pass.py"), ID])
L.write("CHAIN_DONE\n"); L.close()
