# NOVA

**Explore. Experiment. Understand.**

NOVA is an independent, iPad-first interactive science and mathematics learning platform for Class 9–12 and undergraduate learners.

## Current status

**Foundation v0.2 — interactive learning prototype**

Implemented:
- Premium spatial/scientific homepage direction
- Physics, Chemistry, Mathematics and Biology department cards
- Responsive top navigation and mobile navigation drawer
- Dark, light and system theme selection with local preference persistence
- Interactive Projectile Motion Lab with adjustable initial speed, launch angle and gravity
- Live trajectory graph, replay/pause controls, horizontal range, maximum height and flight-time readouts
- Standalone SI-unit physics model with automated Node.js tests
- CSS-built scientific artwork; no paid assets, APIs or backend required

Not implemented yet:
- Dedicated department and topic pages
- Search, bookmarks and progress tracking
- Additional experiments and lesson content
- Backend or accounts

## Run locally

NOVA uses browser-native HTML, CSS and JavaScript modules. Serve the repository root with a static web server (for example, `python -m http.server 8000`) and open the local address in a modern browser. ES modules should be served over HTTP rather than opened directly as a `file://` page.

## Run tests

Requires Node.js 20 or newer:

```bash
node --test tests/*.test.mjs
```

## Project principles

1. NOVA is completely separate from QuantX.
2. No paid APIs or mandatory subscriptions.
3. Scientific calculations and visual rendering must remain separate.
4. Every experiment documents assumptions, units and tests.
5. Keep modules small and independently reviewable.
6. Test on iPad Safari in portrait and landscape.

## Structure

```text
NOVA/
├── .github/workflows/tests.yml
├── tests/projectile.test.mjs
├── index.html
├── styles.css
├── tokens.css
├── app.js
├── physics.mjs
├── README.md
├── CHANGELOG.md
├── ROADMAP.md
└── LICENSE
```

## License

MIT.
