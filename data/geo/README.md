# The Pantiles survey and scene coordinates

The promenade runs from left (southwest, Linden Park Road) to right (northeast, the spring and Nevill Street) in [the plan](plan.png). Grid spacing is 5 m. The four-digit numbers identify the last four digits of OpenStreetMap way IDs. Green dots mark mapped trees, and red dots indicate named points of interest. Tenancy and tree data can be incomplete or out of date.

## Where the walk ends

Give each walking limit a visible reason. A wall, gate, planted bed or railing should stop the player where its collision geometry starts. An ordinary kerb beside open paving looks crossable. Where a real street continues beyond the model, use a plausible barrier that preserves the view and leaves the playable route clear. Record any added barrier in the local scene notes, as for [the Potteries](swan.md#the-grey-lady-and-the-view-towards-the-potteries).

Check both approaches at walking height and run `node scripts/clearance.mjs --strict`. The check detects gaps that expose the hidden perimeter. A visual check also catches low objects that look easy to step over.

## Data and credits

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [source extract](https://api.openstreetmap.org/api/0.6/map?bbox=0.252,51.123,0.265,51.131) supplies footprints, paths, addresses and points of interest. The derived geospatial databases [pantiles.json](../../public/geo/pantiles.json) and [context.json](context.json) are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- © Environment Agency copyright and/or database right 2022. The [1 m terrain model](https://www.data.gov.uk/dataset/01b3ee39-da3f-47b6-83da-dc98e73a461f/lidar-composite-dtm-2022-1m) and [first-return surface model](https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_first_return_dsm/2022/1/TQ5535) are from tile TQ53ne, distributed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The survey uses [Ordnance Survey's OSTN15 grid via PROJ](https://cdn.proj.org/uk_os_OSTN15_NTv2_OSGBtoETRS.tif) for British National Grid alignment.
- [Kent Historic Environment Record](https://heritage.kent.gov.uk/Monument/MKE113) and [Churches to Visit](https://www.churchestovisit.com/england/king-charles-the-martyr-tunbridge-wells/) informed the gables, doors, traceried windows and clock cupola of King Charles the Martyr. The [1887 The Pantiles development](https://www.1887thepantiles.co.uk/) provides the modern backdrop across Linden Park Road. Its height is estimated from photographs because it is absent from the source elevation raster. These references guided modelling and are not bundled as textures.

## Coordinates

All scene distances are in metres. First project the locality approximately with east = (longitude − 0.257) × 70000 and south = (51.126 − latitude) × 111250. Translate the origin to (east 53, south −3), then rotate. For u = east − 53 and v = south + 3, s = (4u − 5v) / √41 and t = (5u + 4v) / √41. The Three.js axes are x = s, z = t and y = elevation above Ordnance Datum − 80.6.

- [ground.csv](ground.csv) contains 1 m samples in metres above Ordnance Datum. Columns increase in s, rows increase in t. [Ground](ground.png) uses a dark-to-light scale from 79 to 85 m.
- [Surface](surface.png) shows first returns above local terrain on a dark-to-light scale from −1 to 19 m. The 1 m data cannot resolve individual steps and columns. Canopies and chimneys can obscure rooflines.
- Each building's `lidar` array gives the footprint's median terrain and the 10th, 50th and 90th percentiles of its surface elevations, all in metres above Ordnance Datum. Samples come from inside the footprint with a 1 m inset where possible. Scene elevations use simplified profiles, and the background building styles and windows are approximations.

## Broad steps opposite the Taproom

The supplied 2026 overhead view shows two parallel flights separated by a landing and a diagonal face at the end of the raised terrace. The view from Lower Walk shows the pointed iron door in that face, five risers below the landing and four above it. The handrails stop at the landing so visitors can cross between them.

The 2018 view from above guides the stone piers, short spear railings and fall of the brick paving. The [modelled levels](../../src/grades.js) allow three shallow steps up from the brick approach to Upper Walk. That count, the slope, the wall angle and the dimensions of the ironwork are estimates. The door stays closed.

## Rebuilding the data

The application includes the processed data. To resample it, install Python 3 with NumPy, Pillow, pyproj, rasterio and Shapely 2, plus curl and an Arial or DejaVu Sans font. Run `python3 scripts/geo.py` from the project root. The first run fetches about 110 MB and caches the raw inputs under `~/.cache/pantiles-survey`. OpenStreetMap is a live source, so subsequent fresh downloads may differ from this snapshot.
