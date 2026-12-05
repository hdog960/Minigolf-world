# Minigolf World visual style

The island has an isometric resort layout with hand-drawn characters and the original world logos. Entrances, plants, roofs and pavement reflect each area's materials. Water uses a turquoise-to-deep-teal gradient with shoreline foam. Paths keep a readable edge as their paving changes between worlds.

| World | Palette | Park and golf landmarks |
| --- | --- | --- |
| Main Plaza | Jade, coral, warm cream | Garden pavilion, woodland lawn and raked bunkers |
| Pirate World | Sea green, gold, oak | Shipwreck entrance, sandy coves and timber |
| Volcano World | Aubergine, charcoal, ember | Basalt entrance, volcanic gravel and lava channels |
| Space World | Indigo, cyan, lilac | Launch gate, lunar terrain and crystals |
| Wild West | Sand, ochre, terracotta | Depot, sandstone shelves and cacti |
| Arctic World | Snow, blue glass, ice | Alpine lodge, snowy firs and glazed ice |
| Fairy Tale World | Lilac, petal pink, grass | Turrets, mossy garden stones and blossoms |
| Dinosaur World | Fern, amber, warm earth | Fossil arch, jungle foliage and tar |

The park uses depth-sorted silhouettes, grounded feet, and warm-to-cool lighting through the day. The owner has a stable jade marker, a recognizable outfit, and the same appearance at the tee. Denser scenes reduce distant character detail and expensive shadow passes after sustained frame pressure.

Golf greens sit at ground level in continuous illustrated terrain. Keep slight mowing variation, a soft planted fringe and low curbs aligned with the collision geometry. A short stepping-stone approach ends at the tee. Keep large structures on the park map. The tee, cup, sand, ice and moving obstacles stay visible in both views.

Scenic view rotates and foreshortens the course. Overhead view and the editor use a square grid. Ball and cue placement share the course projection, and aiming inverts it. Decorative objects and the owner stand clear of the playable surface. Golf terrain and course materials render to a static canvas, reused during shots.

The three illustrated masters in `art/resort/` are the source for the theme assets. Run `python3 tools/crop_resort.py` from `source/` with Pillow to regenerate the WebP files. The regular game build embeds the WebPs for standalone and offline play and only needs Python's standard library.

Cream surfaces hold navigation and scorecards while dark jade keeps controls readable over the park. Rounded labels, accessible color contrast, system font fallbacks and consistent focus outlines support small screens and keyboard navigation. Reduced Motion follows the system preference and includes an in-game control.

[Current graphics gallery](../screenshots/graphics-overhaul) · [Original screenshot gallery](../screenshots) · [Playtest gallery](../screenshots/playtest)
