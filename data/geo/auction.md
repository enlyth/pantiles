# Old Auction House and the western return

The [Old Auction House](https://www.oldauctionhouse.uk/) stands on the upper car park off Linden Park Road, Tunbridge Wells, TN2 5QL. From the Sussex Arms, follow Sussex Mews west and turn up the steps beside the lower garage ramp. The upper terrace leads back to Linden Park Road. There is also a lower route past the back of the hall to the Corn Exchange entrance.

## Levels and footprint

[Tunbridge Wells Borough Council, Matter 11, page 3](https://tunbridgewells.gov.uk/__data/assets/pdf_file/0005/423995/TWLP_063_Matter-11-Issue-4_Comm-and-Mixed-Use-Site-Allocations.pdf#page=3) identifies the octagonal hall as part of the multi-storey car park and places its main door on the high side. The [building](https://www.openstreetmap.org/way/1113444047), [car park](https://www.openstreetmap.org/way/1113444049), [upper access](https://www.openstreetmap.org/way/855741341) and [exit](https://www.openstreetmap.org/way/1113444050) give the plan. Heights come from the [November 2018 Environment Agency point cloud](../passage/returns.csv.gz) in the [project grid](README.md). Each row below represents a small cluster of points. Elevations are relative to 80.60 m AOD.

| Surface | x | z | Approximate y in metres |
| --- | ---: | ---: | ---: |
| Sussex Mews at Linden Park Road | −78 | 43 | −1.15 |
| Exit at the base of the hall | −50 | 59 | −2.04 |
| Exit at the lane | −42 | 59 | −0.98 |
| Foot of the steps | −41 | 70 | −0.94 |
| Partway up the flight | −41.5 | 71.6 | −0.30 |
| Top landing | −41.7 | 74.1 | +0.64 |
| Adjacent descending garage ramp | −44 | 74.3 | −2.01 |
| Terrace outside the timber doors | −59 | 70 | +0.67 |
| Driving aisle | −57 | 76 | +0.76 |
| Entrance from the road | −72 | 75 | +0.66 |

The [walking surface](../../src/grades.js) interpolates the 1.64 m climb across [ten modelled treads](../../src/auction.js). The exact number of steps, coping heights and position of each handrail are estimates. The neighbouring ramp descends nearly a metre over the same distance. The model allows about 3.1 m of clear width for a single vehicle past the barrier post and between the shutter guides. This width is an estimate. The covered garage interior is outside the walk.

## Visual evidence

- The [venue’s front photo](https://www.oldauctionhouse.uk/assets/oah-front-CwdnsjGS.webp) on its [private hire page](https://www.oldauctionhouse.uk/events/private-hire) shows timber double doors, circular lettering, glazed folding doors, bracket lights and clipped green screens. These elements are drawn or built procedurally.
- [Tilman2007’s 2025 view of the Sussex Arms](https://commons.wikimedia.org/wiki/File:1065868_II_THE_SUSSEX_ARMS_PUBLIC_HOUSE,_SUSSEX_MEWS_Tunbridge_Wells_20250825_0002.jpg) shows the retaining wall, parapet, globe lamp, timber enclosure and folded green parasols at the left edge.
- [N Chadwick’s uphill view](https://commons.wikimedia.org/wiki/File:Linden_Park_Rd_-_geograph.org.uk_-_6884093.jpg), [John Lucas’s downhill view](https://commons.wikimedia.org/wiki/File:Linden_Park_Road_-_geograph.org.uk_-_8181496.jpg) and the [view towards the Corn Exchange](https://commons.wikimedia.org/wiki/File:Sussex_Mews_-_geograph.org.uk_-_4013795.jpg) establish the setbacks, masonry, ironwork, plantings and road markings.
- A [2025 planning statement](https://docs.planning.org.uk/20250904/238/T1WP94TYI8E00/fkwclh6th5soarlr.pdf) describes the existing wall and a proposed black timber screen beside the fire escape. The screen, service landing, seating arrangement, signs and garage shutters are interpretations. The chain at the uphill bend and the private gates mark the limits of the model. They do not indicate current street closures.
- Supplied April 2026 street views and aerial views inform the [rear elevations, boarded gates at 11 and 12, wayfinding and modern flats](../../src/linden.js) opposite the hall. The position of the paving change, the lantern dimensions and the depth of the balconies are estimates.

For attribution and the procedure for extracting the survey subset, see the [passage survey](../passage/README.md#reproduction-and-credits). No new photographic material is redistributed with the scene.
