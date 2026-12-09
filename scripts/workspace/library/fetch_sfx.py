"""Fetch real CC0 sound effects from Openverse (Freesound only) for a story.
usage: py fetch_sfx.py <story_id> [--force]
reads  stories/<id>/sounds.json  {"name": {"q": "search words", "max": 6, "min": 0.2}, ...}
writes stories/<id>/sfx/<name>.mp3, <name>.f32 (mono float32 44100, peak-normalised, leading silence trimmed)
       stories/<id>/sfx/credits.json
"""
import sys, os, json, time, subprocess, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://api.openverse.org/v1/audio/"
UA = {"User-Agent": "video-project-sfx/1.0"}


def search(q, mx, mn):
    url = API + "?" + urllib.parse.urlencode({"q": q, "source": "freesound", "license": "cc0", "page_size": 20, "mature": "false"})
    for attempt in range(3):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))
            break
        except Exception as e:
            print("  retry", e); time.sleep(4 + attempt * 6)
    else:
        return []
    out = []
    words = [w.lower() for w in q.split() if len(w) > 2]
    for x in d.get("results", []):
        dur = (x.get("duration") or 0) / 1000
        if not x.get("url") or (x.get("license") or "").lower() != "cc0":
            continue
        if dur and (dur > mx or dur < mn):
            continue
        title = (x.get("title") or "").lower() + " " + " ".join(t.get("name", "") for t in (x.get("tags") or []))
        score = sum(w in title for w in words) * 10 - (dur or mx) * .4
        out.append((score, dur, x))
    out.sort(key=lambda r: -r[0])
    return out


def convert(src, dst):
    af = "silenceremove=start_periods=1:start_threshold=-45dB,aformat=channel_layouts=mono,aresample=44100,dynaudnorm=f=150:g=7,volume=0.95"
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", af, "-f", "f32le", "-acodec", "pcm_f32le", dst], capture_output=True, text=True)
    return r.returncode == 0 and os.path.exists(dst) and os.path.getsize(dst) > 4000


def main():
    sid = sys.argv[1]; force = "--force" in sys.argv
    sd = os.path.join(ROOT, "stories", sid)
    spec = json.load(open(os.path.join(sd, "sounds.json"), encoding="utf8"))
    od = os.path.join(sd, "sfx"); os.makedirs(od, exist_ok=True)
    cp = os.path.join(od, "credits.json")
    credits = json.load(open(cp, encoding="utf8")) if os.path.exists(cp) else {}
    if "--list" in sys.argv:
        for name, s in spec.items():
            for q in [s["q"]] + ([s["q2"]] if s.get("q2") else []):
                print("==", name, "|", q)
                for sc, dur, x in search(q, s.get("max", 6), s.get("min", .15))[:8]:
                    print("   ", x["id"], "|", round(dur or 0, 1), "s |", (x.get("title") or "")[:60], "|", ",".join(t.get("name", "") for t in (x.get("tags") or [])[:6]))
                time.sleep(1)
        return
    for name, s in spec.items():
        f32 = os.path.join(od, name + ".f32")
        if os.path.exists(f32) and not force:
            print("have", name); continue
        if s.get("id"):
            try:
                x = json.load(urllib.request.urlopen(urllib.request.Request(API + s["id"] + "/", headers=UA), timeout=40))
                hits = [(0, (x.get("duration") or 0) / 1000, x)]
            except Exception as e:
                print("  id fail", e); hits = []
        else:
            hits = search(s["q"], s.get("max", 6), s.get("min", .15))
        if not hits and s.get("q2") and not s.get("id"):
            hits = search(s["q2"], s.get("max", 6), s.get("min", .15))
        ok = False
        for sc, dur, x in hits[:4]:
            mp3 = os.path.join(od, name + ".mp3")
            try:
                urllib.request.urlretrieve(x["url"], mp3)
            except Exception as e:
                print("  dl fail", e); continue
            if convert(mp3, f32):
                credits[name] = {"title": x.get("title"), "creator": x.get("creator"), "license": "CC0", "source": "freesound",
                                 "url": x.get("foreign_landing_url") or x.get("url"), "dur": dur}
                print("got", name, "<-", x.get("title"), round(dur or 0, 2), "s")
                ok = True; break
        if not ok:
            print("MISS", name, "(synth fallback stays)")
        time.sleep(1.2)
    json.dump(credits, open(cp, "w", encoding="utf8"), indent=1, ensure_ascii=False)
    print("SFX_FETCH_DONE")


if __name__ == "__main__":
    main()
