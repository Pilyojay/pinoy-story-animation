#!/usr/bin/env python3
"""sync.py story.json voice.mp3 [fix1.mp3=fix1.txt ...]
Finds every story line inside a recorded narration, writes voice.wav and saves each line's length in story.json.
A clip that holds only some lines (a correction) takes "=file.txt": its lines, one per row, written exactly as in story.json.
Later clips replace the same lines of earlier ones. Timings are kept in <clip>.lines.json, so a second run is quick."""
import difflib, hashlib, json, os, re, subprocess, sys, tarfile, urllib.request
import numpy as np
try: import sherpa_onnx, soundfile as sf
except ImportError:
    subprocess.check_call([sys.executable,"-m","pip","install","-q","--break-system-packages","sherpa-onnx","soundfile"])
    import sherpa_onnx, soundfile as sf
DIR = os.path.expanduser("~/.cache/whisper-small"); M = DIR + "/sherpa-onnx-whisper-small/small-"
URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2"
LANG = os.environ.get("STORY_LANG", "tl"); SR = 44100
plain = lambda s: re.sub(r"[^\w]|_", "", s.lower())
like = lambda a, b: difflib.SequenceMatcher(None, plain(a), plain(b), autojunk=False).ratio()

def wav(src, rate):
    out = f"{src}.{rate}.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",src,"-ac","1","-ar",str(rate),out], check=True)
    a = sf.read(out, dtype="float32")[0]; os.remove(out); return a

def find(clip, lines):
    """[[line, start, end], ...]: tries pauses as line breaks and keeps the split that sounds most like the script."""
    if not os.path.exists(M + "tokens.txt"):
        print("downloading the speech recognizer (about 600 MB, once)", flush=True); os.makedirs(DIR, exist_ok=True)
        t = DIR + "/m.tar.bz2"; urllib.request.urlretrieve(URL, t); tarfile.open(t).extractall(DIR); os.remove(t)
    a = wav(clip, 16000); T = len(a) / 16000
    e = np.array([np.sqrt(np.mean(a[i:i+400]**2)) for i in range(0, len(a)-400, 160)])
    q = np.append(e < max(.006, np.percentile(e, 95)*.05), False); cuts = [(0, 0)]; i = 0
    while i < len(q):
        j = i
        while q[j]: j += 1
        if j - i >= 9 and i*.01 > .3 and j*.01 < T-.3: cuts.append((i*.01, j*.01))
        i = max(j, i) + 1
    cuts.append((T, T)); n = len(cuts); memo = {}
    r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+"encoder.int8.onnx", decoder=M+"decoder.int8.onnx",
        tokens=M+"tokens.txt", language=LANG, num_threads=max(2, os.cpu_count() or 2))
    def hear(i, j):
        if (i, j) not in memo:
            x = a[int(max(0, cuts[i][1]-.08)*16000):int((cuts[j][0]+.1)*16000)]; s = r.create_stream()
            s.accept_waveform(16000, np.pad(x, (3000, 10000))); r.decode_stream(s); memo[i, j] = s.result.text.strip()
        return memo[i, j]
    talk = lambda i, j: sum(cuts[k+1][0]-cuts[k][1] for k in range(i, j))
    rate = sum(map(len, lines)) / talk(0, n-1); best = {0: (0, [0])}
    for k, l in enumerate(lines):
        new = {}; want = len(l) / rate
        for i, (score, path) in best.items():
            for j in range(i+1, min(n, i+7)):
                s = talk(i, j)
                if (k == len(lines)-1) != (j == n-1) or not .4*want-.2 < s < 2.2*want+.5: continue
                v = score + (1-like(l, hear(i, j)))*3 + abs(np.log(s/want))*.6
                if j not in new or v < new[j][0]: new[j] = (v, path+[j])
        best = dict(sorted(new.items(), key=lambda x: x[1][0])[:4])
        if not best: sys.exit(f'{clip}: lost the script at "{l}". Is that line in the recording, with a pause around it?')
        if k % 10 == 9: print(f"{k+1} of {len(lines)} lines", flush=True)
    p = best[n-1][1]; out = []; st = 0
    for k, l in enumerate(lines):
        j = p[k+1]; end = T if j == n-1 else max(cuts[j][0]+.02, cuts[j][1]-.08); h = hear(p[k], j); m = like(l, h)
        print("%s %6.2f  %s%s" % ("ok   " if m > .75 else "CHECK", st, l, "" if m > .75 else "   heard: "+h)); out.append([l, st, end]); st = end
    return out

def main():
    path = sys.argv[1]; story = json.load(open(path, encoding="utf-8")); L = [l for s in story["scenes"] for l in s["lines"]]
    say = lambda l: l.get("speak", l["say"]); bank = {}; loud = None
    for arg in sys.argv[2:]:
        clip, _, txt = arg.partition("=")
        words = [x.strip() for x in open(txt, encoding="utf-8") if x.strip()] if txt else [say(l) for l in L]
        key = hashlib.md5(open(clip, "rb").read()).hexdigest(); cache = clip + ".lines.json"; old = {}
        if os.path.exists(cache): old = json.load(open(cache, encoding="utf-8"))
        if old.get("key") == key and (not txt or [x[0] for x in old["lines"]] == words): seg = old["lines"]
        else: seg = find(clip, words); json.dump({"key": key, "lines": seg}, open(cache, "w", encoding="utf-8"), ensure_ascii=False)
        a = wav(clip, SR); rms = np.sqrt(np.mean(a[np.abs(a) > .02]**2)); loud = loud or rms
        new = {}
        for l, s, e in seg: new.setdefault(l, []).append(a[int(s*SR):int(e*SR)] * loud / rms)
        bank.update(new)
    miss = [say(l) for l in L if say(l) not in bank]
    if miss: sys.exit("NOT RECORDED YET, make a clip with these lines:\n" + "\n".join(miss))
    out = []; used = {}
    for l in L:
        t = say(l); k = used.get(t, 0); used[t] = k+1; x = bank[t][min(k, len(bank[t])-1)].copy(); f = min(220, len(x)//2)
        x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); l["d"] = len(x)/SR; out.append(x)
    w = os.path.join(os.path.dirname(os.path.abspath(path)), "voice.wav"); sf.write(w, np.clip(np.concatenate(out), -1, 1), SR)
    json.dump(story, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("made", w, "%.1f seconds" % sum(l["d"] for l in L))
main()
