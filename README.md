# Portfolio

Personal portfolio of Muhammed Amjad Abdushakkoor, AI & software engineer in Darmstadt.

**Live:** [muhammed-amjad.vercel.app](https://muhammed-amjad.vercel.app) · [digital business card](https://muhammed-amjad.vercel.app/card.html)

## What's here

- `index.html`, `styles.css`, `script.js`: the portfolio site, in English and German.
- `hero-graph.js`: the interactive graph in the hero. It is built from the project cards: `data-graph` on a card names its node, and the card's tags become the tools it connects to.
- `agent-run.js`: plays the agentic development illustration. Its stops are plain HTML in `index.html`.
- `first-light/`: "First Light", a short interactive film at [/first-light](https://muhammed-amjad.vercel.app/first-light). It is hand-written WebGL 2, so there are no libraries or models. Its score is sung by a choir of generated men's voices, without instruments or drums. `build_choir.py` composes and sings it with the singers of the game, which has to lie next to this repository, and `sound.js` plays it in time with what the visitor wakes. Its code loads only on its own page. The graph at the end is built from the same project cards.
- `francosphere/`: the world of the Francosphere at [/francosphere](https://muhammed-amjad.vercel.app/francosphere): its ten nations, its hymn, the story of the Republic of Bilbiza and the game set in it. The globe is hand-written WebGL 2, and `KEYS` in `main.js` says what the world does in each part of the page. The page is written in English in `index.html`, and `copy.js` holds the German. The map comes from the game. The game is sealed until 8 January 2027: `gate.js` breaks one of seven seals every midnight and then shows the way in by itself. The music is the game's: generated voices, and the duff in the scenes of war. It plays unless the visitor turns it off, and the page remembers that. Opened directly, browsers hold it back until the first press on the page, so then the page opens with an entrance that asks for that press. Do not add other instruments.
- `card.html`, `card-assets/`: a digital business card with a LinkedIn QR code, a downloadable contact (`.vcf`) and offline support through `card-sw.js`.
- `Resume - latest.pdf`: the CV linked from the site.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Run locally

Serve the folder with any static server, for example:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. The business card's offline mode only works over `http://localhost` or HTTPS, not from a `file://` path.
