# Styles

Each has a complete example in `assets/styles/<name>.html` and stills in `assets/previews/<name>.jpg`. All six tell the same story (what happens when you type a web address) so you can compare them. Stay inside one style per video: mixing two is what makes a video look assembled.

| Style | Best for | Mood | Hard part |
|---|---|---|---|
| flat-fields | Pipelines, before/after, comparing two things, code | Confident, modern | Needs one strong object per act |
| ink-notes | Beginners, processes with people, big-picture overviews | Warm, patient | Drawing simple figures well |
| blueprint | Architecture, networks, protocols, hardware | Precise, technical | Keeping it from filling up with lines |
| isometric | Systems in layers, logistics, data moving between places | Friendly, tangible | Label legibility on tilted faces |
| paper-cut | Stories, history, opinions, everyday topics | Lively, handmade | Restraint: few, large pieces |
| night-graph | Maths, algorithms, search, one route among many | Calm, focused | Needs a real structure to show |

## flat-fields
Full-bleed flat colour, one per act; the wipe between colours is the transition. Hard edges, no outlines, shadows or rounded corners. Yellow `#FFD23F`, blue `#2560A8`, green `#0E7A5F`, ink `#14213A`, white. Inter 700 for names, Mono 700 for values, very large. Blocks slide in from an edge, chips of data travel between them, and a block can grow to become the next scene. Yellow is the answer.
*Avoid:* small cards in the middle of a big field.

## ink-notes
One large sheet; the camera travels to where the next thing is drawn and pulls back at the end to show the whole map. Cream `#F7F1E3`, ink `#1F2A44`, one warm accent `#D9481C` only for the question and the answer. Hand font. Every line is wobbly, drawn by `draw()`, and roughly as thick as a pen. People are a circle, shoulders and a smile.
*Avoid:* perfect straight lines, fills, more than one accent.

## blueprint
Deep blue `#0B3A66` with a faint grid, pale lines `#DCEBFA`, secondary lines `#6FA3D0`, one signal colour `#FFC94A`. Mono type. Routes turn at right angles; a dot runs along them and rows light up as they are read. Begin close on the input and pull back as the machine grows. A dimension line can carry the conclusion.
*Avoid:* decorative technical-looking details that mean nothing.

## isometric
`iso(x, y, z)` puts floor coordinates on screen; `block()` makes a solid with three tones of one colour. Mint `#D3EAE2`, navy, coral, white, gold for the answer. Text lies on top faces through the `face` group. Blocks grow from the floor, a ball with a shadow hops between them. Create blocks back to front, since later ones cover earlier ones. The scene is wide: work out its bounds and choose the camera scale from them.
*Avoid:* long labels on faces; put a flat tag beside the scene instead.

## paper-cut
Torn shapes from `torn()`, a real drop shadow on each, faint grain on top. Red `#C93F2B`, cream, teal, mustard, blush. Heavy serif (`News`). Everything moves at 12 poses a second with a slight wobble, which is what makes it feel handmade. Cut words into letters for the opening; pieces are thrown in and pulled away.
*Avoid:* smooth 30 fps gliding, thin lines, many tiny scraps.

## night-graph
Warm black `#14130F`, faint lines `#4A483F`, text `#F3EEDF`, blue `#7CC4F5` for the search, gold `#F6C453` for the result. Light serif. Draw all the possibilities faintly, then light the one path. Keep symbols as separate glyphs so they can move and rearrange. Large quiet areas are part of the look, but the structure itself should span the frame.
*Avoid:* glow, particles, and a network that illustrates nothing.

## A new style
Start from the nearest example and decide five things before drawing: ground, at most four colours with a job each, one or two fonts, how things are made (edge, line, texture), how things move. Test three stills (opening, busiest moment, ending) before building the rest. Fonts bundled: `Inter`, `Mono`, `News` (serif), `Hand`; all include Vietnamese. Do not name a font family `Serif`: browsers read that as the generic keyword.

## Why these rules
Short length, cueing the important thing, removing extras, and using voice and picture for different information are the main recommendations in Brame's review of educational video research (CBE Life Sciences Education, 2016), which draws on Mayer's multimedia learning work. Sizes, palettes and pacing here come from making and checking these examples.
