#!/usr/bin/env python3
"""cast.py story.json : who speaks with which ElevenLabs voice. Each character who says a line aloud ("who") gets a girl or boy
voice; the narrator reads the rest. Writes voice_<name>.txt for every voice (its lines, one per row) and voices.json.
Record each text as one take with that voice, then: sync.py story.json paolo.mp3=voice_paolo.txt bea.mp3=voice_bea.txt ...
In story.json, all optional: "teller" is the cast id of whoever says "ako" (they use the narrator's voice), "voice" at the top level
or on a cast member names a voice, and "one_voice": true gives everything to the narrator."""
import glob, json, os, re, sys
# Filipino voices in the ElevenLabs library: n narrator (man, woman), m and f for characters, me and fe for elders
ELEVEN = {"n": [("nGQEJmfdSCp6IdIOsyhO","Paolo"), ("dnAENevCsYcH48CLVbqv","Trisha")],
 "m": [("XfrpynvzEP8gcG1UgOVl","Luigi"), ("4RDo9HA0CfaEBwutX76M","Papacoy"), ("PU0XItgzyyu0BQV8GHRX","Rey Mark")],
 "f": [("WWjStfhmh4HIKlVxkeVK","Bea"), ("N7i46dewZVCb3btZskAp","Liza"), ("6LW3c1KIrbSiLq6DZ0tr","Nene")],
 "me": [("amWkAwuLby5AbYoVjuYw","Ramon")], "fe": [("YO4FCJWLoJBiKbw204V3","Aila")]}
# the free voices of voice.py
KOKORO = {"n": ["em_alex","ef_dora"], "m": ["im_nicola","pm_alex","em_santa"], "f": ["ef_dora","if_sara","pf_dora"], "me": [], "fe": []}
MOST = 5  # voices in one video
FEMALE = "long bob ponytail bun pigtails wavy bangs braids".split()
sex = lambda c: c.get("sex") or ("f" if c.get("hair") in FEMALE or c.get("outfit") in ("dress","skirt") else "m")
builtin = lambda v: bool(re.fullmatch(r"[a-z]{2}_[a-z]+", v or ""))
eleven = lambda v: bool(v) and not builtin(v)

def voices(story, mine):
    """(narrator, {cast id: voice}). mine tells which "voice" values belong to this set: builtin or eleven."""
    pool = KOKORO if mine is builtin else {k: [x[0] for x in v] for k, v in ELEVEN.items()}; cast = story["cast"]
    own = lambda c: c["voice"] if mine(c.get("voice")) else None; me = cast.get(story.get("teller"))
    nar = own(story) or (me and own(me)) or pool["n"][1 if me and sex(me) == "f" else 0]; size = {}; got = {}
    for s in story["scenes"]:
        for l in s["lines"]:
            if l.get("who") in cast: size[l["who"]] = size.get(l["who"], 0) + len(l["say"])
    if story.get("one_voice"): return nar, {k: nar for k in size}
    if me: got[story["teller"]] = nar
    for k in size:  # voices named in the story come first
        if k not in got and own(cast[k]): got[k] = own(cast[k])
    used = {nar, *got.values()}
    for k in sorted(size, key=lambda k: -size[k]):
        if k in got: continue
        c = cast[k]; x = sex(c); opts = (pool[x+"e"] if c.get("age") == "elder" else []) + pool[x]
        free = next((v for v in opts if v not in used), None)
        got[k] = free if free and len(used) < MOST else next((v for v in opts if v in used and v != nar), None) or free or opts[0]; used.add(got[k])
    return nar, got

def main():
    path = sys.argv[1]; st = json.load(open(path, encoding="utf-8")); d = os.path.dirname(os.path.abspath(path)); nar, mine = voices(st, eleven)
    name = {i: n for v in ELEVEN.values() for i, n in v}; by = {nar: ([], [])}; L = [l for s in st["scenes"] for l in s["lines"]]
    for i, l in enumerate(L):
        v = mine.get(l.get("who"), nar); p = by.setdefault(v, ([], [])); p[0].append(i); who = l["who"] if l.get("who") in mine else "narrator"
        if who not in p[1]: p[1].append(who)
    out = []; made = [f for f in glob.glob(d + "/voices.json")]
    if made:  # lists from an earlier run
        for p in json.load(open(made[0], encoding="utf-8")):
            if os.path.exists(f'{d}/{p["file"]}'): os.remove(f'{d}/{p["file"]}')
    for v, (nums, who) in by.items():
        if not nums: continue
        words = [L[i].get("speak", L[i]["say"]).strip() for i in nums]; f = "voice_" + re.sub(r"\W+", "_", name.get(v, v)).lower() + ".txt"
        open(f"{d}/{f}", "w", encoding="utf-8").write("\n".join(words) + "\n"); out.append({"voice": v, "name": name.get(v, v), "who": who, "file": f, "lines": nums})
        print(f'{name.get(v, "voice")} {v}  for {", ".join(who)}: {len(words)} lines, about {sum(len(w)+2 for w in words)} credits, {f}')
    json.dump(out, open(d + "/voices.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
