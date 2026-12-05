# Minigolf World — Claude transfer

Status: source import pending. This file does not represent a completed game import.

Original attachment: `Minigolf-World.zip` (442 files, 48,747,384 uncompressed bytes; root folder `Minigolf World/`). Version documented in export: 2.1. Original package includes source, standalone HTML, Claude artifact, hostable web/PWA, documentation, original art, exported sprites, sound and data, and 24 screenshots.

## Import procedure for Codex
1. Locate the exact original ZIP on the authorized local computer (check Downloads and the assigned workspace first; never search unrelated personal files). If the archive is not accessible, request only the archive, not any design decisions.
2. Inspect ZIP entries for unsafe paths, duplicates, and private credentials/personal information before placing them in a public repository. Preserve every legitimate original file byte-for-byte. Extract the contents of the single `Minigolf World/` wrapper into the repository root, not a nested wrapper. Preserve filenames and relative paths. Do not overwrite the transfer/roadmap documents. If a conflict is found, stop and document it.
3. Commit the pristine imported tree before gameplay or art edits. Record archive SHA-256 and per-file hashes/count, and create a baseline tag if permitted. Keep all original art sheets, source assets, original exported data/audio/sprites, screenshots, standalone HTML, and Claude artifact. Preserve `README.md` and all three existing docs. Generated build output must be traceable to source.
4. Source authority: `source/src/` (16 JS modules), `source/shell.html`, `source/assets/`, `source/pwa/`, and `source/build.py`. `art/` contains design references, `exports/` generated reusable assets, `web/` the existing static build, `screenshots/` original reference captures, `docs/` existing documentation. Do not hand-edit embedded HTML as primary source.
5. Run `cd source && python build.py`; verify generated outputs against originals. Install Playwright/Pillow and Chromium for existing smoke/soak/screenshot tests if needed. Capture baseline results and known failures without claiming pass for unexecuted tests.
6. Inspect current GitHub Pages configuration; use the existing deployment path or a suitable source-built static artifact. Preserve original URL, offline support, relative paths, save compatibility, and cache update behavior. Do not move or overwrite deployment blindly. Avoid publishing an untested build.
7. Follow `DEVELOPMENT_ROADMAP.md` for the approved development scope. Commit incremental, tested changes and keep handoff evidence in the repo.

The original archive is not currently in GitHub. Do not manufacture substitute assets, copy a different game, or claim the import is complete before verifying the full payload.
