# Minigolf World development status

| Milestone | Weight | Status |
| --- | ---: | --- |
| Source import and baseline | 10% | Verified |
| Complete course rounds | 25% | Verified in local Chromium |
| Playable park owner | 25% | Pending |
| Visual overhaul | 30% | Pending |
| Final debugging and playtest release | 10% | Pending |

Verified milestone weight is 35%. Physical-device checks and public deployment are release gates.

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
