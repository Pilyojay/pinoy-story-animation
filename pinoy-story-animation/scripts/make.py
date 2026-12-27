#!/usr/bin/env python3
"""make.py story.json [--sheet] [--out name.mp4] [--audio voice.m4a] [--fps 24] [--size 720|1080]
--sheet : check the story, say who wears what, and draw one still per line into sheet_1.jpg, sheet_2.jpg ...
--list  : print every job, event, outfit, place, pose, mood, hair and thing the engine knows (needs no story)
default : film the story to MP4, plus name.srt and name.html beside it."""
import argparse, json, os, re, shutil, subprocess, sys, tempfile, math
from multiprocessing import Process
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PARTS = ["base", "wardrobe", "things", "figure", "places", "stage", "checks"]  # scripts/engine/*.js, in this order

def engine(story):
    """one self-contained page: the shell, the engine parts and the story"""
    read = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
    page = re.sub(r"/\*ENGINE:.*?\*/", lambda _: "\n".join(read("engine", n + ".js") for n in PARTS), read("engine.html"), count=1, flags=re.S)
    return page.replace("/*STORY*/null", json.dumps(story, ensure_ascii=False).replace("<", "\\u003c"), 1)

def page_for(p, html, scale):
    path = shutil.which("google-chrome") or shutil.which("chromium")
    try: b = p.chromium.launch()
    except Exception: b = p.chromium.launch(executable_path=path)
    pg = b.new_page(viewport={"width": 360, "height": 640}, device_scale_factor=scale)
    pg.goto("file://" + html + "#film")
    return b, pg

def film(html, scale, fps, a, b, out):
    ff = subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-c:v","mjpeg","-framerate",str(fps),"-i","-",
        "-c:v","libx264","-preset","veryfast","-crf","19","-pix_fmt","yuv420p","-r",str(fps),out], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        br, pg = page_for(p, html, scale)
        for i in range(a, b):
            pg.evaluate("t=>frame(t)", i / fps)
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        br.close()
    ff.stdin.close()
    if ff.wait(): sys.exit("ffmpeg failed")

def stamp(t): return "%02d:%02d:%02d,%03d" % (t//3600, t%3600//60, t%60, t*1000%1000)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("story", nargs="?"); ap.add_argument("--list", action="store_true"); ap.add_argument("--sheet", action="store_true")
    ap.add_argument("--out", default="story.mp4"); ap.add_argument("--audio"); ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--size", type=int, default=720, choices=[720,1080]); a = ap.parse_args()
    if a.list:
        with sync_playwright() as p, tempfile.TemporaryDirectory() as td:
            f = td + "/list.html"; open(f, "w", encoding="utf-8").write(engine(None)); br, pg = page_for(p, f, 1)
            for k, v in pg.evaluate("()=>LIST").items():
                print(f"\n{k}:", ", ".join(v) if isinstance(v, list) else "".join(f"\n  {n:14} {d}" for n, d in v.items()))
            br.close()
        return
    if not a.story: ap.error("give a story.json")
    story = json.load(open(a.story, encoding="utf-8"))
    base = os.path.splitext(os.path.abspath(a.out))[0]; html = base + ".html"
    def write():
        open(html, "w", encoding="utf-8").write(engine(story))
    write()
    def info():
        with sync_playwright() as p:
            br, pg = page_for(p, html, 1); r = pg.evaluate("()=>({err:window.ERR,info:window.INFO})"); br.close(); return r
    r = info()
    if r["err"]: print("FIX THESE:\n- " + "\n- ".join(r["err"])); sys.exit(1)
    if a.audio:  # stretch line lengths so the story lasts as long as the voice
        d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",a.audio]))
        L = r["info"]["lines"]; k = d / L[-1][1]; i = 0
        for s in story["scenes"]:
            for l in s["lines"]:
                if "d" not in l or k != 1: l["d"] = round((L[i][1]-L[i][0])*k, 3)
                i += 1
        write(); r = info()
    dur = r["info"]["dur"]; print("checks passed; %.1f seconds, %d lines" % (dur, len(r["info"]["lines"])))
    if a.sheet: print("WARDROBE (does each one fit the person, the place and the story?)\n  " + "\n  ".join(r["info"]["wardrobe"]))
    for title, k in (("CLOTHES TO FIX", "dress"), ("LOOK AT THESE (fix, unless the line only mentions it)", "look")):
        if r["info"][k]: print(title + ":\n- " + "\n- ".join(r["info"][k]))
    if a.sheet:
        with sync_playwright() as p, tempfile.TemporaryDirectory() as td:
            br, pg = page_for(p, html, 1); m = r["info"]["mids"]
            bad = []
            for i,(t,n) in enumerate(m):
                bad += pg.evaluate("t=>audit(t)", t); pg.screenshot(path=f"{td}/{i:03d}.jpg", type="jpeg", quality=88)
            br.close()
            if bad: print("HIDDEN OR CUT OFF:\n- " + "\n- ".join(bad))
            for f in range(1, 99):
                q = f"{os.path.dirname(base)}/sheet_{f}.jpg"
                if os.path.exists(q): os.remove(q)
            for s in range(0, len(m), 10):
                q = f"{os.path.dirname(base)}/sheet_{s//10+1}.jpg"
                subprocess.run(["ffmpeg","-y","-loglevel","error","-start_number",str(s),"-i",f"{td}/%03d.jpg","-vf","tile=5x2:padding=6","-frames:v","1",q], check=True)
                print(q, "lines", ", ".join(x[1] for x in m[s:s+10]))
        return
    n = math.ceil(dur*a.fps); k = min(max(os.cpu_count() or 1, 1), 4); cut = [n*i//k for i in range(k+1)]
    with tempfile.TemporaryDirectory() as td:
        ps = [Process(target=film, args=(html, a.size/360, a.fps, cut[i], cut[i+1], f"{td}/{i}.mp4")) for i in range(k)]
        [x.start() for x in ps]; [x.join() for x in ps]
        if any(x.exitcode for x in ps): sys.exit("filming failed")
        open(f"{td}/l.txt","w").write("".join(f"file '{td}/{i}.mp4'\n" for i in range(k)))
        c = ["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",f"{td}/l.txt"]
        if a.audio: c += ["-i",a.audio,"-c:a","aac","-b:a","160k"]
        subprocess.run(c + ["-c:v","copy","-movflags","+faststart",base+".mp4"], check=True)
    with open(base+".srt","w",encoding="utf-8") as f:
        for i,(s,e,t) in enumerate(r["info"]["lines"],1): f.write(f"{i}\n{stamp(s)} --> {stamp(e)}\n{t}\n\n")
    print("made", base+".mp4", base+".srt", base+".html")
main()
