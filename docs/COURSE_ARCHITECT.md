# Course Architect

Open **Courses → Course Architect**. The **Hole library** contains holes from your existing courses and independent designs. Inspect a hole to edit it or choose a world to start a new one. An unfinished layout can be saved as a draft. Building an independent hole pays that world's normal construction cost once.

Create a course with 3, 6, 9 or 18 distinct holes. The playing order can mix unlocked worlds. Preview a hole, move it up or down, or replace it from the library. Testing a route uses the same golf rules as a visitor-ready course and leaves records and rewards alone.

To publish, select an existing course entrance and set admission. The host has a list of the routes that depart from it. The owner can visit the entrance. While walking, starting a route takes the owner to that entrance. Each hole keeps its own look and mechanics. The host provides bookings while the underlying holes supply playing capacity.

## Design and save integrity

Regular courses keep their v2 save format. Custom courses save ordered hole IDs. A hole detached from a regular course moves into the saved library with its identity and history. Removing a host or retiring a hole keeps the affected custom route available for repair. Active owner rounds and visitor sessions protect the layouts they use.

Changing playable geometry advances the hole revision. Ordered IDs and revisions identify the course record category. A renamed hole or course keeps its records. Each category retains its best score, totals and recent scorecards. Visitor ratings and revenue follow the course across revisions. Hole and course histories have bounded recent activity lists alongside lifetime totals.

Visitor groups reserve one hole at a time and pay once per admission. The same hole has one capacity across all routes. Physical holes remain charged to their original site. Detached holes used by open routes have one upkeep charge across the park. Satisfied visitors can come back on later days and favor a course they enjoyed. Tournament competitors run locally and use the same scoring and checkpoint system as other rounds.

World Tour trophies record which worlds were unlocked when the owner qualified. Later unlocks make a larger tour available and preserve past trophies. The park can feature one published route at a time.

## Qualification

| Area | Evidence |
| --- | --- |
| Workshop | Touch entry, drafts, construction, world filters, previews, ordering, replacement, duplicate routes, publication, archives, deletion and dependency repair |
| Rounds | Courses of 3, 6, 9 and 18 holes, all eight worlds in an 18-hole round, owner scoring, safe editing locks, separate test rounds, offline checkpoints, cumulative scores, historical revisions and individual hole results |
| Attractions | Guest arrival at a shared entrance, one fee per admission, four-player capacity per hole across courses, no duplicate demand or upkeep, repeat rounds, revenue and visitor feedback |
| Prestige | One featured route, World Tour trophies through two unlock milestones, championship recognition and tournament standings, with the same local rules and records |
| Regression | 12 smoke checks, 72 traditional course configurations covering 360 holes, 22 physics checks, owner flows, four earlier save fixtures, cloud-size validation, service-worker failure and offline recovery |
| Long game | A 55-day normal-park simulation reached eight worlds, 70 courses, 630 holes and 91,590 visitors. Its save round-tripped at 143,908 characters. |
| Live visitor simulation | Five in-game days brought 8,506 park visitors and peaked at 650 in the park. Three routes with overlapping holes admitted 748 rounds, completed 622 and maintained at most four occupants per hole. Fourteen visitors booked their previous course on a later visit. The attraction history and pending return visits survived a save/reload. |
| Existing installation | Staged an actual upgrade from the previous published release. Its saved round resumed offline with its score and the three built holes in the library. |
| Mobile and library scale | Chromium 151 and Linux WebKit 26.5. Tested compact portrait and landscape layouts, including a 585-hole library, 40 saved routes and 18 rendered preview cards per page. The test save stayed near 155,000 characters. |
| Crowd frame timing | In a headless sample with 650 guests, 60 staff and 70 built courses, close-up frame time was 33.4 ms median in both releases. The 95th percentile was 133.3 ms before and 116.7 ms after. Overview medians were 16.7 ms. |

The final Chrome run drew twelve library pages in 278 ms with 207 cached previews. Its reported JavaScript heap rose from 15.6 to 26.3 MiB during the sample before garbage collection. WebKit rendered the same twelve pages in 1,369 ms. The corresponding saves measured 155,769 and 155,740 characters. Headless timings describe this workload on the development environment.

The follow-up checks verified that active rounds protect shared geometry, capacity and upkeep follow the underlying holes, and the workshop preserves and explains missing dependencies. Full-route test play isolates progression. An independent hole earns smaller one-time golf bonuses to keep its construction fee meaningful.

Browsers were tested on Linux. Physical iOS and Android playtests remain open. The 18-hole limit covers all eight current worlds. Guest round totals and feedback survive reloads. Individual visitor movement resumes from the game’s existing warm-start behavior. Each course revision keeps its last ten detailed scorecards and five detailed tournament events, with lifetime aggregates and record categories preserved. The game can migrate holes present in an earlier save.

[Play Minigolf World](https://hdog960.github.io/Minigolf-world/) · [Course Architect screenshots](../screenshots/course-architect)
