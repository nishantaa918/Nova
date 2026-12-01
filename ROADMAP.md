# NOVA — Product Roadmap

This roadmap describes intended work. Items are not complete until implemented and tested.

## Phase 0 — Foundation v0.1
- [x] Responsive homepage structure and visual direction
- [x] Physics, Chemistry, Mathematics and Biology entry cards
- [x] Dark, light and system theme selection
- [x] Mobile navigation drawer
- [ ] Verify on physical iPad Safari in portrait and landscape
- [ ] Add automated smoke checks for navigation and theme behavior

## Phase 1 — Learning architecture
- [ ] Define a consistent subject → topic → concept hierarchy
- [ ] Create reusable topic-page layout
- [ ] Add search and subject filters
- [ ] Add accessible equations, diagrams and glossary entries
- [ ] Add source references and content review notes to each lesson

## Phase 2 — First interactive experiments
- [x] Projectile motion: adjustable initial speed, launch angle and gravity
- [x] Trajectory graph updates from a documented SI-unit mathematical model
- [x] Display range, maximum height, flight time, units and model assumptions
- [x] Add Node.js unit tests for calculation functions independently of rendering
- [x] Add labelled touch-friendly controls and reduced-motion-aware replay

## Phase 3 — Student workspace
- [ ] Save topics locally
- [ ] Track lesson completion locally
- [ ] Add learning pathways and revision checkpoints
- [ ] Provide export or backup before introducing account-based sync

## Phase 4 — Expand the scientific library
- [ ] Add carefully scoped experiences across all four departments
- [ ] Review scientific accuracy and age-appropriate explanations
- [ ] Optimize rendering and performance for iPad and lower-powered devices
- [ ] Establish a release checklist and versioned changelog

## Product principles
1. Keep NOVA independent from QuantX.
2. Prefer free, open and browser-native technologies.
3. No mandatory account, paid API or subscription for core learning.
4. Keep scientific calculations separate from interface rendering.
5. Document assumptions, units, limitations and tests for every simulation.
6. Make accessibility, responsive design and privacy part of the foundation.
7. Do not label a feature complete until it has been tested on target devices.

## Current limitations
The homepage now includes a first working projectile-motion model. Dedicated subject pages, saved topics, progress tracking, search, additional lessons and backend services are not implemented. Physical iPad Safari verification remains outstanding.
