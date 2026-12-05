# Minigolf World

**[Play Minigolf World](https://hdog960.github.io/Minigolf-world/)** · [Course Architect guide](docs/COURSE_ARCHITECT.md) · [Park owner playtest](docs/PLAYTEST.md)

Build in **Manage**, then choose **Walk park** to explore as your custom owner. Start with **Play course**
to putt every hole in order. The **Courses** panel can resume a paused round. The current release uses the
existing v2 park save and adds owner appearance, course records and the active round.

Open **Courses → Course Architect** to build a 3-, 6-, 9- or 18-hole route from your park’s hole library. You can mix worlds, test the entire route, and then publish it for guests at an existing course entrance.


A mini golf park tycoon made for iPhone that also runs in any web browser. You build courses across
eight themed worlds with your guide, Lion Oaks, and a dog or cat you name yourself. Then you can
putt every hole yourself.

![Title screen](screenshots/01-title.jpg)

This folder has everything for the game: the game itself, the full source code, the original art,
every sprite and sound as separate files, the game data, tests, screenshots and documentation.

## Play the current build

Use GitHub Pages for offline PWA play. For a separate copy, run `cd source && python3 build.py`
and open `dist/standalone.html` or serve `dist/web/`. To move a save between browser origins, use
**Save and recovery** to download and restore it.

## Original v2.1 export

| Where | How | Saves |
|---|---|---|
| **In Claude** | Open <https://claude.ai/artifact/H8xCaLYTEPU2WV8E7y8CAS> | Backed up to your Claude account |
| **On a computer** | Double-click `Minigolf World.html`. It works offline. Without internet the text uses system fonts. | Saved in that browser |
| **On iPhone, as an app** | Upload the `web/` folder to any static host (GitHub Pages, Netlify Drop, Cloudflare Pages). Open the address in Safari, tap Share, then **Add to Home Screen**. | Saved on the phone. Works offline after the first visit. |

The exported game was shipped as a single HTML file. The current standalone build also opens directly in a browser.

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
  src/              JavaScript modules combined into the game in file-name order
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

`build.py` only needs Python 3. It produces deterministic standalone, Claude-format and web builds.
GitHub Pages is configured to publish the repository root on `main`. The root game files come from
`source/dist/web/`. The original Claude artifact and v2.1 web files remain available in their original directories.

To run the tests, the screenshot tour or the exporter, first install
`pip install playwright pillow && python3 -m playwright install chromium`, then:

```
python3 tests/smoke_test.py        # the opening as a player would play it, 12 checks
python3 tests/soak_test.py 45      # a bot runs the park for 45 days and opens every world
python3 tests/course_round_test.py
python3 tests/architect_test.py
python3 tests/owner_test.py
python3 tests/release_test.py
python3 tests/browser_layout_test.py
python3 tests/screenshots.py       # writes ../screenshots/playtest
python3 tools/export_assets.py     # rewrites ../exports
python3 crop.py                    # rewrites assets/ from ../art/sheets
```

See [development status](docs/DEVELOPMENT_STATUS.md) and [visual style](docs/VISUAL_STYLE.md).

## Credits

- Concept, design document and the eight art sheets: see `art/`.
- Code, the drawn characters, buildings and courses, sound effects and music were written for this
  game with Claude. Everything except the 30 images in `source/assets/` is drawn or synthesized in code.
- Fonts: Lilita One and Nunito from Google Fonts, under the SIL Open Font License.
