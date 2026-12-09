# usage: python stills.py <storyId> <t1,t2,...> <out.png>   -> contact sheet of stills
import json,subprocess,shutil,os,glob,sys
R=os.environ.get("STORY_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ID=sys.argv[1]; S=R+os.sep+"stories"+os.sep+ID
ts=sys.argv[2]; name=sys.argv[3]
fr=os.path.join(S,"frames"); os.makedirs(fr,exist_ok=True)
for f in glob.glob(os.path.join(fr,"s*.png")): os.remove(f)
r=subprocess.run([shutil.which("node"),"render.mjs",ID,"still",ts],cwd=os.path.join(R,"library"),capture_output=True,text=True,timeout=170)
shutil.copy(os.path.join(S,"sheet.png"),os.path.join(S,name))
print(r.stdout[-500:],r.stderr[-500:])
