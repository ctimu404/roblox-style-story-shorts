# usage: python make_video.py <storyId> [--skip-build] [--skip-render]
# story.json -> voice (Kokoro / Chatterbox) -> timeline.json (captions) -> Blender GLB -> frames -> mp4
import sys,os,json,asyncio,subprocess,shutil,re
ROOT=os.environ.get("STORY_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LIB=os.path.join(ROOT,"library")
BLENDER=os.environ.get("BLENDER","blender")
os.environ["STORY_ROOT"]=ROOT
def venv_py(name):  # python of a tool venv (tools/<name>/venv), else the current python
    for p in (os.path.join(ROOT,"tools",name,"venv","Scripts","python.exe"),os.path.join(ROOT,"tools",name,"venv","bin","python")):
        if os.path.exists(p): return p
    return sys.executable
sys.path.insert(0,os.path.join(ROOT,"tools","pylibs"))
try: import edge_tts   # only needed for the legacy edge-tts voices
except ImportError: edge_tts=None
ID=sys.argv[1]; S=os.path.join(ROOT,"stories",ID); A=sys.argv[2:]
cfg=json.load(open(os.path.join(S,"story.json"),encoding="utf8"))
V=json.load(open(os.path.join(LIB,"voice.json"),encoding="utf8"))[cfg.get("voice","default")]
tempo=V["tempo"]; pf=V["pitch_factor"]
def run(cmd,**k):
    r=subprocess.run(cmd,capture_output=True,text=True,errors="replace",**k)
    if r.returncode: raise SystemExit("FAILED: "+" ".join(map(str,cmd))[:200]+"\n"+r.stderr[-800:]+r.stdout[-400:])
    return r
async def tts(text,mp3):
    words=[]
    com=edge_tts.Communicate(text,V["name"],rate=V["rate"],pitch=V["pitch"],boundary="WordBoundary")
    with open(mp3,"wb") as f:
        async for ch in com.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": words.append((ch["text"],ch["offset"]/1e7,ch["duration"]/1e7))
    return words
caps=[]; segs=[]
KW=None
if V.get("engine")=="kokoro":
    jobs=[{"text":sg["text"],"voice":sg.get("voice",V["name"]),"speed":sg.get("speed",V.get("speed",1.0)),"out":os.path.join(S,f"voice_raw{i}.wav")} for i,sg in enumerate(cfg["narration"])]
    jobs+=[{"text":sh["text"],"voice":sh["voice"],"speed":sh.get("speed",1.1),"out":os.path.join(S,f"shout_raw{i}.wav")} for i,sh in enumerate(cfg.get("shouts",[]))]
    jf=os.path.join(S,"kokoro_jobs.json"); wf=os.path.join(S,"kokoro_words.json"); json.dump(jobs,open(jf,"w",encoding="utf8"))
    run([venv_py("kokoro"),os.path.join(LIB,"tts_kokoro.py"),jf,wf],timeout=900)
    KW=json.load(open(wf,encoding="utf8"))  # KOKORO
emph={w.lower() for w in cfg.get("emphasis",[])}
# CHATTERBOX: narration entries with "cb":{"ref":name,"exag":..,"cfg":..} get an expressive character voice
CBJ=[]
for i,seg in enumerate(cfg["narration"]):
    cb=seg.get("cb")
    if not cb: continue
    import hashlib
    h=hashlib.md5(json.dumps([seg["text"],cb],sort_keys=True).encode()).hexdigest()[:10]
    os.makedirs(os.path.join(S,"cb"),exist_ok=True)
    out=os.path.join(S,"cb",f"seg{i}_{h}.wav"); trim=out[:-4]+"_t.wav"
    seg["file"]=os.path.relpath(trim,ROOT); seg.setdefault("gain",.6)
    if not os.path.exists(trim): CBJ.append((seg,cb,out,trim))
if CBJ:
    RD=os.path.join(ROOT,"assets","audio","voices","refs"); os.makedirs(RD,exist_ok=True)
    REFV=json.load(open(os.path.join(LIB,"voice_refs.json"),encoding="utf8"))
    need=[r for r in {c["ref"] for _,c,_,_ in CBJ} if not os.path.exists(os.path.join(RD,r+".wav"))]
    if need:
        RT="I can't believe it actually happened. We were all standing right there, and nobody knew what to do. Honestly, I was so scared, but I'm really glad we're okay now."
        jf=os.path.join(RD,"jobs_auto.json"); json.dump([{"text":RT,"voice":REFV[r],"speed":1.0,"out":os.path.join(RD,r+".wav")} for r in need],open(jf,"w"))
        run([venv_py("kokoro"),os.path.join(LIB,"tts_kokoro.py"),jf,os.path.join(RD,"words_auto.json")],timeout=600)
    jf=os.path.join(S,"cb","jobs.json"); json.dump([{"text":sg["text"],"ref":os.path.join(RD,c["ref"]+".wav"),"out":o,"exag":c.get("exag",.7),"cfg":c.get("cfg",.4),"seed":c.get("seed",7)} for sg,c,o,_ in CBJ],open(jf,"w"))
    run([venv_py("chatterbox"),os.path.join(LIB,"tts_cb.py"),jf],timeout=3600)
    for sg,c,o,tr in CBJ:
        run(["ffmpeg","-y","-v","error","-i",o,"-af","silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,adelay=50,apad=pad_dur=0.1,loudnorm=I=-16:TP=-1.5","-ar","24000",tr])
    print("chatterbox lines",len(CBJ))
FX={"scream":("asetrate=24000*1.16,aresample=24000,atempo=0.95,acompressor=threshold=0.08:ratio=9:attack=5:release=60:makeup=5,asoftclip=type=tanh,aecho=0.7:0.5:28|55:0.3|0.2,volume=1.3",1.16*.95),"plead":("asetrate=24000*1.05,aresample=24000,atempo=0.97,vibrato=f=6.5:d=0.18,acompressor=threshold=0.15:ratio=4:makeup=2",1.05*.97)}
for i,seg in enumerate(cfg["narration"]):
    seg["at"]=seg.get("at",(segs[-1]["at"]+segs[-1]["dur"] if segs else .3)+seg.get("gap",.35))
    raw=os.path.join(S,f"voice_raw{i}.wav" if KW else f"voice_raw{i}.mp3"); out=os.path.join(S,f"voice{i}.mp3")
    if seg.get("file"):  # FILEVOICE: pre-recorded expressive line (e.g. ElevenLabs) with manual word timings
        raw=os.path.join(ROOT,seg["file"]); te=1
        if seg.get("words"): words=[tuple(w) for w in seg["words"]]
        else:  # scale Kokoro word timings to the pre-recorded file's length
            kr=os.path.join(S,f"voice_raw{i}.wav"); pd=lambda p:float(run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).stdout)
            rr=(pd(raw)-seg.get("lead",.05))/max(.1,pd(kr)); words=[(w,o*rr+seg.get("lead",.05),d*rr) for w,o,d in KW[i]]
        run(["ffmpeg","-y","-v","error","-i",raw,"-ac","1","-filter:a","aresample=24000,"+seg.get("filter","anull")+f",volume={seg.get('gain',1)}",out])
    else:
        words=[tuple(w) for w in KW[i]] if KW else asyncio.run(tts(seg["text"],raw))
        run(["ffmpeg","-y","-v","error","-i",raw,"-filter:a",f"atempo={tempo},asetrate=24000*{pf},aresample=24000,atempo={1/pf:.4f}"+(","+FX[seg["fx"]][0] if seg.get("fx") in FX else ""),out])
        te=tempo*(FX[seg["fx"]][1] if seg.get("fx") in FX else 1)
    dur=float(run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out]).stdout)
    toks=seg["text"].split(); disp=toks if len(toks)==len(words) else [w[0] for w in words]
    for j,(w,off,d) in enumerate(words):
        st=seg["at"]+off/te; en=(seg["at"]+words[j+1][1]/te) if j+1<len(words) else seg["at"]+(off+d)/te+.35
        key=re.sub(r"[^a-z']","",w.lower())
        caps.append([re.sub(r"[.,;:]+$","",disp[j]).upper(),round(st,3),round(en,3)]+(["#ffc56e"] if key in emph else []))
    segs.append({"file":out,"at":seg["at"],"dur":dur})
    print("voice",i,"dur",round(dur,2),"ends",round(seg["at"]+dur,2))
NSEG=len(segs)
for i,sh in enumerate(cfg.get("shouts",[]) if KW else []):
    raw=os.path.join(S,f"shout_raw{i}.wav"); out=os.path.join(S,f"shout{i}.mp3")
    run(["ffmpeg","-y","-v","error","-i",raw,"-filter:a",(FX[sh["fx"]][0] if sh.get("fx") in FX else "anull")+f",volume={sh.get('gain',.5)}",out])
    segs.append({"file":out,"at":sh["at"],"dur":0,"shout":1})
for i,cl in enumerate(cfg.get("clips",[])):  # CLIPS: real recorded sounds tied to characters
    out=os.path.join(S,f"clip{i}.mp3"); src=os.path.join(ROOT,cl["file"])
    run(["ffmpeg","-y","-v","error","-ss",str(cl.get("start",0)),"-t",str(cl.get("dur",2)),"-i",src,"-ac","1","-ar","24000","-filter:a",cl.get("filter","anull")+f",afade=t=out:st={max(0,cl.get('dur',2)-.12):.3f}:d=0.12,volume={cl.get('gain',1)}",out])
    segs.append({"file":out,"at":cl["at"] if "at" in cl else segs[cl["seg"]]["at"]+cl.get("off",0),"dur":0,"shout":1})
for c_ in cfg.get("extra_captions",[]): caps.append(c_)
caps.sort(key=lambda c:c[1])
if cfg.get("duration","auto")=="auto": cfg["duration"]=round(segs[NSEG-1]["at"]+segs[NSEG-1]["dur"]+cfg.get("tail",1.6),2)
json.dump({"captions":caps,"duration":cfg["duration"],"segs":[{"at":round(x["at"],3),"dur":round(x["dur"],3)} for x in segs if not x.get("shout")]},open(os.path.join(S,"timeline.json"),"w"))
if "--voice-only" in A: print("VOICE ONLY",cfg["duration"]); sys.exit(0)
if "--skip-build" not in A: run([BLENDER,"-b","--factory-startup","--python-exit-code","1","--python",os.path.join(LIB,"blender","build.py"),"--",ID],timeout=900)
node=shutil.which("node")
if "--skip-render" not in A: print(run([node,"render.mjs",ID,"frames"],cwd=LIB,timeout=7200).stdout)
dur=cfg["duration"]; fps=cfg.get("fps",24)
cmd=["ffmpeg","-y","-v","error","-framerate",str(fps),"-i",os.path.join(S,"frames","f%04d.png")]
ins=[]; fc=[]; labels=[]
if os.path.exists(os.path.join(S,"sfx.wav")): cmd+=["-i",os.path.join(S,"sfx.wav")]; fc.append("[1:a]volume=.7[s]"); labels.append("[s]")
base=len(labels)
for k,sg in enumerate(segs):
    cmd+=["-i",sg["file"]]
for k,sg in enumerate(segs):
    ii=1+(1 if base else 0)+k; ms=int(sg["at"]*1000)
    fc.append(f"[{ii}:a]adelay={ms}|{ms},volume=1.5[v{k}]"); labels.append(f"[v{k}]")
fc.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0,alimiter=limit=.95,atrim=0:{dur}[a]")
out=os.path.join(cfg.get("out_dir",os.path.join(ROOT,"renders")),ID+".mp4"); os.makedirs(os.path.dirname(out),exist_ok=True)
cmd+=["-filter_complex",";".join(fc),"-map","0:v","-map","[a]","-c:v","libx264","-crf","17","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-t",str(dur),out]
run(cmd)
run(["ffmpeg","-y","-v","error","-i",out,"-vf","fps=3,scale=270:-2,tile=6x2","-frames:v","1",os.path.join(S,"final_check.png")])
print("DONE",out)
