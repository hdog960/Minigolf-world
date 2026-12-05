# Minigolf World: Technical Notes

The game is one HTML page of plain JavaScript, with no frameworks and no build dependencies. It draws
with Canvas 2D and plays sound with the Web Audio API. Everything you see, except 30 small images cut
from the art sheets, is drawn in code. That includes buildings, people, pets, terrain, water, holes,
icons and the title logo. All sound and music is synthesized at runtime.

| | |
|---|---|
| Code | 16 modules, about 397 KB in 3,143 dense lines |
| Bitmaps | 30 WebP images, 214 KB (286 KB once inlined as data URIs) |
| Page | about 730 KB in total |
| Runs on | iPhone Safari (the main target), any modern desktop or Android browser |
| External requests | Google Fonts only (Lilita One and Nunito), with system-font fallbacks |

## Build pipeline

```
art/sheets/*.png ──crop.py──> source/assets/*.webp ─┐
source/shell.html (layout + CSS) ───────────────────┼─build.py─> dist/minigolf-world.html  (Claude artifact)
source/src/*.js (in file-name order) ───────────────┘            dist/standalone.html     (any browser)
                                                                  dist/web/                (hostable app + offline)
```

- `crop.py` keys the dark panel background out of each logo, trims it and feathers any edge where
  the art meets the panel border. It also cuts the portrait faces and scenery swatches. Re-running it
  reproduces `assets/` byte for byte.
- `build.py` inlines every image into `const ASSETS = {...}`, joins the modules, and fills the two
  placeholders in `shell.html`. The Claude page has no `<html>`, `<head>` or `<body>`, because
  Claude adds them. The standalone pages wrap the same content in a full document. The web build also
  adds the manifest, icons and service worker from `source/pwa/`.
- The build is deterministic. `dist/minigolf-world.html` is identical to the published artifact.

## Modules

| File | Lines | What it holds |
|---|---|---|
| `01_core.js` | 225 | Math and random helpers, map constants, the eight world themes (colours, golf styles, names, unlock prices, multipliers), the item catalogue, Lion Oaks, pet breeds, names and collars, player icons |
| `02_audio.js` | 93 | Synthesized sound effects (31 named sounds made from oscillators and noise) and the procedural music sequencer |
| `03_art.js` | 356 | The isometric drawing kit (boxes, roofs, spheres, blobs, shading) and the drawing function for every building and decoration |
| `03b_chars.js` | 329 | People (48 guest looks, staff, Lion Oaks), pets (side views and faces for 11 dog and 8 cat breeds), portraits and icons |
| `04_golf.js` | 477 | Holes: templates, the procedural generator, par and quality analysis, ball physics, the top-down hole renderer, the golf controller and the hole editor |
| `05_park.js` | 128 | Park state, the island map and lots, placement rules, courses, navigation flow fields |
| `06_sim.js` | 287 | Economy, quests, guest AI and needs, staff, the pet and Lion Oaks, the day cycle, tips |
| `07_render.js` | 355 | Sprite cache, camera, effects, ocean, and the world renderer: depth sorting, shadows, lighting |
| `07a_terrain.js` | 150 | Ground, paths, cliffs and seawalls, cached in 8 x 8 tile chunks |
| `07b_ambient.js` | 77 | Clouds, birds, boats and the ferry, fish, fireflies, sea sparkle |
| `08_input.js` | 75 | Touch and mouse: pan, pinch zoom, taps, placement ghost with lot snapping, path painting |
| `09_ui.js` | 252 | SVG icon set, HUD, toasts, modals, the new-park wizard, and every button action |
| `09b_logo.js` | 46 | The vector title logo (globe, bulb arch, ribbon) |
| `10_sheets.js` | 129 | The bottom sheets: build, decor, course, shop, staff, park (money, guests, news, ads, map, settings), pet, Lion, quests |
| `11_save.js` | 69 | Save format, compression, local and cloud saving |
| `12_main.js` | 95 | Starter tips, the app state machine, the title-screen demo island, boot |

## World and rendering

- **Map**: 74 x 74 tiles. The island fills tiles 3 to 66 in both directions, as a 3 x 3 grid of
  21-tile world blocks. Paths run every 7 tiles. Each block holds 3 x 3 lots of 6 x 6 tiles. A course
  is 4 x 4 at the front of a lot, leaving an L-shaped two-tile strip behind and beside it. The landing,
  gate and ferry pier are on the south edge.
- **Projection**: `P(u, v, z) = [(u - v) * 32, (u + v) * 16 - z]`, so tiles are 64 x 32 px.
- **Sprites**: each building is drawn once into an offscreen canvas per zoom bucket and cached
  (`Spr`). People and pets are drawn into animation atlases. A person has 9 frames in each of 2
  facings: walk 1 to 4, stand, putt back, putt through, sit and sweep. A pet has 4 walk frames and a sit.
- **Terrain**: ground, paths, cliffs and seawalls render into 8 x 8 tile chunks. Low-resolution chunks
  are always kept and sharper chunks are cached in an LRU, so panning stays smooth.
- **Frame order**: ocean (deep water, shore halo, foam, waves), terrain chunks, time-of-day cast
  shadows (each tall sprite's silhouette sheared away from the sun), depth-sorted objects, people and
  pets, effects, ambient life, then night lighting and lamp glow.
- **Performance**: the renderer lowers its pixel ratio if frames run slow. The simulation caps at 650
  guests and 60 staff.

## Simulation

- **Clock**: 3 game minutes per real second at 1x. Doors open at 9:00 AM and gates close at 8:00 PM.
  The day ends after 9:00 PM, once the last guests have left (10:30 PM at the latest). `Sim.update`
  steps in chunks of 0.1 s or less.
- **Arrivals**: guests per hour = course draw x rating factor x weather x ads x early-days ramp. Draw
  comes from each open course's holes, quality and world multiplier, plus a little from shops.
- **Guests** are a state machine: arrive, pay at the gate, idle, walk, queue, play, use a shop, sit,
  wander, leave. Hunger, thirst, bladder and energy fall over time. Happiness moves with needs, course
  enjoyment, queues, litter, decorations passed and mascots nearby. Each guest reviews 1 to 5 stars on
  the way out.
- **Rating**: an average of reviews with a 3-star prior, decayed by 20% each night, so it tracks the
  last few days.
- **Navigation**: flow fields over path tiles, built with a breadth-first search from each destination
  and cached per object. Guests and staff walk downhill on them.
- **Staff**: janitors follow a litter flow field to the nearest litter. Mechanics go to broken courses
  first, then to the most worn one below 72% condition. Mascots wander the paths and cheer up guests
  within a couple of tiles.
- **Quests**: `QUESTS[world] = {main: [...], side: [...]}`. Each quest has a title, a description, a
  goal and a function that reads the current progress. Main quests unlock the next world.

## Golf

- **Holes** are 12 x 12 character grids:

| Character | Surface |
|---|---|
| `.` | off the course |
| `g` | green |
| `s` | sand |
| `h` | hazard |
| `#` | wall |
| `^ > v <` | slopes |
| `i` | ice |

  Objects are listed separately: tee, cup, bumper, post, windmill, mover, booster, gravity well and
  portal pair.
- **Physics** (units are tiles and seconds): ball radius 0.17, cup radius 0.27, top speed 12.5.
  Friction is a constant plus a speed term: green (1.9, 0.45), sand (7.5, 2.4), ice (0.28, 0.06).
  Slope push is 3.3, booster push 26, and gravity wells pull at 10 within 1.9 tiles. Walls are line
  segments with restitution. Bumpers return 95% of the speed plus a kick. A fast ball can lip out of
  the cup. It runs in sub-steps for stability.
- **Par and quality**: `analyzeHole` finds the route from tee to cup and counts length, turns and
  features to set par. Quality (0 to 100) rewards interesting, fair holes. `genHole` builds random
  holes in a world's style, with that world's special obstacle. There are 8 hand-made templates.

## Saving

- **Format** (version 2): JSON. Grids such as paths and litter are run-length encoded text, and hole
  layouts are packed. A large late-game park is about 120 KB.
- **Local**: `localStorage["minigolf-world-v2"]`. Saves every 20 seconds, at the end of each day,
  when you leave a hole, and when the page is hidden. Saves from older builds are cleared.
- **Cloud (Claude only)**: the artifact declares the `db` and `user` capabilities and keeps one
  private document per player at `data/users/<player id>/save`. The newer of local and cloud wins.
  Blobs are capped at 240,000 characters. Outside Claude, `window.claude` does not exist and the game
  quietly stays local.

## The web app build

`dist/web/` adds an app manifest, icons (180, 192, 512 and maskable 512) and `sw.js`. The service
worker serves the page from its cache immediately and refreshes it in the background, so the game
starts offline and a new upload reaches players on their next launch. It also caches the two Google
Fonts once they have loaded. iOS uses `apple-touch-icon` and `apple-mobile-web-app-capable` to run it
full screen from the Home Screen.

## Reusing the art and data

`exports/` was made by `source/tools/export_assets.py`, which calls the game's own drawing and
audio functions:

- `sprites/manifest.json` lists each sprite's footprint and anchor point. For a building, the anchor is
  the top corner of its footprint diamond. For an animation strip, it is the feet point and frame size.
  Everything is drawn at 3x, so tiles are 192 x 96 px.
- `sounds/` holds 16-bit mono WAV files at 44.1 kHz, normalised to about -1 dBFS.
  `in-game-volume.json` gives the volume that matches the game's mix. The music loop is 38.4 s and
  repeats seamlessly.
- `data/game-data.json` has every table the game runs on: worlds, items (cost, size, upkeep, appeal,
  service, default price), staff wages, ad campaigns, difficulty settings, quests with goals, hole
  templates, pet breeds and colours, guest looks and names, and Lion Oaks' look.

With these, the game can be rebuilt in another engine such as Godot or Unity without redrawing
anything.
