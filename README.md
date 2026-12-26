# Portfolio

Personal portfolio of Muhammed Amjad Abdushakkoor, AI & software engineer in Darmstadt.

**Live:** [muhammed-amjad.vercel.app](https://muhammed-amjad.vercel.app) · [digital business card](https://muhammed-amjad.vercel.app/card.html)

## What's here

- `index.html`, `styles.css`, `script.js`: the portfolio site, in English and German.
- `hero-graph.js`: the interactive graph in the hero. It is built from the project cards: `data-graph` on a card names its node, and the card's tags become the tools it connects to.
- `agent-run.js`: plays the agentic development illustration. Its stops are plain HTML in `index.html`.
- `card.html`, `card-assets/`: a digital business card with a LinkedIn QR code, a downloadable contact (`.vcf`) and offline support through `card-sw.js`.
- `Resume - latest.pdf`: the CV linked from the site.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Run locally

Serve the folder with any static server, for example:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. The business card's offline mode only works over `http://localhost` or HTTPS, not from a `file://` path.
