# Minigolf World

A mini golf park tycoon made for iPhone that also runs in any web browser. You build courses across
eight themed worlds with your guide, Lion Oaks, and a dog or cat you name yourself. Then you can
putt every hole yourself.

![Title screen](screenshots/01-title.jpg)

This folder has everything for the game: the game itself, the full source code, the original art,
every sprite and sound as separate files, the game data, tests, screenshots and documentation.

## Play it

| Where | How | Saves |
|---|---|---|
| **In Claude** | Open <https://claude.ai/artifact/H8xCaLYTEPU2WV8E7y8CAS> | Backed up to your Claude account |
| **On a computer** | Double-click `Minigolf World.html`. It works offline. Without internet the text uses system fonts. | Saved in that browser |
| **On iPhone, as an app** | Upload the `web/` folder to any static host (GitHub Pages, Netlify Drop, Cloudflare Pages). Open the address in Safari, tap Share, then **Add to Home Screen**. | Saved on the phone. Works offline after the first visit. |

The game is a single HTML file and needs no install, server or account.

## What's in here

| Path | What it is |
|---|---|
| `Minigolf World.html` | The game in one file, with all art, code and sound inside it |
| `web/` | A copy ready to host: `index.html`, the app icon, a web app manifest and an offline service worker |
| `claude-artifact/minigolf-world.html` | The exact page published to Claude, with cloud save |
| `screenshots/` | 24 iPhone-size screenshots, from the title screen to a fully built island at night |
| `docs/GAME_GUIDE.md` | How to play: controls, worlds, courses, guests, staff, quests, prices |
| `docs/TECHNICAL.md` | How it works: every module, the renderer, simulation, golf physics, the save format and porting notes |
| `docs/CHANGELOG.md` | Version history |
| `source/` | Full source code and build tools (see below) |
| `art/sheets/` | The eight original art sheets that the world logos and portraits are cut from |
| `art/design-doc.pdf` | The original game design document |
| `art/reference/` | The themed-worlds idea list and the player badge used for one icon |
| `exports/sprites/` | Every sprite the game draws, as 244 PNGs at 3x: each building, decoration and course in every world style, guest, staff member and Lion Oaks walk cycles, all 19 pet breeds, portraits and the title logo. Also 16 full hole renders (JPEG), 38 interface icons (SVG), and `manifest.json` with anchor points and frame layouts. |
| `exports/sounds/` | All 31 sound effects plus the music loop as WAV, with a file of the original in-game volume levels |
| `exports/data/game-data.json` | Every game table: worlds, items and prices, quests, staff, campaigns, hole templates, pets, names |

## The source

```
source/
  src/              16 JavaScript modules, combined into the game in file-name order
  shell.html        page layout and all CSS, with placeholders for the art and code
  assets/           the 30 images cut from the art sheets (WebP)
  pwa/              app icon, manifest and service worker for the web/ copy
  build.py          builds dist/: the Claude page, the standalone page and web/
  crop.py           re-cuts assets/ from art/sheets/ (only needed if the sheets change)
  tests/            smoke test, 45-day soak test and the screenshot tour
  tools/            export_assets.py, which made everything in exports/
```

Build it:

```
cd source
python3 build.py
```

`build.py` only needs Python 3. The output is deterministic: building this source produces exactly
the page that is published on Claude.

To run the tests, the screenshot tour or the exporter, first install
`pip install playwright pillow && python3 -m playwright install chromium`, then:

```
python3 tests/smoke_test.py        # the opening as a player would play it, 12 checks
python3 tests/soak_test.py 45      # a bot runs the park for 45 days and opens every world
python3 tests/screenshots.py       # rewrites ../screenshots
python3 tools/export_assets.py     # rewrites ../exports
python3 crop.py                    # rewrites assets/ from ../art/sheets
```

## Credits

- Concept, design document and the eight art sheets: see `art/`.
- Code, the drawn characters, buildings and courses, sound effects and music were written for this
  game with Claude. Everything except the 30 images in `source/assets/` is drawn or synthesized in code.
- Fonts: Lilita One and Nunito from Google Fonts, under the SIL Open Font License.
