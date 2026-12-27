#!/usr/bin/env python3
"""sync.py story.json voice.mp3 [fix1.mp3=fix1.txt ...]
Finds every story line inside a recorded narration, writes voice.wav and saves each line's length in story.json.
A clip that holds only some lines (a correction) takes "=file.txt": its lines, one per row, written exactly as in story.json.
With one clip per voice (see cast.py) each clip takes its own list: paolo.mp3=voice_paolo.txt bea.mp3=voice_bea.txt.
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

def level(x):
    """loudness of the spoken part"""
    F = SR//50; v = (x[:len(x)//F*F].reshape(-1, F)**2).mean(1) if len(x) >= F else np.array([1e-9])
    return float(np.sqrt(v[v > v.max()*.01].mean())) if v.max() > 1e-9 else .1
def speech(x):
    """first and last sample that is not a pause"""
    F = SR//100; v = np.sqrt((x[:len(x)//F*F].reshape(-1, F)**2).mean(1)); on = np.flatnonzero(v > max(.004, np.percentile(v, 95)*.05))
    return (on[0]*F, (on[-1]+1)*F) if len(on) else (0, len(x))
def weave(story, clips, ref=0):
    """several voices: every line from its own speaker's clip, in story order. clips: [(sound, [[words, start, end], ...], story line numbers)].
    Lines one voice says straight after each other are never cut apart; a new speaker gets a breath first. One take can hold a shout and
    a murmur 13 dB apart, so each line is brought most of the way to the narrator's usual loudness."""
    L = [l for s in story["scenes"] for l in s["lines"]]; scene = [i for i, s in enumerate(story["scenes"]) for _ in s["lines"]]; seg = {}
    for n, (a, found, nums) in enumerate(clips):
        for i, (num, (_, s, e)) in enumerate(zip(nums, found)): seg[num] = (n, i, a[int(s*SR):int(e*SR)])
    to = np.median([level(x) for n, _, x in seg.values() if n == ref]); out = []; was = None
    on = lambda i: i+1 in seg and seg[i+1][0] == seg[i][0] and seg[i+1][1] == seg[i][1]+1
    for i, l in enumerate(L):
        x = seg[i][2].copy(); s, e = speech(x); head = i > 0 and on(i-1); g = float(np.clip((to/level(x))**.85, .35, 2.5)); a = 0 if head else max(0, s-int(.06*SR))
        z = len(x) if on(i) else min(len(x), e+int(.14*SR)); x = x[a:z]; k = min(int(.03*SR), len(x)); gain = np.full(len(x), g)
        if head: gain[:k] = np.linspace(was, g, k)
        x = x*gain; f = min(int(.012*SR), len(x)//2); was = g
        if not head: x[:f] *= np.linspace(0, 1, f)
        if not on(i): x[-f:] *= np.linspace(1, 0, f)
        rest = l.get("gap", .3 if i == len(L)-1 else 0 if on(i) else .42 if scene[i+1] != scene[i] else .24)
        x = np.concatenate([x, np.zeros(int(rest*SR))]); m = np.abs(x); x = np.where(m < .7, x, np.sign(x)*(.7+.28*np.tanh((m-.7)/.28))); l["d"] = len(x)/SR; out.append(x)
    return out

def main():
    path = sys.argv[1]; story = json.load(open(path, encoding="utf-8")); L = [l for s in story["scenes"] for l in s["lines"]]
    say = lambda l: l.get("speak", l["say"]); bank = {}; loud = None; clips = []; ref = 0
    plan = os.path.join(os.path.dirname(os.path.abspath(path)), "voices.json"); plan = {p["file"]: p["lines"] for p in json.load(open(plan, encoding="utf-8"))} if os.path.exists(plan) else {}
    many = any(os.path.basename(a.partition("=")[2]) in plan for a in sys.argv[2:])
    for arg in sys.argv[2:]:
        clip, _, txt = arg.partition("=")
        words = [x.strip() for x in open(txt, encoding="utf-8") if x.strip()] if txt else [say(l) for l in L]
        key = hashlib.md5(open(clip, "rb").read()).hexdigest(); cache = clip + ".lines.json"; old = {}
        if os.path.exists(cache): old = json.load(open(cache, encoding="utf-8"))
        if old.get("key") == key and (not txt or [x[0] for x in old["lines"]] == words): seg = old["lines"]
        else: seg = find(clip, words); json.dump({"key": key, "lines": seg}, open(cache, "w", encoding="utf-8"), ensure_ascii=False)
        a = wav(clip, SR); rms = np.sqrt(np.mean(a[np.abs(a) > .02]**2)); loud = loud or rms
        if many:
            nums = plan.get(os.path.basename(txt))
            if nums is not None and [say(L[i]) if i < len(L) else None for i in nums] != words: sys.exit(f"{txt} no longer matches the story: run cast.py again, and record that voice again if its words changed")
            if nums is None:  # a correction: it belongs to the lines with these words, in story order
                free = list(range(len(L))); nums = []
                for w in words:
                    i = next((i for i in free if say(L[i]) == w), None)
                    if i is None: sys.exit(f'{txt}: "{w}" is not a line of the story')
                    free.remove(i); nums.append(i)
            ref = len(clips) if plan.get(os.path.basename(txt)) and 0 == list(plan).index(os.path.basename(txt)) else ref; clips.append((a, seg, nums)); continue
        new = {}
        for l, s, e in seg: new.setdefault(l, []).append(a[int(s*SR):int(e*SR)] * loud / rms)
        bank.update(new)
    have = {i for c in clips for i in c[2]}; miss = [say(l) for i, l in enumerate(L) if (i not in have if many else say(l) not in bank)]
    if miss: sys.exit("NOT RECORDED YET, make a clip with these lines:\n" + "\n".join(miss))
    out = weave(story, clips, ref) if many else []; used = {}
    for l in [] if many else L:
        t = say(l); k = used.get(t, 0); used[t] = k+1; x = bank[t][min(k, len(bank[t])-1)].copy(); f = min(220, len(x)//2)
        x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); l["d"] = len(x)/SR; out.append(x)
    w = os.path.join(os.path.dirname(os.path.abspath(path)), "voice.wav"); sf.write(w, np.clip(np.concatenate(out), -1, 1), SR)
    json.dump(story, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("made", w, "%.1f seconds" % sum(l["d"] for l in L))
main()
