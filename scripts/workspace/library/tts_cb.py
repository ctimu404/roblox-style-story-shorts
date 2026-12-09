# Chatterbox batch TTS: jobs.json = [{"text","ref","out","exag","cfg","temp"}]
import os; os.environ['TQDM_DISABLE']='1'
import sys, json, torch, torchaudio as ta
import safetensors.torch as _st
_st.load_file = lambda fn, device='cpu': _st.load(open(fn, 'rb').read())  # avoid mmap crash on Windows
from chatterbox.tts import ChatterboxTTS
dev = "cuda" if torch.cuda.is_available() else "cpu"
print("device", dev, flush=True)
m = ChatterboxTTS.from_pretrained(device=dev)
jobs = json.load(open(sys.argv[1], encoding="utf8"))
for j in jobs:
    # guard: Chatterbox sometimes stops early; retry with another seed if the take is too short for the text
    need = 0.24 * len(j["text"].split()) + 0.2
    best = None
    for k in range(4):
        torch.manual_seed(j.get("seed", 7) + k * 101)
        w = m.generate(j["text"], audio_prompt_path=j.get("ref"), exaggeration=j.get("exag", .6),
                       cfg_weight=j.get("cfg", .4), temperature=j.get("temp", .8))
        d = w.shape[-1] / m.sr
        if best is None or d > best[1]: best = (w, d)
        if d >= need: break
        print("short take", round(d, 2), "<", round(need, 2), "retry", flush=True)
    w = best[0]
    ta.save(j["out"], w, m.sr)
    print("done", j["out"], flush=True)
print("ALL_DONE", flush=True)
