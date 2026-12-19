# The Sussex Arms, Sussex Mews

The [Three.js model](../../src/sussex.js) shows the pub from the covered terrace, side lane and rear steps. Walk down the shallow steps and between the picnic tables, through the glazed lobby and into the [public rooms](interior.md). You can follow the bar to the fire and leave through the rear annexe into the beer garden. A rope across the stair landing marks the entrance to the separate music venue in the basement.

## Photographs and building record

[Historic England’s Grade II entry, 1065868](https://historicengland.org.uk/listing/the-list/list-entry/1065868), describes the painted brick, two storeys, old hipped roof and later extension. The [pub’s photographs](https://thesussextw.co.uk/) show the [glass terrace](https://thesussextw.co.uk/app/uploads/2023/09/THERAGGEDTROUSERS_190623_54-Custom-1024x681-optimized.jpg), [ironwork, plants and kegs](https://thesussextw.co.uk/app/uploads/2023/09/THERAGGEDTROUSERS_190623_55-Custom-1024x683-optimized.jpg) and [bar](https://thesussextw.co.uk/app/uploads/2023/05/Sussex_170323_41-Custom-1024x683-optimized.jpg). The [reference list](sources.txt) records the first 32 image URLs studied, including [Wikimedia Commons and Geograph](https://commons.wikimedia.org/wiki/Category:Sussex_Arms,_Royal_Tunbridge_Wells).

| Subject | Study image | Photographer and licence |
| --- | --- | --- |
| Street-side windows, entrance lettering, chimney and downpipes | [![Lane and entrance](lane.jpg)](https://commons.wikimedia.org/wiki/File:1065868_II_THE_SUSSEX_ARMS_PUBLIC_HOUSE,_SUSSEX_MEWS_Tunbridge_Wells_20250825_0002.jpg) | Tilman2007, 25 August 2025, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Lantern, raised side door, paired tiled roofs and rear lettering | [![Rear steps](rear.jpg)](https://commons.wikimedia.org/wiki/File:1065868_II_THE_SUSSEX_ARMS_PUBLIC_HOUSE,_SUSSEX_MEWS_Tunbridge_Wells_20250825_0001.jpg) | Tilman2007, 25 August 2025, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Flared lower glazing, shallow steps and fence | [![Glass terrace](terrace.jpg)](https://commons.wikimedia.org/wiki/File:Sussex_Arms_-_geograph.org.uk_-_5820649.jpg) | N Chadwick, 5 April 2018, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| Canopy hips, central light and relationship to lane | [![Canopy](canopy.jpg)](https://commons.wikimedia.org/wiki/File:The_Sussex_Arms_-_geograph.org.uk_-_6513840.jpg) | N Chadwick, 8 April 2019, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| Two rear roof ridges and paired lower bays, photographed before the current signage | [![Rear elevation](annexe.jpg)](https://commons.wikimedia.org/wiki/File:Sussex_Arms,_Sussex_Mews_-_geograph.org.uk_-_1186682.jpg) | Nigel Chadwick, 28 February 2009, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |

The five study images are Wikimedia-hosted previews or originals, saved without further edits. Their source pages link to the full-resolution files. The browser build uses the project’s existing materials and new procedural textures. The bird, lettering, ironwork and plants were drawn or modelled for this scene. The posters are illustrative, and the bar fit-out, planting, tables and roof details combine observations from several dates.

## Rear seating and side passage

The pub’s [rear photograph](https://thesussextw.co.uk/app/uploads/2023/12/sussex-arms-1600x1034-optimized.jpg) from its [venue gallery](https://thesussextw.co.uk/explore-the-sussex/) shows the picnic tables, parasol, festoon cable, cast post, brass lantern and the white chamfered wall behind the annexe. The rear view in the [CAMRA gallery](https://camra.org.uk/pubs/sussex-arms-tunbridge-wells-128426) shows the second row of picnic tables and casks. The August 2025 photo above shows the integrated timber seat and the separate grey bench turned across the entrance rail. It also shows the bay tree in a half barrel and the single dark concert flyer.

The [garden model](../../src/pubGarden.js) combines these dates. The four tables and open parasol are an estimate of the arrangement. The casks sit against the hall to leave the newer bench clear. The boundary planter follows a cluster of 2018 laser returns near x = −38 m, z = 63–65 m. The dark gate and shrubs continue the edge seen at the far end of the lane photo. The passage around the pub and the aisle between tables are walkable. The short flight beside the annexe leads to the open garden door.

## Position and surface checks

The main façade faces positive world x, looking along Sussex Mews. The local origin is the centre of that wall at world **(−18.4, −0.26, 66.8)**, rotated by +π/2 around y. In [the project grid](../geo/README.md), heights are relative to 80.6 m above Ordnance Datum. The main walls measure about 7.8 × 12 m. The rear bays extend a further 3.3 m. The terrace floor at world y = −0.38 rises to +0.17 at the gate.

The [November 2018 laser returns](../passage/returns.csv.gz) locate the main wall about five metres behind the front edge of the [mapped outline](https://www.openstreetmap.org/way/1168303620). They also show two parallel ridges, a cross-ridge over the entrance, two lower hips at the rear and a change in slope near the edge of the glass roof. The [passage notes](../passage/README.md) explain the survey source and surrounding ground levels.

[Surface comparisons](surface-check.csv) record downward Three.js ray intersections at the horizontal coordinates of 171 returns. Heights are in metres. A positive difference means that the model is above the measured return.

| Area | Returns | Median absolute vertical difference | Mean absolute vertical difference |
| --- | ---: | ---: | ---: |
| Main tiled roof | 121 | 0.063 m | 0.080 m |
| Glass canopy | 30 | 0.064 m | 0.095 m |
| Rear bays | 20 | 0.099 m | 0.091 m |

These comparisons describe the fit to the same points used to shape the model. They cannot establish independent survey accuracy. The filters below select likely roof returns and exclude nearby buildings, most chimneys, pavement and points transmitted through glass. All intervals are open. The sampled region starts at z = 62.90 m and ends at z = 70.65 m.

| Surface | World x | World z | Return y | Model y |
| --- | --- | --- | --- | --- |
| Roof | −30.30 to −18.50 | Full sampled width | 4.70 to 7.00 | 4.80 to 7.20 |
| Canopy | −17.96 to −12.26 | 63.81 to 69.75 | 1.83 to 4.55 | 1.84 to 4.70 |
| Rear bays | −33.62 to −30.81 | 62.90 to 68.00 | 2.00 to 3.50 | 2.00 to 3.50 |

To repeat the ray test, place the unbatched pub using the transform above and update its world matrices. For each point in the survey subset, cast a ray from (x, 20, z) in direction (0, −1, 0) against the pub and its children. Use the nearest intersection, round its y coordinate to three decimals and apply the filters. The saved CSV retains the original LAS class, including returns classified as vegetation around the glass.

Laser returns © Environment Agency copyright and/or database right 2018, [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). Map context © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
