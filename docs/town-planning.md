# Planning a town in Empire Skirmish

![Desktop preview of a granary with a measured two-metre gap to a barracks](townwright-granary.jpg)

Choose a building from **Build**. The preview shows its full lot, the direction of the front door and the distance to the nearest measured neighbour. A dashed border helps you leave space. A blocked site shows a warning. Red stripes show the overlap with a neighbouring lot. The grid and the ghost follow the orientation of your plan.

| Action | Mouse and keyboard | Full or Special touch layout |
| --- | --- | --- |
| Preview | Move the mouse | Tap the ground |
| Adjust | Move the mouse | Drag the preview |
| Turn 45° | R | Rotate |
| Change between metre grid and free placement | G | Grid or Free |
| Find a clear grid location within 8 m | F | Fit |
| Confirm | Click or Enter | Build |
| Discard preview | Escape | × |

Short touch navigation keeps single-tap construction. On desktop, hold Shift when confirming to keep placing the same type. Fit keeps the chosen angle and searches outward from the nearest grid position. If the lot is too wide, turn it and try Fit again. Previewing and moving the plan are free.

![Special touch layout showing a new granary a metre from the next lot](townwright-touch.jpg)

## How much space to leave

| Structure | Width × depth at 0° |
| --- | --- |
| Watchtower | 3 × 3 m |
| House | 5 × 5 m |
| Farm | 6 × 6 m |
| Mill | 8 × 5 m |
| Barracks, range, granary or market | 7 × 6 m |
| Manor | 10 × 10 m |
| Starting citadel manor | 10 × 13 m |
| Castle | 12 × 14 m |
| Star fort | 13 × 15 m |

For a straight row, add the half-widths and leave **1 m** between lots. Two houses need centres 6 m apart. A house and a barracks need 7 m. Turn the barracks 90° and they need 6.5 m. Four rows of four houses fit in a 23 × 23 m square, including the three internal walking lanes in each direction. For a road, reserve its full width instead. Earth roads need 1.55 m, timber 2.05 m and paving 2.7 m.

A mill and a farm placed side by side need 8 m centre to centre. They can still be within the 10 m mill bonus radius, which gives 30% more growth. The gold circle shows its reach. In winter the fields lie fallow.

![A rotated granary on the riverbank in the offline WebGL edition](townwright-webgl.jpg)

## Construction and payment

The game checks the area again at confirmation. A paid foundation reserves its plot immediately. Cancelling an unfinished site returns 75% of each resource in its original quote, rounded down, and frees the land. Completed work and destroyed buildings have separate repair and reconstruction rules.

For equal builders, if one would take T seconds to finish the remaining work, n active builders take **3T / (n + 2)** seconds. A crew of zero waits. For mixed crews, the fastest builder contributes at full speed and each helper adds one third of their own rate. A builder walking to the site starts contributing on arrival. The estimate changes as people join or leave. Public Works and delivered materials can reduce the time further.

| Equal builders at the site | Time for 16 seconds of solo work |
| ---: | ---: |
| 1 | 16 s |
| 2 | 12 s |
| 4 | 8 s |
| 10 | 4 s |

## Implementation and checks

The game measures space in metres. Lot sizes cover 121 non-wall definitions, including national and era variants, attachments and moving mill sails. The table in [lot-sizes.js](../lot-sizes.js) reserves enough space for upgrades. Walls retain their segment and endpoint system. Earlier saves preserve existing positions, visual scales and circular obstacles. A new lot placed in a loaded match uses the new measurements.

[Geometry](../plots.js) tests four separating axes and measures the shortest distance between disjoint outlines. A diagonal corner uses its actual Euclidean gap. The grid aligns lot edges for quarter turns and centres for diagonal headings. [Terrain checks](../foundations.js) sample the river-facing boundary at most 25 cm apart along the river axis and protect bridge access. Docks have a shore exception. The AI tries nearby rows in both orientations before sampling the surrounding ground. It pays the same prices and uses the same placement checks.

Run `EMPIRE_SCENARIOS=1 npm test` after `npm ci`. The expanded layout test uses all ten landscapes, three defensive starts, two starting eras and two founding nations, with four players per match. In 120 matches, 480 starting towns and 5,400 lots passed checks for terrain, spacing, walls, deposits, unit positions and mill coverage. Separate tests check the grid, diagonal streets, worker access, refunds, saved orders and measured models. See the [economy audit](economy-audit.md) for longer matches.

## Design references

The requested [Fandom overview](https://ageofempires.fandom.com/wiki/Building_(Age_of_Empires_IV)) was inaccessible during this update. The following references informed the design.

- The [official building and wall update](https://www.ageofempires.com/news/age-of-empires-iv-update-9-1-109/) describes the distinction between model size and occupied ground. [Season Four](https://www.ageofempires.com/news/age-of-empires-iv-season-four-patch-6-1-130/) addresses freeing the site after cancellation.
- [AoE4 World building data](https://data.aoe4world.com/buildings/all.json) documents construction times and building relationships. [Community replay measurements](https://github.com/BigManJohn000/aoe4-replay-viewer/blob/main/viewer/map.js#L35-L67) informed the relative sizes of housing, military buildings and landmarks.
- A [community construction planner](https://github.com/andy-s-89/grid-aoe4-match-planner/blob/master/grid%20aoe4%20match%20planner/PlacedBuilding.cs#L333-L389) documents diminishing returns for equal workers. Empire Skirmish adds specialist rates and existing supply bonuses.

The metre grid, one-metre clearance, search radius, refund policy and absolute dimensions are Empire Skirmish design choices.
