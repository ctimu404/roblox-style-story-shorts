import sys,json,warnings
warnings.filterwarnings("ignore")
import soundfile as sf, numpy as np
from kokoro import KPipeline
jobs=json.load(open(sys.argv[1],encoding="utf8")); pipes={}; res=[]
for j in jobs:
    v=j["voice"]; lc="b" if v.startswith("b") else "a"
    if lc not in pipes: pipes[lc]=KPipeline(lang_code=lc,repo_id="hexgrad/Kokoro-82M")
    audio=[]; words=[]; off=0.0
    for r in pipes[lc](j["text"],voice=v,speed=j.get("speed",1.0)):
        a=r.audio.numpy() if hasattr(r.audio,"numpy") else np.asarray(r.audio)
        for t in (r.tokens or []):
            if t.start_ts is not None and any(c.isalnum() for c in t.text):
                e=t.end_ts if t.end_ts is not None else t.start_ts+.25
                words.append([t.text,off+t.start_ts,max(.05,e-t.start_ts)])
        audio.append(a); off+=len(a)/24000
    sf.write(j["out"],np.concatenate(audio),24000); res.append(words)
json.dump(res,open(sys.argv[2],"w",encoding="utf8"))
print("KOKORO OK",len(res))
