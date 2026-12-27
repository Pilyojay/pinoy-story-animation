---
name: pinoy-story-animation
description: Turns a topic into a finished vertical 2D story cartoon (MP4) with Tagalog voice and captions, for TikTok, Reels or Shorts. Use when the user types a story topic or asks for a kwento, story-time or 2D cartoon video.
---

# Pinoy Story Animation: Claude Skill

The user types only a topic. You write the story, build it, check it and send the MP4.
Do not ask questions first and do not wait for approval of the script. Choose sensible
defaults and say in one line what you chose. Ask only if there is no topic at all.

Defaults: Tagalog as people really speak it, 60 to 90 seconds, 9:16, funny or touching to fit
the topic. Anything the user states (language, length, names, mood, their own script) wins.
If they give a script, keep their words and only split them into lines.

## Steps

0. **Check the scripts.** If `grep -c desk_sleep <skill folder>/scripts/engine.html` prints 0, the installed scripts are older than
   these instructions. Run `git clone --depth 1 https://github.com/Pilyojay/pinoy-story-animation` in the working folder and use the
   `pinoy-story-animation` folder inside it as the skill folder. If that fails, tell the user to install the `.skill` file from that page.
1. **Write the story** using the rules below. Then list, for every line, what the viewer must see: the **object** (and its real size),
   the **body position** (standing, sitting, at a desk, asleep, lying) and the **place**. Build the scenes from that list.
2. **Save it as `story.json`** in the working folder. Read `example.json` in this skill's folder once for the shape.
3. **Check it:** `python3 <skill folder>/scripts/make.py story.json --sheet`
   It lists every mistake (unknown names, overlapping or cut-off characters) or draws one still
   per line into `sheet_1.jpg`, `sheet_2.jpg` and so on. Fix the list until it says "checks passed".
   "LOOK AT THESE" names lines whose words are not in the picture, such as "tulog" with everyone standing. Fix each one
   unless the line only mentions the thing ("hindi ako nakatulog"). It knows common words only, so step 4 still counts.
4. **Look at every sheet** and compare each still with its line and your list from step 1: right person, place, face, body
   position and object; each object the right size beside the person and used the way people use it (a payong covers the head,
   a sleeper's head is down); nothing important covered; the caption readable. With the sound off, a viewer should be able to
   tell what is happening. Fix and repeat step 3.
5. **Add the voice.** Take the first of these that fits:
   - The user attached a recording: go to "Match a recording".
   - ElevenLabs tools are in this session: go to "ElevenLabs".
   - Neither: `python3 <skill folder>/scripts/voice.py story.json --show`. It speaks every line with a free built-in voice
     and writes `voice.wav`. It has a clear foreign accent, so offer ElevenLabs or the user's own recording instead.
6. **Film it:** `python3 <skill folder>/scripts/make.py story.json --audio voice.wav --out <short-title>.mp4`
   Use a 10 minute timeout. Add `--size 1080` only if asked; it is slower.
7. **Look at a few frames of the finished video, then send the MP4** with SendUserFile. In the reply give the title and
   length, say which voice it is and that there is no music, and suggest turning on the AI-generated label when posting.

Later changes: edit only the lines the user means, redo steps 3 to 7, and keep the same cast.

If Playwright is missing, run `pip install playwright --break-system-packages`. If no browser can run,
send the `.html` that make.py writes, which plays the story, and say why there is no MP4.

## ElevenLabs

1. Check the credits left and tell the user if they are too few. A 90 second story uses about 1,300.
2. Pick a voice made for the story's language (search with `fil` for Tagalog) that fits the narrator. Keep it for the user's next stories.
3. Finish the story and stills first. Changing words later costs credits, so settle names and facts before this step.
4. Generate **one take of the whole story** with `eleven_v4`: every `say` in order, word for word, a blank line between scenes, and a few
   tags such as `[nervous]`, `[laughs]`, `[whispering]`, `[shouting]`. End each line with a full stop, comma, ? or ! so there is a pause to find.
5. Download the MP3 from the link the tool returns. If this workspace refuses that site, do not look for a way around it:
   send the silent video as a preview, give the user the download link, ask them to attach the MP3, and wait.
6. Match it (below).

If the user changes a few lines afterwards, record only the new lines as a short clip and add it as a correction.
On the free ElevenLabs plan, tell the user to credit ElevenLabs in the title and not to monetize the video.

## Match a recording

`python3 <skill folder>/scripts/sync.py story.json voice.mp3`

It finds each line in the recording, writes `voice.wav` and sets every line's length, so captions and mouths follow the voice.
Allow 5 to 10 minutes for a long story and run it in the background if the time limit is shorter; the first run downloads about 600 MB from GitHub.
Read the list: a line marked CHECK sounded different from the script, so compare what was heard. For another language, set `STORY_LANG=en` or similar first.

Corrections: put the new lines in a text file, one per row, exactly as in `story.json`, and add the clip:
`sync.py story.json voice.mp3 fix.mp3=fix.txt`. Everything already matched is reused. It names any line that is not recorded yet.

## Built-in voice

In `story.json`, at the top level: `"voice"` is the narrator (default `em_alex`, a man; `ef_dora` is a woman) and `"speed"` is 1.
In `cast`, give each speaking character their own `"voice"` and, if useful, `"speed"` (0.95 for elders). The person telling the
story needs no voice of their own, since they use the narrator's.
Clearest in Tagalog: em_alex, im_nicola, em_santa, pm_alex (men); ef_dora, if_sara, pf_dora (women).
The American voices (am_, af_) are less clear.

- `"say_as": {"jomar":"jomár"}` at the top level fixes a word everywhere. An accent marks the stressed vowel.
  Tagalog spelling hides stress, so check names and pairs such as gábi / gabí and báka / baká.
- `"speak"` on a line gives different words to say than the caption shows, for numbers and abbreviations.
- `"gap"` on a line is the pause after it in seconds (0.22 normally; 0.6 before a payoff).

## Story rules

- **Hook in line 1.** Start in the middle of trouble or with a surprising claim, never with
  "Magandang araw" or "Ito ang kwento ni".
- **Shape:** hook, who and what they want, it gets worse two or three times, turn, payoff. The payoff must
  come from something shown earlier (an object, a habit, a promise). End on it, without a lecture.
- **One narrator**, usually "ako", with short quoted lines from others.
- **Lines are short:** 4 to 11 words, one idea each. 60 seconds is about 24 to 30 lines.
- **New scene every 2 to 4 lines**, so about 8 to 12 scenes a minute. Return to a place only on purpose.
- **Specific over general:** "sampung kilong bigas", not "maraming pasalubong".
- **Two to four characters**, or a group the user names. Each one needs a different hair, top colour and outfit, and keeps them.

Tagalog check, line by line before building:
- Read it as if saying it to a friend. Rewrite anything that sounds translated from English.
- Correct `ng` / `nang`, `din` / `rin`, `daw` / `raw`; use "po" and "opo" to elders.
- Correct kin terms: Kuya, Ate, Tito, Tita, Lolo, Lola, Nanay, Tatay.
- Everyday Taglish is fine (interview, load, late). Spell it one way throughout.
- Keep numbers, names, times and who knows what the same from start to end.

If the topic is factual (history, science, how-to, news), look the facts up first and do not
invent any. Use invented characters, not real private people, and no existing cartoon characters.
When the user names their own friends, make it, and remind them once to ask those friends before posting, above all for a breakup or a secret.

## story.json

```
{ "title": "...",
  "cast": { "leo": { "hair":"side", "skin":"tan", "outfit":"polo", "top":"#2f8f6b", "bottom":"#3a3f55" } },
  "scenes": [ { "place":"house", "time":"rain", "sign":"", "cam":"wide", "fade":false,
      "people": [ {"id":"leo","x":210,"face":1,"mood":"worried","pose":"stand"} ],
      "props":  [ {"type":"sack","x":360,"y":1020,"label":"BIGAS","from":1,"to":3,"enter":"drop"} ],
      "lines":  [ {"say":"Anak, baunin mo ito.","who":"tatay","cam":"close:leo",
                   "set":{"tatay":{"pose":"give","hold":"baon","mood":"happy"}}} ] } ] }
```

**cast**: `hair` short, side, spiky, curly, flat (flat top), curtain (middle part), bald, cap, long, bob, ponytail, bun, pigtails. `hairColor` (grey for
elders). `skin` light, fair, tan, brown, dark. `outfit` polo, shirt, dress, skirt, uniform, barong. `top`, `bottom`,
`shoes`, `capColor` as hex. `glasses`, `beard` (a moustache), `blush`, `apron` true. `size` 1 for adults, 0.72 for children,
0.92 for small elders. `limbs` "skin" for skin-coloured arms and legs.

**place**: port, terminal, house, sala, bedroom, classroom, school, office, street, city, store (sari-sari),
market, farm, beach, hospital, restaurant, jeepney, plain (with `color`).
**time**: day, sunset, night, rain. `sign` is the place label at the top, up to 20 characters, best on
the first visit to a place. `fade` true for a jump in time.

**people**: `x` 120 to 600, at least 210 apart for adults; -200 or 920 is off screen. `face` -1 left, 1 right,
0 front; people talking face each other. For five or more, stand them in two rows: the back row with `"y":-165` and x 190, 375, 560,
the front row with `"y":20` and x 130, 350, 580, all at `size` 0.86. `scale` on a person shrinks them for one scene. In a line's `set`, a new `x` makes the person walk there. Everything
set stays until the scene ends. Put down an object with `"hold":null`.
**mood**: happy, neutral, sad, cry, shock, angry, smug, laugh, worried, love, sleepy.
**pose**: stand, wave, point, give, hold (both hands), cheer, hips, think, cover, phone, pray, sit, desk, desk_sleep, lie.
- `sit` brings its own chair; add `"seat":false` on the person when they sit on something already drawn.
- `desk` is seated at a school or office desk, awake; what they `hold` lies on the desk. `desk_sleep` is head down on the desk with Zzz.
  Put desks at least 270 apart.
- `lie` is lying down, 560 wide, so use x 360 and nobody beside them on the floor. With mood `sleepy` they are asleep with Zzz. On the bed in
  `bedroom`: `"x":250,"y":-245,"scale":0.75`. `face` -1 puts the head on the right.
- mood `sleepy` with `stand` or `sit` is only drowsy and nodding. Someone asleep is `desk_sleep` or `lie`.

**hold** and **props**: umbrella, umbrella_closed, bag, sack, box, food, baon, gift, phone, money, letter, book, flowers, cake, cup, laptop,
diploma, key, heart, table, chair. `hold` may be `{"type":"box","color":"#hex","label":"...","scale":1}`. These are already near real size.
- `umbrella` held is open over the holder's head, on the side they face; keep the holder at x 230 to 490. To share it, give
  `"scale":1.35`, put the holder at x 230 facing the other person at x 490. Someone who walks in with it starts at x -420 or 1140.
- `hold` may also be set in `people`, for someone who has the object from the start of the scene. Holding ends with the scene, so
  set it again in the next one while the story still has the object.
A prop has `x`, `y` (its bottom edge; 1020 is the floor, stay above 1040 so the caption is clear), `scale`, `color`, `label`, `from` and `to`
(line numbers, first is 0), `enter` drop or pop, `behind` true.

**lines**: `who` moves that person's mouth, only for lines they speak aloud. `cam` is wide, `medium:id` or
`close:id`. `d` fixes the seconds; leave it out normally.

**Something not listed:** draw it at real size. A prop or held object takes `"svg"` (shapes around 0,0 as bottom centre,
flat colours; the outline is added). An adult is 560 tall and stands for 165 cm, so **units = real cm x 3.4**: a walis tambo of 100 cm is 340 tall,
a bicycle 170 cm long is 580 long, a dog 50 cm tall is 170. Heads are drawn big (218 wide), so anything worn on or covering the head must be wider
than that. Draw things under 20 cm at 70 to 100 so they can be seen. For a held object, 0,0 is the hand, and `"scale":1` keeps your units.
A held svg is not mirrored: when the holder faces left, wrap it in `<g transform="scale(-1 1)">`. If the story says a thing is
unusually big or small, exaggerate from its real size. A scene takes `"bgSvg"` in place of `place` (720 by 1280, floor from
y 850 down, paint past the edges by 100). Draw it whenever the story names an object that matters; never show the wrong one.

## Directing

- Change something on every line: a mood, a pose, a walk, an object or the camera.
- Moods follow the words of that line. Listeners react too.
- Bodies follow the words too: "tulog" is `desk_sleep` or `lie`, "nakaupo" is `sit`, a class in session is students at `desk` and only the teacher standing.
- Weather, objects and positions carry on until the story changes them: in the rain, whoever has the payong keeps it open over them.
- Use `close:` for shock and for the payoff, `medium:` for one person thinking, wide for the rest.
- Bring in the key object with `drop` or `pop` on the line that names it.
