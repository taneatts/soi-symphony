# Soi Symphony

A 3D rhythm game set in a Thai street-food soi. Cook each order to the beat, and every dish you serve wins over a neighbour, whose instrument joins the song, until the whole soi is playing.

**Play in the browser:** https://taneatts.github.io/soi-symphony/

## How to play
- Left arrow: **Pound** (mortar)
- Down arrow: **Toss** (wok)
- Right arrow: **Ring** (bell)
- On a phone, tap the three buttons at the bottom.
- "Practice the moves" teaches all five patterns before the song. Easy and Normal levels.

## Download and run it yourself
Download this repository as a ZIP ("Code" button, then "Download ZIP"), unzip it, and serve the folder with any static web server, for example `npx serve .`, then open the address it prints. Opening index.html straight from disk does not work, because browsers block loading the 3D models that way.

## Made with
- 3D models: generated with Hyper3D Rodin, then rigged and animated with Hyper3D.
- Music and sounds: synthesized in the browser with the Web Audio API.
- Rendering: three.js (MIT). Fonts: Mitr and Pattaya (SIL Open Font License). See vendor/README.md.

Made for Chroma Awards Season 2.
