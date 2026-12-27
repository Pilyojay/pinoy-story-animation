# 🎬 Pinoy Story Animation: Claude Skill

A Claude skill that turns a topic into a vertical 2D story cartoon with Tagalog captions, ready for TikTok, Reels or Shorts.

Type a topic such as "unang sweldo ko". Claude writes the story, animates it, checks every scene and gives you an MP4.

## Install

**Claude app:** download `pinoy-story-animation.skill` from this page and add it under your skills in Claude's settings.

**Claude Code:** copy the `pinoy-story-animation` folder into `~/.claude/skills/`.

Then start a new chat and type a topic.

**Updating from an older version:** install the `.skill` file again so the drawing scripts are updated too.

## Clothes that follow the story

Give each character an age, sex and job, and the skill dresses them for every scene: school uniform in class, home clothes and tsinelas at home, Sunday best at church, toga at graduation. The character keeps the same face, hair and build. `python3 scripts/make.py --list` shows every outfit, job, place and pose.

## Voice

The skill uses the first option available:

1. **Your own recording.** Attach an MP3 of the story and the captions and mouths follow it.
2. **ElevenLabs.** Connect it to Claude and the skill uses a Filipino voice. This spends your ElevenLabs credits.
3. **Built-in voice.** Free, but with a foreign accent.

## What's inside

| File | What it does |
|---|---|
| `SKILL.md` | Instructions for Claude: story rules, characters, places, directing |
| `scripts/engine.html` | The page the story plays in |
| `scripts/engine/wardrobe.js` | Who wears what, and when: outfits, jobs, ages, events |
| `scripts/engine/figure.js` | Draws people: bodies, faces, hair, poses and clothes |
| `scripts/engine/places.js`, `things.js` | Backgrounds, decorations and objects |
| `scripts/engine/stage.js` | Timeline, camera, walking, handoffs, scene changes, captions |
| `scripts/engine/checks.js` | The checks: clothes, words against pictures, hidden or cut-off faces |
| `scripts/make.py` | Checks the story, warns when a line names something the picture doesn't show, draws stills and films the MP4 |
| `scripts/cast.py` | Gives each character a girl or boy voice and lists what each voice reads |
| `scripts/sync.py` | Matches a voice recording to the captions |
| `scripts/voice.py` | The free built-in voice |
| `example.json` | A sample story that uses the main features |
| `tests/jeepney-ride.json` | A test story for driving, doors, knocking and letters |
| `tests/coffee-shop.json` | A test story for the coffee shop, the karinderya and staying seated |
| `tests/voices-and-chairs.json` | A test story for several voices, chairs that stay and steps back |
| `tests/old-format.json` | A story in the older format, to check it still plays |

## Needs

Python 3, Playwright with Chromium, and ffmpeg. The voice tools download their models from GitHub the first time (about 350 MB for the built-in voice, 600 MB for matching a recording).

## Good to know

- The videos have no music.
- Free ElevenLabs audio needs credit and can't be monetized. Check their current terms.
- Label the video as AI-generated when you post it.
- Ask your friends before you make a story about them.

## License

MIT
