# Soi Symphony

A 3D rhythm game set in a Thai street-food soi. Grandpa has put down his khaen and the street has gone quiet. Tonight you open his old cart: cook each order to the beat, and every dish you serve wins over a neighbour, whose instrument joins the song, until the whole soi is playing.

Two nights to cook through: **The Soi** (112 beats a minute) and **The Temple Fair** (132 beats a minute, with five new dishes and a Ferris wheel that lights up as the band grows).

**Play in the browser:** https://taneatts.github.io/soi-symphony/

## How to play
- Left arrow: **Pound** (mortar)
- Down arrow: **Toss** (wok)
- Right arrow: **Ring** (bell)
- On a phone, tap the left, middle or right of the screen.
- "Practice the moves" teaches all five patterns before the song. Easy and Normal levels. "Sound check" lines the rings up with your speakers or headphones.

## Download and run it yourself
Download this repository as a ZIP ("Code" button, then "Download ZIP"), unzip it, and serve the folder with any static web server, for example `npx serve .`, then open the address it prints. Opening index.html straight from disk does not work, because browsers block loading the 3D models that way.

## Made with
- 3D models: all 67 generated with Hyper3D Rodin from drawn reference sheets. The characters were rigged with Hyper3D; the crowd uses its stock dances, and the five neighbours dance in code so they can keep playing their instruments.
- Music, sounds and the mumbled voices: synthesized in the browser with the Web Audio API. No recordings.
- Rendering: three.js (MIT). Fonts: Mitr and Pattaya (SIL Open Font License). See vendor/README.md.

Made for Chroma Awards Season 2.
