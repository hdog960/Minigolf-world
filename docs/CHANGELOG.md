# Changelog

## Course Architect

- Added a searchable hole library, independent hole drafts and cross-world routes of 3, 6, 9 and 18 holes.
- Added custom course publication through existing entrances, shared guest capacity, visitor feedback and featured attractions.
- Added full-route tests, themed transitions, revision scorecards, World Tour trophies and offline tournaments.
- Preserved the original v2 park, owner and active round data. Unavailable holes and entrances leave routes open for repair in the workshop.

## 2.1, December 2026: the complete package

**Fixes**
- Sinking a putt could throw a drawing error for a couple of frames. The cup's second celebration
  ring started at a negative size. Rings now wait until they have grown.
- In the new-park setup, picking an icon after typing your name reset the name to the default. The
  name is now kept.

**New**
- A standalone copy (`Minigolf World.html`) that runs in any browser with no install.
- A ready-to-host `web/` build with an app icon, a manifest and an offline service worker. Add it to
  an iPhone Home Screen and it runs full screen like an app.
- Exports of every drawn sprite (with anchor points), sound effect, the music loop and all game data.
- A smoke test, a 45-day soak test with a bot that opens every world, and a screenshot tour.
- A game guide, technical notes and this changelog.

## 2.0, October 2026: Minigolf World

**Story and characters**
- The game is now called **Minigolf World**.
- New guide, **Lion Oaks**, the park founder. He runs the starter tips, gives advice when tapped,
  posts news, and you can walk the island with him.
- You pick your own **player icon** from 11 choices.
- Your **pet** can be one of 11 dog breeds or 8 cat breeds, with your choice of collar colour and
  name. You can change any of it later. Patting, hearts and golden-ball finds all work for both.

**Bigger worlds**
- Every world now has **nine lots** in a 3 x 3 grid, up from four, so the island holds 72 courses.
  New quests reward filling a world's nine lots.

**Graphics, first pass**
- New terrain with cliffs, seawalls, surf and foam. Every person and pet was redrawn. There's a grand
  entrance gate, plus new trees, bushes, hedges and props for every world. The day-to-night lighting
  has lamp glow and fireflies.

**Graphics, second pass**
- A vector title logo over a live demo island. Trees sway, buildings cast shadows that move with the
  sun, and clouds, birds, boats and the ferry drift by.
- Each world's putting greens got new scenery, the world logos are cut cleanly, and world signs scale
  with zoom. Unlock celebrations and toasts were polished.

**Under the hood**
- Save format version 2, compressed so a full late-game park is about 120 KB. Saves from the first
  build don't carry over because the map changed.

## 1.0: first build

- Built from the design document and the eight art sheets: an isometric island park with eight
  themed worlds, mini golf courses with real holes you can putt, a hole editor, guests with needs,
  staff, shops, decorations, quests, day and night, synthesized sound and music, iPhone touch
  controls, and saving to your Claude account.
