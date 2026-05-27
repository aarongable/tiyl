# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**tiyl** ("This Is Your Life") is a client-side web app that generates random D&D character backstories using the tables from Chapter 1 of *Xanathar's Guide To Everything*.

## Hard constraints

- **No backend.** Everything runs in the user's browser. No server, no build step that requires a server, no telemetry, no remote data fetches at runtime. The app deploys as static assets. (Local development needs an HTTP server because Chrome blocks ES modules on `file://` — see `./serve`.)
- **No frameworks.** Vanilla HTML, CSS, and JavaScript only. No React/Vue/Svelte, no jQuery, no bundler-required dependencies. Small, single-purpose utilities loaded via `<script type="module">` are acceptable if genuinely justified, but the default answer is "write it yourself."
- **Modern best practices.** Target current evergreen browsers. Prefer ES modules, `const`/`let`, `fetch`, native `<dialog>`/`<details>`, CSS custom properties, `:has()`, container queries, etc. Don't write code that targets IE11 or pre-ES6.

## Audience for code explanations

The repo owner is comfortable with programming generally but has **minimal exposure to modern JavaScript and CSS idioms**. When introducing a feature that relies on something non-obvious (ES modules, `Intl` APIs, `:has()`, CSS nesting, custom elements, `structuredClone`, etc.), briefly explain *why* it's the modern idiomatic choice — not just *what* it does. Prefer the readable approach over the clever one.

## Source material

The randomization tables come from *Xanathar's Guide To Everything*, Chapter 1 ("Character Lineage" / "This Is Your Life"). Table data should live in plain data files (JSON or JS modules exporting arrays/objects) — kept separate from rendering logic so the tables are easy to audit against the book and easy to extend.

## Architecture notes

- `tables.js` — pure data. Every roll table is `{ dice, rows: [{ min, max, result, ...optional }] }`. Some rows carry extra fields the generator consumes (`modifier`, `count`, `tag`, `key`). Adding new tables means adding entries here and wiring them in `core.js`.
- `core.js` — pure logic. PRNG (mulberry32 + FNV-1a path hashing), dice/lookup, seed encoding (base64url of 4 bytes), URL-safe slug keys for override values, the `Ctx` class, and the generator. No DOM access — Node can import it directly.
- `app.js` — DOM and URL-state shell. Reads/writes `?id=…&o.<path>=<key>` on the URL, builds the DOM, animates the cards, handles back/forward via `popstate`.
- `style.css` — parchment cards, staggered card-entry animation, popover for clickable rolls.

**Determinism model.** A single master seed (in the URL as `?id=...`). Each roll has a stable path string (e.g. `sibling.2.occupation`) and its PRNG is seeded from `hash(master, path)`. Overrides live in the URL as `o.<path>=<slug>` and the generator checks them before rolling. Because seeds are path-keyed, changing one override leaves unrelated rolls stable — the same `sibling.2.occupation` rolls the same value before and after you flip Race from Human to Dwarf. The generator also returns the "natural" row alongside the active one so the renderer can clear an override when the user picks the value the dice would have given.

## Dev workflow

- `./serve [port]` — local HTTP server (default port 8000).
- `node test/smoke.js` — pure-logic tests against the real `core.js`. Add cases here when new generator behavior lands.
- `package.json` exists only to set `"type": "module"` so Node treats `core.js` as ESM when the tests import from it.
