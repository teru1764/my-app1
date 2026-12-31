# Copilot Instructions

## Language

- 説明、進捗報告、コードレビュー、サマリーはすべて日本語で表示する。

## Project

This is a dependency-free browser game MVP. The app is split into exactly three runtime files:

- `index.html` owns the page structure, HUD elements, overlays, canvas, and touch controls.
- `style.css` owns the visual layout and responsive/touch control styles.
- `game.js` owns game state, input handling, the animation loop, drawing, collision checks, and persistence.

There is no build system or package manifest. Serve the repository root over HTTP for development rather than opening `index.html` directly; browser behavior such as `localStorage` and module loading is more consistent over HTTP.

## Commands

```bash
# Start the local preview server
python3 -m http.server 4173
```

Open `http://localhost:4173`.

There is no automated test runner, lint configuration, or build command. Use the following checks when changing JavaScript:

```bash
# Check JavaScript syntax
node --check game.js

# Smoke-check static assets over HTTP
curl --fail --silent --show-error http://127.0.0.1:4173/ >/dev/null
curl --fail --silent --show-error http://127.0.0.1:4173/game.js >/dev/null
curl --fail --silent --show-error http://127.0.0.1:4173/style.css >/dev/null
```

## Architecture and game loop

`game.js` is an imperative Canvas application. It uses:

- `requestAnimationFrame(loop)` for the frame loop.
- `update(dt)` for movement, physics, obstacle spawning, difficulty progression, scoring, and collisions.
- `draw()` and its drawing helpers for the frame rendering.
- DOM event handlers for the start/restart buttons and keyboard/touch input.
- `localStorage["skyRunnerBest"]` for the persisted best score.

The page is 960x540 internally because the canvas dimensions are fixed at those values. CSS scales the stage responsively. Gameplay coordinates also use these canvas dimensions, so changes to movement or collision boundaries must account for the fixed logical canvas size rather than CSS pixel size.

The logical ground line is `world.groundY = 455`. The player is grounded at `groundY - player.height`, and jump/vertical physics are resolved inside `update(dt)`.

## Key conventions

- Keep HTML element IDs in `index.html` synchronized with `document.getElementBy...` calls in `game.js`.
- Keep the three runtime files dependency-free and linked with relative paths from `index.html`.
- Preserve frame-rate independence: gameplay changes should use the clamped `dt` passed to `update(dt)`, not increment state by frame counts.
- Keep player, obstacle, and world dimensions consistent with the 960x540 canvas coordinate system.
- Collision rectangles include small visual insets; retain those insets when changing obstacle or player hitboxes.
- The start and game-over UI states are represented by toggling the `.hidden` class on overlays.
- Touch controls use pointer events and the shared `keys.left` / `keys.right` state; jump also remains guarded by `player.grounded`.
- Use plain browser APIs and DOM IDs; no framework or module system is currently present.
- Keep the Japanese UI copy in `index.html` and the existing two-line HUD/overlay structure unless the requested change explicitly redesigns the interface.
