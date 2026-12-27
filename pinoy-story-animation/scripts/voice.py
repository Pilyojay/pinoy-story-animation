#!/usr/bin/env python3
"""voice.py story.json : speak every line, write voice.wav, and save each line's length into story.json.
Then film with: make.py story.json --audio voice.wav --out name.mp4"""
import json, os, re, subprocess, sys, unicodedata, urllib.request
import numpy as np
from cast import builtin, voices
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
DIR = os.path.expanduser("~/.cache/kokoro"); SR = 24000
VOICES = "em_alex im_nicola em_santa pm_alex am_michael am_puck am_fenrir am_adam am_eric am_onyx bm_george ef_dora if_sara pf_dora af_heart af_bella af_sarah af_sky".split()
# stress marks for common words; add others in story.json as "say_as": {"word": "wórd"}
MARK = """akó ikáw siyá kamí tayó silá kayó hindî isá isáng dalawá dalawáng tatló tatlóng apát limá limáng ánim pitó waló walóng siyám sampû sampúng líbo líbong
anák nánay tátay kúya áte lólo lóla títo títa ápo gustó bágo bágong mulâ walâ kasí namán palá kayâ dáti ngayón kahápon búkas áraw gabí umága tangháli
háting báhay loób labás paglabás pag-uwî uwî doón diyán díto ditó iyán iyón iyóng itó iníyo inyó iyó kaniyá ánim únang úna sweldo swéldo naúbos ubós
nagsisísi inabót sóbre píso sinalúbong bilhín bilí bumilí makabilí matagál bukambibíg háwak tapós biglâ biglâng kumáin káin napansín tsinélas tinalían alámbre
susunód binalík balík dumirétso paléngke nagbáyad báyad kuryénte bigás úlam páres dámi marámi pára umiyák iyák kinúha aparadór nag-ípon ípon
sinábi sábi pumuntá puntá tumakbó takbó umuwî nakíta kíta malakí maliít magandá pángit masayá malungkót galít tákot gulát nagulát pagkáin péra trabáho
kaibígan kapitbáhay eskwéla maéstra títser láhat síno saán kailán bákit paáno anó alám álam mahál salámat pasénsya sandalî mulî peró pero síge tálaga talagá
nawalâ naiwán bumalík lumabás pumások tumáwag táwag tumáwa táwa sumigáw naghintáy hintáy matandâ báta babáe laláki pangálan búhay patáy
lakás isáng-isá kasáma máma álas síngko ótso úna-úna hulî hulíng umulán ulán dyip jíp tindáhan simbáhan daán maínit malamíg gútom gutóm busóg pagód""".split()
SPECIAL = {"ng":"naŋ","mga":"maŋˈa","siya":"sjˈa","niya":"nijˈa","ma'am":"mˈam","po":"pˈoʔ","yung":"juŋ","ay":"aj","at":"at","sa":"sa","ang":"aŋ","na":"na","ni":"ni","si":"si","ko":"ko","mo":"mo","ka":"ka","ba":"ba","lang":"laŋ","may":"maj","din":"din","rin":"ɾin","kay":"kaj","nay":"nˈaj","tay":"tˈaj","pre":"pɾˈe"}
ENGLISH = set("cellphone video call online load late interview boss office manager text chat post viral live selfie laptop computer internet wifi delivery rider order grab taxi bus jeep jeepney wallet phone charger school teacher project exam grades crush date break girlfriend boyfriend message seen block mall sale budget promo airport flight visa abroad hospital doctor nurse shift overtime resign business customer picture camera game team coach basketball bag box keys door room gift cake ice cream coffee burger pizza shop store guard driver traffic parking motor app password account cash card load signal update online birthday party surprise happy sorry thank you okay love bye hello".split())
plain = lambda s: "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn" or c == "\u0303")
LEX = {plain(w): w for w in MARK}
CONS = [("ng","ŋ"),("ts","ʧ"),("ch","ʧ"),("sh","ʃ"),("dy","ʤ"),("sy","ʃ"),("ny","ɲ"),("n\u0303","ɲ"),("ll","lj"),("qu","k"),("j","ʤ"),("y","j"),("r","ɾ"),("c","k"),("q","k"),("v","b"),("z","s"),("x","ks"),("f","f"),("g","ɡ")]
def word(w):
    """Tagalog spelling to sounds. An acute or circumflex marks stress; grave or circumflex adds a glottal stop at the end."""
    n = unicodedata.normalize("NFD", w); seg = []; i = 0; stress = None; stop = False
    while i < len(n):
        c = n[i]
        if c in "aeiou":
            m = n[i+1] if i+1 < len(n) and n[i+1] in "\u0301\u0302\u0300" else ""
            if m in ("\u0301","\u0302") and m: stress = len(seg)
            if m in ("\u0302","\u0300") and m and i+2 >= len(n): stop = True
            seg.append((c, True)); i += 1 + bool(m); continue
        if c in "-'": seg.append(("ʔ", False)) if i+1 < len(n) and n[i+1] in "aeiou" else None; i += 1; continue
        for a, b in CONS:
            if n.startswith(a, i): seg.append((b, False)); i += len(a); break
        else: seg.append((c, False)); i += 1
    v = [k for k, s in enumerate(seg) if s[1]]
    if not v: return "".join(s[0] for s in seg)
    if stress is None:  # open second-to-last syllable takes the stress, otherwise the last
        stress = v[-1] if len(v) < 2 or v[-1]-v[-2] > 2 else v[-2]
    out = []
    for k, (s, isv) in enumerate(seg):
        if isv and k and seg[k-1][1]: out.append("ʔ")
        if isv and k == stress: out.append("ˈ")
        out.append(s)
    return "".join(out) + ("ʔ" if stop else "")
def sounds(text, extra, en):
    out = []
    for tok in re.findall(r"[^\W\d_]+(?:['’-][^\W\d_]+)*|[.,!?…:;]", unicodedata.normalize("NFC", text.lower())):
        if not tok[0].isalpha(): out.append(("p", {"…":"...",":":",",";":","}.get(tok, tok))); continue
        tok = tok.replace("’","'"); key = plain(tok)
        if key in extra: tok = extra[key]
        if tok.startswith("/"): r = tok.strip("/")
        elif key in SPECIAL and key not in extra: r = SPECIAL[key]
        elif key in ENGLISH and key not in extra: r = en(key)
        elif key.startswith("nag-") and key[4:] in ENGLISH: r = "naɡ" + en(key[4:])
        elif key.startswith("mag-") and key[4:] in ENGLISH: r = "maɡ" + en(key[4:])
        else: r = word(LEX.get(key, tok) if tok == key else tok)
        out.append(("w", r))
    s = ""  # the voices say a glottal stop as "t", so it is left out
    for k, r in out: s += r if k == "p" else (" " if s else "") + r
    return s.replace("ʔ", "")
def main():
    try: from kokoro_onnx import Kokoro; import soundfile as sf
    except ImportError:
        subprocess.check_call([sys.executable,"-m","pip","install","-q","--break-system-packages","kokoro-onnx","soundfile"])
        from kokoro_onnx import Kokoro; import soundfile as sf
    os.makedirs(DIR, exist_ok=True)
    for f in ("kokoro-v1.0.onnx","voices-v1.0.bin"):
        p = f"{DIR}/{f}"
        if not os.path.exists(p):
            print("downloading", f); urllib.request.urlretrieve(BASE+f, p+".part"); os.rename(p+".part", p)
    path = sys.argv[1]; st = json.load(open(path, encoding="utf-8")); k = Kokoro(f"{DIR}/kokoro-v1.0.onnx", f"{DIR}/voices-v1.0.bin")
    known = set(k.get_voices()); extra = {plain(a.lower()): b for a, b in st.get("say_as", {}).items()}
    en = lambda w: k.tokenizer.phonemize(w, "en-us").strip()
    nar, mine = voices(st, builtin); parts = []; show = "--show" in sys.argv
    for s in st["scenes"]:
        for l in s["lines"]:
            c = st["cast"].get(l.get("who"), {}); v = mine.get(l.get("who"), nar)
            if v not in known: sys.exit(f'voice "{v}" is not one of: ' + ", ".join(VOICES))
            digits = re.search(r"\d", l.get("speak", l["say"]))
            if digits: sys.exit(f'Write the number as words, or add "speak": {l["say"]}')
            ph = sounds(l.get("speak", l["say"]), extra, en)
            if show: print(l["say"], "|", ph)
            a, sr = k.create(ph, voice=v, speed=c.get("speed", st.get("speed", 1.0)) if l.get("who") else st.get("speed", 1.0), is_phonemes=True)
            on = np.flatnonzero(np.abs(a) > .012); a = a[max(0, on[0]-600): on[-1]+1800]
            a = a * min(6, .09/ (np.sqrt(np.mean(a**2))+1e-6)); a = np.tanh(a*1.1)/1.1
            n = int(round((len(a)/SR + l.get("gap", .22))*24))*1000  # whole film frames
            parts.append(np.pad(a, (0, max(0, n-len(a))))[:n]); l["d"] = round(n/SR, 5)
    out = os.path.join(os.path.dirname(os.path.abspath(path)), "voice.wav"); w = np.concatenate(parts); sf.write(out, w, SR)
    json.dump(st, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("made", out, "%.1f seconds" % (len(w)/SR))
if __name__ == "__main__": main()
