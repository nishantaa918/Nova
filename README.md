# NOVA

**Explore. Experiment. Understand.**

NOVA is an independent, iPad-first interactive science and mathematics learning platform for Class 9–12 and undergraduate learners.

## Current status

**Foundation v0.1 — homepage prototype**

Implemented:
- Premium spatial/scientific homepage direction
- Physics, Chemistry, Mathematics and Biology department cards
- Top navigation and compact desktop sidebar
- Responsive mobile navigation drawer
- Dark, light and system theme cycling
- Local theme preference persistence
- CSS-built scientific artwork (no paid assets or APIs)

Not implemented yet:
- Working scientific simulations
- Department learning pages
- Search, bookmarks and progress tracking
- Backend or accounts

## Run locally

This first prototype uses browser-native HTML, CSS and JavaScript. Open `index.html` in a browser, or serve the folder with any static web server.

## Project principles

1. NOVA is completely separate from QuantX.
2. No paid APIs or mandatory subscriptions.
3. Scientific calculations and visual rendering must remain separate.
4. Every experiment needs documented assumptions, units and tests.
5. Keep modules small and independently reviewable.
6. Test on iPad Safari in portrait and landscape.

## Structure

```text
NOVA/
├── index.html
├── css/
│   ├── tokens.css
│   └── styles.css
├── src/
│   └── app.js
└── docs/
    └── ROADMAP.md
```

## License

MIT is proposed for the project. Confirm ownership and licensing of any third-party assets or content before publishing.
