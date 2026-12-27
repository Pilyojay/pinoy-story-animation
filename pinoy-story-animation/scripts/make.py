#!/usr/bin/env python3
"""make.py story.json [--sheet] [--out name.mp4] [--audio voice.m4a] [--fps 24] [--size 720|1080]
--sheet : check the story and draw one still per line into sheet_1.jpg, sheet_2.jpg ...
default : film the story to MP4, plus name.srt and name.html beside it."""
import argparse, json, os, re, shutil, subprocess, sys, tempfile, math
from multiprocessing import Process
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))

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
    ap = argparse.ArgumentParser(); ap.add_argument("story"); ap.add_argument("--sheet", action="store_true")
    ap.add_argument("--out", default="story.mp4"); ap.add_argument("--audio"); ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--size", type=int, default=720, choices=[720,1080]); a = ap.parse_args()
    story = json.load(open(a.story, encoding="utf-8"))
    base = os.path.splitext(os.path.abspath(a.out))[0]; html = base + ".html"
    def write():
        s = json.dumps(story, ensure_ascii=False).replace("<", "\\u003c")
        open(html, "w", encoding="utf-8").write(open(os.path.join(HERE,"engine.html"), encoding="utf-8").read().replace("/*STORY*/null", s, 1))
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
    if r["info"]["look"]: print("LOOK AT THESE (fix, unless the line only mentions it):\n- " + "\n- ".join(r["info"]["look"]))
    if a.sheet:
        with sync_playwright() as p, tempfile.TemporaryDirectory() as td:
            br, pg = page_for(p, html, 1); m = r["info"]["mids"]
            for i,(t,n) in enumerate(m):
                pg.evaluate("t=>frame(t)", t); pg.screenshot(path=f"{td}/{i:03d}.jpg", type="jpeg", quality=88)
            br.close()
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
