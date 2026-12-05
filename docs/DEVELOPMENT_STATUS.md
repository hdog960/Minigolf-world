# Minigolf World development status

| Milestone | Weight | Status |
| --- | ---: | --- |
| Source import and baseline | 10% | Verified |
| Complete course rounds | 25% | Verified in local Chromium |
| Playable park owner | 25% | Verified in local browsers |
| Visual overhaul | 30% | Verified in local browsers |
| Final debugging and playtest release | 10% | Verified on GitHub Pages |

Verified development milestone weight is 100%. Physical-device playtesting remains open.

## Original export

- Baseline tag `minigolf-baseline-v2.1` and commit `2bc323a801a275a4a34f87dd80f30250f4cb9440`.
- Archive SHA-256 `c522f2e067428f1d39424e29b23499dd30d10639ce81ba8f3c01583d3c5f3aed`.
- All 442 files and 48,747,384 uncompressed bytes matched the manifest and indexed Git blobs. Verify the original files from the repository root with `sha256sum -c docs/BASELINE_SHA256SUMS` against the baseline tree. This manifest records the imported snapshot before development edits.
- The one-line bootstrap README stays in the preceding commit. The archive's complete README occupies its original path. The transfer and roadmap files had no collisions. The checked reference screenshot contains project notes and camera metadata limited to screenshot labeling, dimensions, orientation and capture time.
- `cd source && python3 build.py` reproduced the standalone, Claude and web HTML byte for byte. The web directory, including service worker, manifest and icons, matched. Baseline SHA-256 values are listed in the manifest.
- Chrome Headless Shell 151.0.7922.34 on Debian passed all 12 original smoke checks. The original 45-day soak passed all four checks and reached eight worlds and 567 holes. The 24-shot browser tour passed and reached eight worlds. The original screenshots are still in `screenshots/`.
- Early, custom, midgame and late-game v2 save fixtures came from the pristine game using the original soak bot and a synthetic player. The late fixture reached eight worlds. The custom fixture includes a renamed saved layout and a hole-in-one record.
- The Foundry v1.0.0, pinned at `dabb244a580ad1bd19aa724534d73756734b8663`, inventoried 30 source WebP files with zero format issues and zero exact duplicate groups. Foundry lives outside the game checkout.

## Complete course rounds

The original course detail sheet exposed a play button beside each hole above the full-course action. The row action ended with Play again and Back to park. The full-course action advanced to the second hole, but the saved payload had no round. Opening the original scorecard also awarded completion XP each time.

Play course now starts from the first hole. Practice and editor test play remain independent and award zero round progression. Each transition saves the same v2 park payload with an optional versioned round, stable hole identifiers, a ball checkpoint, and a results ledger. Interrupted rolls, hazards and sinks resume from the latest stored physics state. Pause preserves the round, and the Courses panel can resume or abandon it. The active course layout stays locked to preserve scoring and records. Finishing a hole commits its strokes, penalties and rewards once, and finishing the last hole commits completion XP once. Course records use fully sunk rounds and reset when the course layout changes.

- `python3 tests/course_round_test.py` passed representative browser UI flows and 72 course-size/theme combinations, covering 360 generated and custom holes.
- A Chromium PWA test under `/Minigolf-world/` went offline, reloaded and resumed the second hole with the first score intact.
- The revised 45-day soak passed all four original gates and reached seven worlds in its recorded run. The original gate requires at least three, and the round matrix independently exercised all eight themes.

## Park owner and graphics

The owner has saved appearance, location, facing, camera mode and pet-follow preference. The original
profile icon is preserved and maps to a physical appearance preset on first load. The owner is a
distinct park entity with collision, tap-to-walk and keyboard movement. Staff and guest counts are
unaffected. Owner mode follows the character and supports an island overview. Management mode retains
building and free camera controls. Near a course entrance, the owner uses the same round controller
as management and returns to the entrance afterward.

The visual pass covers the creator, park HUD, build and editor panels, course menus, scorecard, map,
quests, and settings. It adds distinct golf landmarks, park palettes, material gradients and lighter
tropical water. Scenic and overhead views share the same authoritative physics. The owner is drawn
alongside the green where space permits, with a portrait in the golf HUD. See the [style guide](VISUAL_STYLE.md)
and the [37-image comparison gallery](PLAYTEST.md).

The follow-up graphics overhaul replaces the golf scenes with continuous terrain and low curbs across all eight themes. It also adds park entrances, planting, roof detail and course materials. The revised Opening Drive and Cutlass Curve are captured at matching layouts and screen sizes. The browser layout check now covers every theme in both camera modes, plus all artwork and the full playable grid. The follow-up 45-day soak passed all four gates and reached eight worlds, 567 holes and 74,784 visitors. Foundry v1.0.0 inventoried 54 runtime art files with zero format issues or exact duplicates. [Graphics overhaul gallery](../screenshots/graphics-overhaul)

## Final integration evidence

- **Original smoke** passed 12 of 12 checks, including actual drag-and-release putting.
- **Original 45-day soak** passed all four gates. The final run reached eight worlds, 63 courses, 567 holes and 74,341 visitors. The final save round-trip was 131,239 characters.
- **Course and editor** passed the UI round flow and 72 theme/size combinations, covering 360 generated and custom holes. Checks included an in-motion reload, practice and editor isolation, pickup, penalty, replay, abandon and repeat scorecard opens.
- **Owner and v2 saves** passed all appearance choices, keyboard and touch movement, guide, guest, staff, bench and pet interactions, blocked-tile recovery, the course entrance and exit, and four original save fixtures.
- **Physics** passed 22 deterministic surface, obstacle, collision, cup, serialization and projected input checks.
- **PWA and recovery** passed a project-path offline reload mid-round, a blocked service-worker update, a successful update with unrelated cache retained, and exact-byte export and preservation of a rejected save.
- **Layout** passed at 320×568, 390×844, 667×375, 844×390 and 1200×800 in Chromium 151.0.7922.34 and Linux WebKit 26.5.
- **Gallery** captured 37 images in Chromium, including every themed park and hole. Foundry Visual Forge compared matching viewport title, creator, day-one and golf captures. The original gallery and the new captured examples are linked in the [playtest guide](PLAYTEST.md).

## Issues investigated

| Issue | Resolution and evidence |
| --- | --- |
| Course row appeared to play a course | The row now offers practice. The primary Play course action and sequential scorecard passed at all course sizes. |
| A saved park lost the active round | Motion, scoring and progression save together. Both reload and offline restart passed. |
| Reopening the scorecard granted XP again | Completion rewards post with the final ledger entry. Repeated scorecard display left cash and XP unchanged. |
| A corrupt save could disappear on replacement | Save and recovery can download the exact rejected bytes. Malformed imports keep the original and valid restoration saves a recovery copy. |
| An incomplete PWA update could leave an unverified shell | Build-specific caches stage a complete shell before activation. Automated interrupted and successful update checks passed. |
| Dense close views slowed down headless rendering | Sustained frame pressure lowers backing resolution. Crowd detail and full cast shadow passes scale back under load. See measured timings below. |

## Frame timing

The repeatable benchmark used 650 guests, 60 staff, 70 courses and 585 holes in the same
390×844 viewport at requested DPR 2. It measured 65 frame intervals per view in Chrome
Headless Shell 151.0.7922.34 on the Debian cloud executor. The close view uses zoom 1.25
and the overview uses zoom 0.22. Simulation was paused at the same time of day to hold the crowd
constant, and neither run represents a physical phone.

| View | Original p50 / p95 | Playtest p50 / p95 | Adaptive render DPR |
| --- | ---: | ---: | ---: |
| Close | 83.4 / 116.6 ms | 33.3 / 116.7 ms | 1.75 → 1.25 |
| Overview | 33.3 / 49.9 ms | 16.7 / 33.4 ms | 1.75 → 1.25 |

Dense close views still have slow frames on this executor. Installed iOS/Android lifecycle,
touch feel, audio interruptions and real-device frame pacing are human playtest checks.

## Build and deployment

Two builds from a clean detached source checkout produced the same ten files. GitHub Pages
publishes the root of `main`. The root site is a direct copy of `source/dist/web/` and includes
a versioned service worker. The web HTML SHA-256 is
`695a6a61075eb88f8035095f5b72f7464602e157f1f880b1ff338a35e166dc4a`.
The service worker SHA-256 is
`a610bbbc8205cbe8bda152d459f71a010344a7074bfbe2fce087c74613306d6c`.

The [Pages deployment](https://github.com/hdog960/Minigolf-world/actions/runs/47471839831) published
release commit `0b2d3ea4b901a8701688a24d89df770ff364f0eb`. All eight live shell files matched the
tested release byte for byte. A clean Chromium context opened the public site, created a customized
owner, built a course, started a round and resumed the second hole offline with the first score and
appearance intact. Linux WebKit also resumed a saved round in a fresh page after the local HTTP
server was stopped.
