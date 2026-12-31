---
name: short-explainer-video
description: Make short narrated explainer videos (10-60 s MP4) that are easy to follow and have a real visual style, drawn entirely in code with HTML/SVG, Playwright and ffmpeg. Ships six tested styles (flat colour fields, ink notes, blueprint, isometric, paper cut, night graph), a voice-timed engine and a layout checker. Use whenever someone asks for an explainer, a video that explains how a repo, system, protocol, product or idea works, a motion graphics clip, an animated diagram as video, or says their generated video looks like slides or AI slop, even if they never say "explainer". Also for Vietnamese requests such as "làm video giải thích", "video ngắn giới thiệu", "video minh hoạ". Not for editing filmed footage, talking heads or photorealistic video.
---

# Short explainer video

A viewer should be able to repeat one idea after one viewing. Generated videos usually fail at that by being slides: a title, small cards on a pale background, captions repeating the voice, then a fade to the next one. This skill replaces that with one stage on which a real example changes while a voice explains it.

A one-line request is enough to start. Choose sensible defaults, say what you chose, and make the video. Ask only if you cannot tell what is being explained.

## 1. Find the material

- Read the real thing: source, config, logs, docs. Run it if that is cheap and safe, and show its true output. Specific material is what stops a video looking generic.
- Check every technical claim that will be spoken or shown. If the user's own material looks wrong, use the correct version and tell them.
- Write down **the one sentence** the viewer should remember, and **one concrete example** that can travel through the whole video (one schema, one login, one order).
- Use reserved values for invented data: `example.com`, `192.0.2.x`.

## 2. Pick a style

Read `references/styles.md`, then open the preview images in `assets/previews/` for the one or two that fit. If the user supplied a reference video, extract about 16 frames and study its layout, palette, type size and rhythm; start from the nearest bundled style and take over the principles, not the content or characters.

Match style to what the idea *does*: things transform → flat fields; a story with people or places → ink notes or paper cut; a machine with parts and routes → blueprint; layers or physical flow → isometric; one path among many, maths, search → night graph.

## 3. Write the voice first

Time comes from the voice, so nothing else can be placed until it exists.

- About 2.4 words per second: 15 s is about 35 words, 30 s about 70. Cut material rather than lengthen the video.
- One idea per sentence, short everyday words, 3 to 7 sentences. State the subject in the first one. End on the point, not on a slogan.
- Name each thing at the moment it appears on screen, using the same word as its label.

```bash
cp -r <skill>/assets/engine myvideo && cd myvideo
cp <skill>/assets/styles/<style>.html video.html     # a complete working example to rewrite
# write script.txt: one spoken line per row; "caption | how to say it" for acronyms
python tts.py                                        # -> vo.wav, cues.js, captions.srt
```

`references/setup.md` covers installation, voices, other languages (Kokoro has **no Vietnamese**: supply `voice/01.wav`, `voice/02.wav`, ... instead) and what to do without a voice.

## 4. Plan the picture

For each line write what *happens*, as a verb: the reference is replaced by its definition, the two nodes merge, the pipe fills with scrambled text. If a line only has words to show, find another picture. Then check:

- **One stage.** Things that matter stay, move, grow or change colour. Between acts, carry something across.
- **The picture carries meaning.** Encryption scrambles the text, a finished server goes hollow. Changing the topic should break the picture; if it would not, it is decoration.
- **Big.** The main subject takes 60-80% of the frame. Text people must read is 40 px or more at 1080p, never under 26.
- **Few words.** Names, values, code and short labels. Do not put the spoken sentence on screen: reading and listening compete. Captions go in as a switchable track.
- **Colour means something** and keeps meaning it. One accent is reserved for the thing to follow.
- **Something changes every 2-3 seconds,** on the word that names it. Hold still only for the opening and the last line.

## 5. Build

Rewrite `video.html`. Keep its first lines (`lib.css`, `cues.js`, `lib.js`), its palette and its way of moving; replace the content. The example is there to show the style's density and finish, not a layout to fill in.

- `R(t)` draws the whole frame from `t` alone, because frames are rendered out of order by several pages. No timers, CSS animation, `Math.random` or state carried between frames; use `rng(seed)`.
- Take every time from the voice: `W(line, 'word')`, `L(line).start`, `end(line)`. Start a movement 0.1-0.3 s before its word so it lands on it. Word times are estimates, good to roughly 0.2 s.
- Helpers in `lib.js`: `S/G/T` make shapes, groups, text; `put` moves, scales, fades; `p(t, start, dur, ease)` is progress; `draw` strokes a path on; `along` follows one; `type` types. Arrivals ease `out`, exits `inn`, travel and camera `io`.

## 6. Look, fix, then render

```bash
node render.js sheet            # 16 stills in sheet.jpg + warnings for small, clipped or colliding text
node render.js sheet 3.2,3.4    # exact moments, e.g. the middle of a transition
node render.js full out.mp4     # about 2 s of work per second of video on 4 cores
```

Open `sheet.jpg` and look at every frame. This step makes most of the quality, so expect two or three rounds. For each frame ask: is it clear where to look? Is a third of it empty for no reason? Would it make sense with the sound off? Could it belong to a different topic? Also look at the middle of each transition, where overlaps hide. Warnings about text leaving during a camera move are fine; the rest need fixing.

After the full render, read the near-still figure (the bundled examples stay under about a third; long still stretches mid-video mean a line has no picture) and extract a few frames from the MP4 itself to confirm it.

## 7. Hand over

Give the MP4 and the project folder. Say plainly what you could not check: you cannot hear the narration, so ask for a listen, naming any acronyms you respelled. Mention facts you corrected and anything left out.

When the user wants changes, act on specifics ("at 12 s the left half is empty"). If they only say it looks bad, look at the sheet yourself, name what you think is wrong, and fix that.
